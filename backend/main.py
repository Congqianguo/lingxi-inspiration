from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect, Depends
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from pydantic import BaseModel
from typing import List, Optional, Set
import sqlite3
import uuid
import json
import hashlib
import jwt
from datetime import datetime, timedelta
from contextlib import asynccontextmanager

from ai_service import (
    analyze as ai_analyze,
    generate_article as ai_article,
    generate_outline as ai_outline,
    generate_mindmap as ai_mindmap,
    generate_todo as ai_todo,
    is_ai_enabled,
)

JWT_SECRET = "lingxi-secret-key-change-in-production"
JWT_ALGORITHM = "HS256"
JWT_EXPIRY = 24


class ConnectionManager:
    def __init__(self):
        self.active: Set[WebSocket] = set()

    async def connect(self, ws: WebSocket):
        await ws.accept()
        self.active.add(ws)

    def disconnect(self, ws: WebSocket):
        self.active.discard(ws)

    async def broadcast(self, message: dict):
        text = json.dumps(message, ensure_ascii=False)
        for ws in list(self.active):
            try:
                await ws.send_text(text)
            except Exception:
                self.active.discard(ws)


manager = ConnectionManager()
DATABASE = "lingxi.db"


def get_db():
    conn = sqlite3.connect(DATABASE)
    conn.row_factory = sqlite3.Row
    return conn


def _column_exists(cursor, table: str, column: str) -> bool:
    cursor.execute(f"PRAGMA table_info({table})")
    return any(row[1] == column for row in cursor.fetchall())


