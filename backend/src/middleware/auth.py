from fastapi import Request, HTTPException
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from typing import Optional
import os
from dotenv import load_dotenv

load_dotenv()

security = HTTPBearer()

API_SECRET_KEY = os.getenv("API_SECRET_KEY", "default-secret-key")

async def verify_token(credentials: HTTPAuthorizationCredentials = security):
    token = credentials.credentials
    if token != API_SECRET_KEY:
        raise HTTPException(
            status_code=401,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"}
        )
    return {"token": token}

async def get_current_user(request: Request):
    user_id = request.headers.get("X-User-ID", "anonymous")
    return {"user_id": user_id}