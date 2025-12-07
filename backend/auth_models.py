from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import List, Optional

class UserCreate(BaseModel):
    email: EmailStr
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserPreferences(BaseModel):
    topics: List[str] = []
    sources: List[str] = []
    biasPreference: str = "balanced"
    location: str = ""

class UserResponse(BaseModel):
    id: str
    email: EmailStr
    preferences: UserPreferences
    created_at: datetime

class Token(BaseModel):
    access_token: str
    token_type: str
    user: UserResponse