def init_db():
    conn = get_db()
    cursor = conn.cursor()

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS ideas (
            id TEXT PRIMARY KEY,
            content TEXT NOT NULL,
            category TEXT DEFAULT '其他',
            tags TEXT DEFAULT '[]',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL,
            related_ids TEXT DEFAULT '[]'
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS contents (
            id TEXT PRIMARY KEY,
            title TEXT NOT NULL,
            content TEXT NOT NULL,
            type TEXT NOT NULL,
            source_idea_ids TEXT NOT NULL,
            created_at TEXT NOT NULL
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS workspaces (
            id TEXT PRIMARY KEY,
            name TEXT NOT NULL,
            description TEXT DEFAULT '',
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS idea_relations (
            id TEXT PRIMARY KEY,
            source_id TEXT NOT NULL,
            target_id TEXT NOT NULL,
            relation_type TEXT DEFAULT 'related',
            created_at TEXT NOT NULL,
            FOREIGN KEY (source_id) REFERENCES ideas(id) ON DELETE CASCADE,
            FOREIGN KEY (target_id) REFERENCES ideas(id) ON DELETE CASCADE
        )
    ''')

    if not _column_exists(cursor, 'ideas', 'workspace_id'):
        cursor.execute("ALTER TABLE ideas ADD COLUMN workspace_id TEXT DEFAULT 'default'")

    cursor.execute("INSERT OR IGNORE INTO workspaces (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
                   ('default', '默认空间', '默认工作空间', datetime.now().isoformat(), datetime.now().isoformat()))

    cursor.execute('''
        CREATE VIRTUAL TABLE IF NOT EXISTS ideas_fts USING fts5(
            content, content='ideas', content_rowid='rowid'
        )
    ''')

    cursor.execute('''
        CREATE TRIGGER IF NOT EXISTS ideas_ai AFTER INSERT ON ideas BEGIN
            INSERT INTO ideas_fts(rowid, content) VALUES (new.rowid, new.content);
        END
    ''')
    cursor.execute('''
        CREATE TRIGGER IF NOT EXISTS ideas_ad AFTER DELETE ON ideas BEGIN
            INSERT INTO ideas_fts(ideas_fts, rowid, content) VALUES('delete', old.rowid, old.content);
        END
    ''')
    cursor.execute('''
        CREATE TRIGGER IF NOT EXISTS ideas_au AFTER UPDATE ON ideas BEGIN
            INSERT INTO ideas_fts(ideas_fts, rowid, content) VALUES('delete', old.rowid, old.content);
            INSERT INTO ideas_fts(rowid, content) VALUES (new.rowid, new.content);
        END
    ''')

    cursor.execute('''
        CREATE TABLE IF NOT EXISTS users (
            id TEXT PRIMARY KEY,
            username TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            email TEXT UNIQUE,
            created_at TEXT NOT NULL,
            updated_at TEXT NOT NULL
        )
    ''')

    conn.commit()
    conn.close()


@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    yield


app = FastAPI(title="灵犀 API", version="2.0.0", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ---------- Models ----------
class IdeaCreate(BaseModel):
    content: str
    workspace_id: str = 'default'

class IdeaUpdate(BaseModel):
    content: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    workspace_id: Optional[str] = None

class IdeaResponse(BaseModel):
    id: str
    content: str
    category: str
    tags: List[str]
    created_at: str
    updated_at: str
    related_ids: List[str]
    workspace_id: str

class AIAnalyzeRequest(BaseModel):
    content: str

class AIAnalyzeResponse(BaseModel):
    success: bool
    data: Optional[dict] = None
    message: Optional[str] = None

class GenerateRequest(BaseModel):
    idea_ids: List[str]

class GenerateResponse(BaseModel):
    content: str

class WorkspaceCreate(BaseModel):
    name: str
    description: str = ''

class WorkspaceUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None

class WorkspaceResponse(BaseModel):
    id: str
    name: str
    description: str
    created_at: str
    updated_at: str

class RelationCreate(BaseModel):
    target_id: str
    relation_type: str = 'related'

class RelationResponse(BaseModel):
    id: str
    source_id: str
    target_id: str
    relation_type: str
    created_at: str


class UserCreate(BaseModel):
    username: str
    password: str
    email: Optional[str] = None


class UserLogin(BaseModel):
    username: str
    password: str


class UserResponse(BaseModel):
    id: str
    username: str
    email: Optional[str]
    created_at: str


class TokenResponse(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse


# ---------- Helpers ----------
def _hash_password(password: str) -> str:
    return hashlib.sha256(password.encode()).hexdigest()


def _generate_token(user_id: str) -> str:
    payload = {
        'user_id': user_id,
        'exp': datetime.now() + timedelta(hours=JWT_EXPIRY)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGORITHM)


def _verify_token(token: str) -> Optional[str]:
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGORITHM])
        return payload.get('user_id')
    except jwt.JWTError:
        return None


security = HTTPBearer()


async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)) -> str:
    user_id = _verify_token(credentials.credentials)
    if not user_id:
        raise HTTPException(status_code=401, detail="Invalid or expired token")
    return user_id


def _row_to_idea(row) -> dict:
    return {
        'id': row['id'],
        'content': row['content'],
        'category': row['category'],
        'tags': json.loads(row['tags']),
        'created_at': row['created_at'],
        'updated_at': row['updated_at'],
        'related_ids': json.loads(row['related_ids']),
        'workspace_id': row['workspace_id'] if 'workspace_id' in row.keys() else 'default',
    }


def _row_to_workspace(row) -> dict:
    return {
        'id': row['id'],
        'name': row['name'],
        'description': row['description'],
        'created_at': row['created_at'],
        'updated_at': row['updated_at'],
    }


def _row_to_relation(row) -> dict:
    return {
        'id': row['id'],
        'source_id': row['source_id'],
        'target_id': row['target_id'],
        'relation_type': row['relation_type'],
        'created_at': row['created_at'],
    }


async def _broadcast(msg_type: str, data: dict):
    try:
        await manager.broadcast({
            'type': msg_type,
            'data': data,
            'timestamp': datetime.now().isoformat(),
        })
    except Exception:
        pass


# ---------- Ideas ----------
@app.get("/api/ideas", response_model=List[IdeaResponse])
def get_ideas(workspace_id: Optional[str] = None):
    conn = get_db()
    cursor = conn.cursor()
    if workspace_id:
        cursor.execute('SELECT * FROM ideas WHERE workspace_id = ? ORDER BY created_at DESC', (workspace_id,))
    else:
        cursor.execute('SELECT * FROM ideas ORDER BY created_at DESC')
    rows = cursor.fetchall()
    conn.close()
    return [_row_to_idea(r) for r in rows]


@app.get("/api/ideas/{idea_id}", response_model=IdeaResponse)
def get_idea(idea_id: str):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM ideas WHERE id = ?', (idea_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Idea not found")
    return _row_to_idea(row)


@app.post("/api/ideas", response_model=IdeaResponse)
async def create_idea(idea: IdeaCreate):
    ai_result = ai_analyze(idea.content)
    now = datetime.now().isoformat()
    idea_id = str(uuid.uuid4())
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO ideas (id, content, category, tags, created_at, updated_at, related_ids, workspace_id)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ''', (idea_id, idea.content, ai_result['category'], json.dumps(ai_result['tags']),
          now, now, json.dumps([]), idea.workspace_id))
    conn.commit()
    cursor.execute('SELECT * FROM ideas WHERE id = ?', (idea_id,))
    row = cursor.fetchone()
    conn.close()
    result = _row_to_idea(row)
    await _broadcast('idea_created', result)
    return result


@app.put("/api/ideas/{idea_id}", response_model=IdeaResponse)
async def update_idea(idea_id: str, idea: IdeaUpdate):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM ideas WHERE id = ?', (idea_id,))
    row = cursor.fetchone()
    if not row:
        conn.close()
        raise HTTPException(status_code=404, detail="Idea not found")
    updates, params = [], []
    if idea.content is not None:
        updates.append('content = ?'); params.append(idea.content)
    if idea.category is not None:
        updates.append('category = ?'); params.append(idea.category)
    if idea.tags is not None:
        updates.append('tags = ?'); params.append(json.dumps(idea.tags))
    if idea.workspace_id is not None:
        updates.append('workspace_id = ?'); params.append(idea.workspace_id)
    updates.append('updated_at = ?'); params.append(datetime.now().isoformat())
    params.append(idea_id)
    cursor.execute(f'UPDATE ideas SET {", ".join(updates)} WHERE id = ?', params)
    conn.commit()
    cursor.execute('SELECT * FROM ideas WHERE id = ?', (idea_id,))
    updated = cursor.fetchone()
    conn.close()
    result = _row_to_idea(updated)
    await _broadcast('idea_updated', result)
    return result


@app.delete("/api/ideas/{idea_id}")
async def delete_idea(idea_id: str):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM ideas WHERE id = ?', (idea_id,))
    cursor.execute('DELETE FROM idea_relations WHERE source_id = ? OR target_id = ?', (idea_id, idea_id))
    conn.commit()
    conn.close()
    try:
        await _broadcast('idea_deleted', {'id': idea_id})
    except Exception:
        pass
    return {"message": "Idea deleted successfully"}


# ---------- Idea Relations ----------
@app.get("/api/ideas/{idea_id}/relations", response_model=List[RelationResponse])
def get_relations(idea_id: str):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM idea_relations WHERE source_id = ? OR target_id = ? ORDER BY created_at DESC',
                   (idea_id, idea_id))
    rows = cursor.fetchall()
    conn.close()
    return [_row_to_relation(r) for r in rows]


@app.post("/api/ideas/{idea_id}/relations", response_model=RelationResponse)
async def create_relation(idea_id: str, rel: RelationCreate):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT id FROM ideas WHERE id IN (?, ?)', (idea_id, rel.target_id))
    if len(cursor.fetchall()) < 2:
        conn.close()
        raise HTTPException(status_code=404, detail="Source or target idea not found")
    rel_id = str(uuid.uuid4())
    now = datetime.now().isoformat()
    cursor.execute('''
        INSERT INTO idea_relations (id, source_id, target_id, relation_type, created_at)
        VALUES (?, ?, ?, ?, ?)
    ''', (rel_id, idea_id, rel.target_id, rel.relation_type, now))
    conn.commit()
    cursor.execute('SELECT * FROM idea_relations WHERE id = ?', (rel_id,))
    row = cursor.fetchone()
    conn.close()
    result = _row_to_relation(row)
    await _broadcast('relation_created', result)
    return result


@app.delete("/api/ideas/{idea_id}/relations/{relation_id}")
async def delete_relation(idea_id: str, relation_id: str):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM idea_relations WHERE id = ? AND (source_id = ? OR target_id = ?)',
                   (relation_id, idea_id, idea_id))
    conn.commit()
    conn.close()
    await _broadcast('relation_deleted', {'id': relation_id})
    return {"message": "Relation deleted successfully"}


