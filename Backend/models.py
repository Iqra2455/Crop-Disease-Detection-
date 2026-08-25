import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, func
from sqlalchemy.orm import relationship
from database import Base

# 1. USERS TABLE
class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    # func.now() use karne se DB side par automatic time set ho jata hai
    created_at = Column(DateTime, default=func.now())

    # Relationships (Ek user ke boht saare scans ho sakte hain)
    scans = relationship("ScanHistory", back_populates="user", cascade="all, delete-orphan")


# 2. SCAN HISTORY TABLE
class ScanHistory(Base):
    __tablename__ = "scan_history"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id", ondelete="CASCADE"), nullable=False)
    crop_name = Column(String, nullable=False)  # 'crop_name' ko 'crop' kar diya taake frontend se direct match kare
    disease_name = Column(String, nullable=False)
    confidence = Column(String, nullable=False)
    severity = Column(String, nullable=False)
    solution = Column(Text, nullable=False)
    image_url = Column(String, nullable=True)  
    scanned_at = Column(DateTime, default=func.now())

    # Relationships
    user = relationship("User", back_populates="scans")
    chat_messages = relationship("ChatMessage", back_populates="scan", cascade="all, delete-orphan")


# 3. CHAT MESSAGES TABLE
class ChatMessage(Base):
    __tablename__ = "chat_messages"

    id = Column(Integer, primary_key=True, index=True)
    scan_id = Column(Integer, ForeignKey("scan_history.id", ondelete="CASCADE"), nullable=False)
    sender = Column(String, nullable=False)  # 'user' ya 'ai'
    message_text = Column(Text, nullable=False)
    sent_at = Column(DateTime, default=func.now())

    # Relationships
    scan = relationship("ScanHistory", back_populates="chat_messages")