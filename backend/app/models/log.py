from sqlalchemy import Column, Integer, String, Text, Float, ForeignKey, JSON, Enum, DateTime
from sqlalchemy.orm import relationship
from .base import BaseModel
import enum
import datetime

class LogStatus(enum.Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    FAILED = "failed"
    
class LogPriority(enum.Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    CRITICAL = "critical"

class LogSource(enum.Enum):
    FRONTEND = "frontend"
    BACKEND = "backend"
    API = "api"
    SYSTEM = "system"

class Log(BaseModel):
    """Log model for storing system logs"""
    __tablename__ = "logs"

    timestamp = Column(DateTime, default=datetime.datetime.utcnow, nullable=False)
    extra_data = Column(JSON)
    level = Column(String(20), nullable=False)
    message = Column(Text, nullable=False)
    source = Column(String(50), nullable=False)
    user_id = Column(Integer, ForeignKey("users.id"))
    ip_address = Column(String(50))
    user_agent = Column(String(255))
    request_url = Column(String(255))
    request_method = Column(String(10))
    request_data = Column(JSON)
    response_status = Column(Integer)
    response_data = Column(JSON)
    error_traceback = Column(Text)
    duration = Column(Float)  # in milliseconds
    status = Column(Enum(LogStatus), default=LogStatus.PENDING)
    assigned_to = Column(Integer, ForeignKey("users.id"))
    resolution_notes = Column(Text)
    priority = Column(Enum(LogPriority), default=LogPriority.MEDIUM)
    source = Column(Enum(LogSource), default=LogSource.SYSTEM)

    # Relationships
    user = relationship("User", foreign_keys=[user_id], back_populates="logs")
    assigned_user = relationship("User", foreign_keys=[assigned_to], back_populates="assigned_logs") 