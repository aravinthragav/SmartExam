import pytest
from httpx import AsyncClient

@pytest.mark.asyncio
async def test_register_success(client: AsyncClient):
    """Test successful registration."""
    res = await client.post("/api/v1/auth/register", json={
        "email": "teacher@school.com",
        "password": "StrongPassword1!",
        "full_name": "Math Teacher",
        "role": "teacher"
    })
    assert res.status_code == 201
    data = res.json()
    assert "access_token" in data
    assert data["full_name"] == "Math Teacher"

@pytest.mark.asyncio
async def test_duplicate_registration(client: AsyncClient):
    """Test duplicate registration fails."""
    # First registration
    await client.post("/api/v1/auth/register", json={
        "email": "dup@school.com",
        "password": "StrongPassword1!",
        "full_name": "Dup User"
    })
    # Second registration
    res = await client.post("/api/v1/auth/register", json={
        "email": "dup@school.com",
        "password": "StrongPassword1!",
        "full_name": "Dup User"
    })
    assert res.status_code == 400
    assert "Email already registered" in res.text

@pytest.mark.asyncio
async def test_weak_password_validation(client: AsyncClient):
    """Test password strength validation."""
    res = await client.post("/api/v1/auth/register", json={
        "email": "weak@school.com",
        "password": "weak",
        "full_name": "Weak User"
    })
    assert res.status_code == 422
    assert "Password must be at least 8 characters long" in res.text

@pytest.mark.asyncio
async def test_login_success(client: AsyncClient):
    """Test successful login."""
    # Signup first
    email = "login_test@school.com"
    pw = "StrictPass1#"
    await client.post("/api/v1/auth/register", json={
        "email": email,
        "password": pw,
        "full_name": "Login User"
    })
    
    # Login
    res = await client.post("/api/v1/auth/login", json={
        "email": email,
        "password": pw
    })
    assert res.status_code == 200
    data = res.json()
    assert "access_token" in data
    assert data["full_name"] == "Login User"

@pytest.mark.asyncio
async def test_login_failure(client: AsyncClient):
    """Test login failure with wrong password."""
    res = await client.post("/api/v1/auth/login", json={
        "email": "nonexistent@school.com",
        "password": "wrongpassword"
    })
    assert res.status_code == 401
    assert "Invalid email or password" in res.text
