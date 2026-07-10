import os
import json
from typing import List, Optional

try:
    from openai import OpenAI
    HAS_OPENAI = True
except ImportError:
    HAS_OPENAI = False

_client: Optional[OpenAI] = None


def _get_client() -> Optional[OpenAI]:
    global _client
    if not HAS_OPENAI:
        return None
    api_key = os.environ.get('OPENAI_API_KEY')
    if not api_key:
        return None
    if _client is None:
        _client = OpenAI(api_key=api_key)
    return _client


def is_ai_enabled() -> bool:
    return _get_client() is not None


def _chat(prompt: str, system: str = "你是一个灵感整理助手") -> str:
    client = _get_client()
    if client is None:
        raise RuntimeError("OpenAI client not available")
    resp = client.chat.completions.create(
        model=os.environ.get('OPENAI_MODEL', 'gpt-4o-mini'),
        messages=[
            {"role": "system", "content": system},
            {"role": "user", "content": prompt},
        ],
        temperature=0.7,
    )
    return resp.choices[0].message.content or ""


def _keyword_fallback(content: str) -> dict:
    keywords: List[str] = []
    if any(k in content for k in ('工作', '项目', '会议', '任务', '汇报')):
        keywords.append('工作')
    if any(k in content for k in ('生活', '家庭', '周末', '旅行', '做饭')):
        keywords.append('生活')
    if any(k in content for k in ('创意', '设计', '灵感', '想法', '点子')):
        keywords.append('创意')
    if any(k in content for k in ('学习', '阅读', '课程', '笔记', '研究')):
        keywords.append('学习')
    category = keywords[0] if keywords else '其他'
    tags = keywords if keywords else ['待分类']
    return {'category': category, 'tags': tags}


def analyze(content: str) -> dict:
    if not is_ai_enabled():
        return _keyword_fallback(content)
    try:
        raw = _chat(
            f"分析以下灵感内容，返回 JSON（仅 JSON，不要其他文字），格式："
            f'{{"category": "工作|生活|创意|学习|其他", "tags": ["标签1","标签2"], "summary": "一句话摘要"}}\n\n灵感内容：{content}'
        )
        result = json.loads(raw.strip().strip('`').replace('json\n', '', 1))
        return {
            'category': result.get('category', '其他'),
            'tags': result.get('tags', ['待分类']),
            'summary': result.get('summary'),
        }
    except Exception:
        return _keyword_fallback(content)


def generate_article(contents: List[str]) -> str:
    if not is_ai_enabled():
        combined = '\n\n'.join(contents)
        return f"基于以下灵感整理的文章：\n\n{combined}\n\n---\n以上内容是根据您的灵感自动生成的文章初稿。"
    try:
        return _chat(
            f"基于以下灵感内容，撰写一篇结构完整、逻辑清晰的文章（800-1200字）：\n\n" +
            '\n'.join(f'- {c}' for c in contents)
        )
    except Exception:
        combined = '\n\n'.join(contents)
        return f"基于以下灵感整理的文章：\n\n{combined}"


def generate_outline(contents: List[str]) -> str:
    if not is_ai_enabled():
        outline = "# 大纲\n\n"
        for i, c in enumerate(contents, 1):
            outline += f"{i}. {c[:30]}\n"
        return outline
    try:
        return _chat(
            f"基于以下灵感内容，生成一份文章大纲（Markdown 格式）：\n\n" +
            '\n'.join(f'- {c}' for c in contents)
        )
    except Exception:
        outline = "# 大纲\n\n"
        for i, c in enumerate(contents, 1):
            outline += f"{i}. {c[:30]}\n"
        return outline


def generate_mindmap(contents: List[str], categories: List[str]) -> str:
    if not is_ai_enabled():
        mindmap = "# 思维导图\n\n## 中心主题\n- 灵感汇总\n\n"
        for c, cat in zip(contents, categories):
            mindmap += f"## {cat}\n- {c}\n\n"
        return mindmap
    try:
        return _chat(
            f"基于以下灵感内容（含分类），生成一份思维导图（Markdown 大纲格式）：\n\n" +
            '\n'.join(f'- [{cat}] {c}' for c, cat in zip(contents, categories))
        )
    except Exception:
        mindmap = "# 思维导图\n\n## 中心主题\n- 灵感汇总\n\n"
        for c, cat in zip(contents, categories):
            mindmap += f"## {cat}\n- {c}\n\n"
        return mindmap


def generate_todo(contents: List[str], categories: List[str]) -> str:
    if not is_ai_enabled():
        todo = "## 待办清单\n\n"
        for i, (c, cat) in enumerate(zip(contents, categories), 1):
            todo += f"{i}. [{cat}] {c}\n"
        todo += "\n---\n以上待办事项是根据您的灵感自动整理的。"
        return todo
    try:
        return _chat(
            f"基于以下灵感内容，整理一份可执行的待办清单（Markdown 格式，按优先级排序）：\n\n" +
            '\n'.join(f'- [{cat}] {c}' for c, cat in zip(contents, categories))
        )
    except Exception:
        todo = "## 待办清单\n\n"
        for i, (c, cat) in enumerate(zip(contents, categories), 1):
            todo += f"{i}. [{cat}] {c}\n"
        todo += "\n---\n以上待办事项是根据您的灵感自动整理的。"
        return todo