# ---------- Workspaces ----------
@app.get("/api/workspaces", response_model=List[WorkspaceResponse])
def get_workspaces():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM workspaces ORDER BY created_at ASC')
    rows = cursor.fetchall()
    conn.close()
    return [_row_to_workspace(r) for r in rows]


@app.get("/api/workspaces/{workspace_id}", response_model=WorkspaceResponse)
def get_workspace(workspace_id: str):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM workspaces WHERE id = ?', (workspace_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="Workspace not found")
    return _row_to_workspace(row)


@app.post("/api/workspaces", response_model=WorkspaceResponse)
async def create_workspace(ws: WorkspaceCreate):
    ws_id = str(uuid.uuid4())
    now = datetime.now().isoformat()
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('INSERT INTO workspaces (id, name, description, created_at, updated_at) VALUES (?, ?, ?, ?, ?)',
                   (ws_id, ws.name, ws.description, now, now))
    conn.commit()
    cursor.execute('SELECT * FROM workspaces WHERE id = ?', (ws_id,))
    row = cursor.fetchone()
    conn.close()
    result = _row_to_workspace(row)
    await _broadcast('workspace_created', result)
    return result


@app.put("/api/workspaces/{workspace_id}", response_model=WorkspaceResponse)
async def update_workspace(workspace_id: str, ws: WorkspaceUpdate):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM workspaces WHERE id = ?', (workspace_id,))
    if not cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=404, detail="Workspace not found")
    updates, params = [], []
    if ws.name is not None:
        updates.append('name = ?'); params.append(ws.name)
    if ws.description is not None:
        updates.append('description = ?'); params.append(ws.description)
    updates.append('updated_at = ?'); params.append(datetime.now().isoformat())
    params.append(workspace_id)
    cursor.execute(f'UPDATE workspaces SET {", ".join(updates)} WHERE id = ?', params)
    conn.commit()
    cursor.execute('SELECT * FROM workspaces WHERE id = ?', (workspace_id,))
    row = cursor.fetchone()
    conn.close()
    result = _row_to_workspace(row)
    await _broadcast('workspace_updated', result)
    return result


