from pydantic import BaseModel, EmailStr
from datetime import datetime
from typing import Optional

# 1. User Account Banane Ke Liye Jo Data Chahiye
class UserCreate(BaseModel):
    username: str
    email: EmailStr
    password: str

# 2. User Response (Jab database se user data wapis bhejenge, password chupane ke liye)
class UserResponse(BaseModel):
    id: int
    username: str
    email: EmailStr
    created_at: datetime

    class Config:
        from_attributes = True

from pydantic import BaseModel

# Baqi schemas ke sath isse bhi add kar dein
class MessageCreate(BaseModel):
    disease_name: str
    message: str
    history: list = []
        


class ChatMessageCreate(BaseModel):
    sender: str         # 'user' ya 'ai'
    message_text: str

    class Config:
        from_attributes = True