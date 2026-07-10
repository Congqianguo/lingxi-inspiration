import pytest
from fastapi.testclient import TestClient
import sqlite3
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

from main import app, init_db, DATABASE


@pytest.fixture(scope="module")
def client():
    init_db()
    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True)
def clean_database():
    if os.path.exists(DATABASE):
        os.remove(DATABASE)
    init_db()
    yield


class TestIdeas:
    def test_get_ideas_empty(self, client):
        response = client.get("/api/ideas")
        assert response.status_code == 200
        assert response.json() == []

    def test_create_idea(self, client):
        response = client.post("/api/ideas", json={"content": "test idea"})
        assert response.status_code == 200
        data = response.json()
        assert data["content"] == "test idea"
        assert "id" in data
        assert "category" in data
        assert "tags" in data

    def test_get_idea(self, client):
        create_response = client.post("/api/ideas", json={"content": "get me"})
        idea_id = create_response.json()["id"]
        response = client.get(f"/api/ideas/{idea_id}")
        assert response.status_code == 200
        assert response.json()["id"] == idea_id
        assert response.json()["content"] == "get me"

    def test_get_idea_not_found(self, client):
        response = client.get("/api/ideas/nonexistent-id")
        assert response.status_code == 404

    def test_update_idea(self, client):
        create_response = client.post("/api/ideas", json={"content": "original"})
        idea_id = create_response.json()["id"]
        response = client.put(f"/api/ideas/{idea_id}", json={"content": "updated"})
        assert response.status_code == 200
        assert response.json()["content"] == "updated"

    def test_delete_idea(self, client):
        create_response = client.post("/api/ideas", json={"content": "to delete"})
        idea_id = create_response.json()["id"]
        response = client.delete(f"/api/ideas/{idea_id}")
        assert response.status_code == 200
        get_response = client.get(f"/api/ideas/{idea_id}")
        assert get_response.status_code == 404


class TestWorkspaces:
    def test_get_workspaces(self, client):
        response = client.get("/api/workspaces")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1
        assert data[0]["id"] == "default"

    def test_create_workspace(self, client):
        response = client.post("/api/workspaces", json={"name": "Test Workspace"})
        assert response.status_code == 200
        data = response.json()
        assert data["name"] == "Test Workspace"
        assert "id" in data

    def test_delete_default_workspace(self, client):
        response = client.delete("/api/workspaces/default")
        assert response.status_code == 400


class TestAI:
    def test_ai_status(self, client):
        response = client.get("/api/ai/status")
        assert response.status_code == 200
        assert "enabled" in response.json()

    def test_analyze_idea(self, client):
        response = client.post("/api/ai/analyze", json={"content": "test analysis"})
        assert response.status_code == 200
        data = response.json()
        assert data["success"] is True
        assert "category" in data["data"]
        assert "tags" in data["data"]


class TestCategories:
    def test_get_categories(self, client):
        client.post("/api/ideas", json={"content": "product idea"})
        client.post("/api/ideas", json={"content": "design idea"})
        response = client.get("/api/categories")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1


class TestSearch:
    def test_search(self, client):
        client.post("/api/ideas", json={"content": "search test content"})
        response = client.get("/api/search?q=search")
        assert response.status_code == 200
        data = response.json()
        assert len(data) >= 1