@app.delete("/api/workspaces/{workspace_id}")
async def delete_workspace(workspace_id: str):
    if workspace_id == 'default':
        raise HTTPException(status_code=400, detail="Cannot delete default workspace")
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute("UPDATE ideas SET workspace_id = 'default' WHERE workspace_id = ?", (workspace_id,))
    cursor.execute('DELETE FROM workspaces WHERE id = ?', (workspace_id,))
    conn.commit()
    conn.close()
    await _broadcast('workspace_deleted', {'id': workspace_id})
    return {"message": "Workspace deleted successfully"}


# ---------- Search ----------
@app.get("/api/search")
def search(q: str, workspace_id: Optional[str] = None):
    conn = get_db()
    cursor = conn.cursor()
    base_sql = '''
        SELECT i.id, i.content, i.category, i.workspace_id,
               snippet(ideas_fts, 0, '<mark>', '</mark>', '...', 10) as snippet,
               rank
        FROM ideas_fts
        JOIN ideas i ON i.rowid = ideas_fts.rowid
        WHERE ideas_fts MATCH ?
    '''
    if workspace_id:
        base_sql += ' AND i.workspace_id = ?'
        cursor.execute(base_sql, (q, workspace_id))
    else:
        cursor.execute(base_sql, (q,))
    rows = cursor.fetchall()
    conn.close()
    return [{
        'id': r['id'],
        'content': r['content'],
        'category': r['category'],
        'snippet': r['snippet'],
        'rank': r['rank'],
    } for r in rows]


# ---------- Categories ----------
@app.get("/api/categories")
def get_categories(workspace_id: Optional[str] = None):
    conn = get_db()
    cursor = conn.cursor()
    if workspace_id:
        cursor.execute('SELECT category, COUNT(*) as count FROM ideas WHERE workspace_id = ? GROUP BY category ORDER BY count DESC', (workspace_id,))
    else:
        cursor.execute('SELECT category, COUNT(*) as count FROM ideas GROUP BY category ORDER BY count DESC')
    rows = cursor.fetchall()
    conn.close()
    return [{"id": r['category'], "name": r['category'], "count": r['count']} for r in rows]


# ---------- AI ----------
@app.post("/api/ai/analyze", response_model=AIAnalyzeResponse)
def analyze_idea(request: AIAnalyzeRequest):
    try:
        result = ai_analyze(request.content)
        return {"success": True, "data": result}
    except Exception as e:
        return {"success": False, "message": str(e)}


@app.get("/api/ai/status")
def ai_status():
    return {"enabled": is_ai_enabled()}


@app.post("/api/ai/generate/article", response_model=GenerateResponse)
def generate_article(request: GenerateRequest):
    conn = get_db()
    cursor = conn.cursor()
    placeholders = ','.join('?' * len(request.idea_ids))
    cursor.execute(f'SELECT content FROM ideas WHERE id IN ({placeholders})', request.idea_ids)
    contents = [r['content'] for r in cursor.fetchall()]
    conn.close()
    return {"content": ai_article(contents)}


@app.post("/api/ai/generate/outline", response_model=GenerateResponse)
def generate_outline(request: GenerateRequest):
    conn = get_db()
    cursor = conn.cursor()
    placeholders = ','.join('?' * len(request.idea_ids))
    cursor.execute(f'SELECT content FROM ideas WHERE id IN ({placeholders})', request.idea_ids)
    contents = [r['content'] for r in cursor.fetchall()]
    conn.close()
    return {"content": ai_outline(contents)}


