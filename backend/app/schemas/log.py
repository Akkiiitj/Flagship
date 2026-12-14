from datetime import datetime
from typing import Optional
from pydantic import BaseModel, Field

class LogBase(BaseModel):
    """Base schema for log entries"""
    message: str = Field(..., min_length=1, max_length=500)
    level: str = Field(..., pattern="^(INFO|WARNING|ERROR|DEBUG)$")
    source: str = Field(..., min_length=1, max_length=100)
    user_id: Optional[int] = None
    extra_data: Optional[dict] = None

class LogCreate(LogBase):
    """Schema for creating a new log entry"""
    pass

class LogUpdate(BaseModel):
    """Schema for updating a log entry"""
    message: Optional[str] = Field(None, min_length=1, max_length=500)
    level: Optional[str] = Field(None, pattern="^(INFO|WARNING|ERROR|DEBUG)$")
    source: Optional[str] = Field(None, min_length=1, max_length=100)
    extra_data: Optional[dict] = None

class LogResponse(LogBase):
    """Schema for log entry response"""
    id: int
    created_at: datetime
    updated_at: datetime
    is_active: bool

    class Config:
        from_attributes = True 