@app.post("/api/ai/generate/mindmap", response_model=GenerateResponse)
def generate_mindmap(request: GenerateRequest):
    conn = get_db()
    cursor = conn.cursor()
    placeholders = ','.join('?' * len(request.idea_ids))
    cursor.execute(f'SELECT content, category FROM ideas WHERE id IN ({placeholders})', request.idea_ids)
    rows = cursor.fetchall()
    conn.close()
    return {"content": ai_mindmap([r['content'] for r in rows], [r['category'] for r in rows])}


@app.post("/api/ai/generate/todo", response_model=GenerateResponse)
def generate_todo(request: GenerateRequest):
    conn = get_db()
    cursor = conn.cursor()
    placeholders = ','.join('?' * len(request.idea_ids))
    cursor.execute(f'SELECT content, category FROM ideas WHERE id IN ({placeholders})', request.idea_ids)
    rows = cursor.fetchall()
    conn.close()
    return {"content": ai_todo([r['content'] for r in rows], [r['category'] for r in rows])}


# ---------- Contents ----------
@app.get("/api/contents")
def get_contents():
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT * FROM contents ORDER BY created_at DESC')
    rows = cursor.fetchall()
    conn.close()
    return [{
        'id': r['id'], 'title': r['title'], 'content': r['content'],
        'type': r['type'], 'source_idea_ids': json.loads(r['source_idea_ids']),
        'created_at': r['created_at'],
    } for r in rows]


@app.post("/api/contents")
def create_content(content: dict):
    now = datetime.now().isoformat()
    content_id = str(uuid.uuid4())
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('''
        INSERT INTO contents (id, title, content, type, source_idea_ids, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (content_id, content.get('title', '未命名'), content.get('content', ''),
          content.get('type', 'article'), json.dumps(content.get('source_idea_ids', [])), now))
    conn.commit()
    conn.close()
    return {
        'id': content_id, 'title': content.get('title', '未命名'),
        'content': content.get('content', ''), 'type': content.get('type', 'article'),
        'source_idea_ids': content.get('source_idea_ids', []), 'created_at': now,
    }


@app.delete("/api/contents/{content_id}")
def delete_content(content_id: str):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('DELETE FROM contents WHERE id = ?', (content_id,))
    conn.commit()
    conn.close()
    return {"message": "Content deleted successfully"}


# ---------- Authentication ----------
@app.post("/api/auth/register", response_model=TokenResponse)
def register(user: UserCreate):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT id FROM users WHERE username = ?', (user.username,))
    if cursor.fetchone():
        conn.close()
        raise HTTPException(status_code=400, detail="Username already exists")
    user_id = str(uuid.uuid4())
    now = datetime.now().isoformat()
    cursor.execute('''
        INSERT INTO users (id, username, password, email, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?)
    ''', (user_id, user.username, _hash_password(user.password), user.email, now, now))
    conn.commit()
    cursor.execute('SELECT id, username, email, created_at FROM users WHERE id = ?', (user_id,))
    row = cursor.fetchone()
    conn.close()
    return {
        'access_token': _generate_token(user_id),
        'token_type': 'bearer',
        'user': {
            'id': row['id'],
            'username': row['username'],
            'email': row['email'],
            'created_at': row['created_at'],
        }
    }


@app.post("/api/auth/login", response_model=TokenResponse)
def login(user: UserLogin):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT id, username, email, password, created_at FROM users WHERE username = ?', (user.username,))
    row = cursor.fetchone()
    conn.close()
    if not row or row['password'] != _hash_password(user.password):
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return {
        'access_token': _generate_token(row['id']),
        'token_type': 'bearer',
        'user': {
            'id': row['id'],
            'username': row['username'],
            'email': row['email'],
            'created_at': row['created_at'],
        }
    }


@app.get("/api/auth/me", response_model=UserResponse)
def get_current_user_info(user_id: str = Depends(get_current_user)):
    conn = get_db()
    cursor = conn.cursor()
    cursor.execute('SELECT id, username, email, created_at FROM users WHERE id = ?', (user_id,))
    row = cursor.fetchone()
    conn.close()
    if not row:
        raise HTTPException(status_code=404, detail="User not found")
    return {
        'id': row['id'],
        'username': row['username'],
        'email': row['email'],
        'created_at': row['created_at'],
    }


# ---------- WebSocket ----------
@app.websocket("/ws")
async def websocket_endpoint(ws: WebSocket):
    await manager.connect(ws)
    try:
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(ws)


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
