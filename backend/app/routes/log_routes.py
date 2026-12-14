from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.log import Log
from app.schemas.log import LogCreate, LogUpdate, LogResponse
from app.services.log_service import LogService
from app.db.init_db import get_db
from app.core.logger import api_logger

router = APIRouter()

def get_log_service(db: Session = Depends(get_db)) -> LogService:
    return LogService(db)

@router.post("/")
def create_log(log: LogCreate, service: LogService = Depends(get_log_service)):
    """Create a new log entry"""
    return service.create_log(log.dict())

@router.get("/")
def get_logs(
    page: int = 1,
    skip: Optional[int] = None,
    limit: int = 100,
    status: Optional[str] = None,
    priority: Optional[str] = None,
    source: Optional[str] = None,
    start_date: Optional[str] = None,
    end_date: Optional[str] = None,
    service: LogService = Depends(get_log_service)
):
    """Get all logs with optional filtering"""
    calculated_skip = skip if skip is not None else (max(page, 1) - 1) * limit
    return service.get_logs(
        skip=calculated_skip, limit=limit, status=status or None,
        priority=priority or None, source=source or None,
        start_date=start_date or None, end_date=end_date or None,
    )

@router.get("/{log_id:int}")
def get_log(log_id: int, service: LogService = Depends(get_log_service)):
    """Get a specific log by ID"""
    log = service.get_log_by_id(log_id)
    if not log:
        raise HTTPException(status_code=404, detail="Log not found")
    return log

@router.put("/{log_id:int}")
def update_log(
    log_id: int,
    log: LogUpdate,
    service: LogService = Depends(get_log_service)
):
    """Update a log entry"""
    updates = log.dict(exclude_unset=True)
    updated_log = service.update_log_fields(log_id, updates)
    if not updated_log:
        raise HTTPException(status_code=404, detail="Log not found")
    return updated_log

@router.delete("/{log_id:int}")
def delete_log(log_id: int, service: LogService = Depends(get_log_service)):
    """Delete a log entry (soft delete)"""
    success = service.delete_log(log_id)
    if not success:
        raise HTTPException(status_code=404, detail="Log not found")
    return {"message": "Log deleted successfully"}

@router.get("/search/")
def search_logs(
    query: str = Query(..., min_length=1),
    service: LogService = Depends(get_log_service)
):
    """Search logs by message or source"""
    return service.search_logs(query)

@router.get("/user/{user_id}")
def get_user_logs(
    user_id: int,
    service: LogService = Depends(get_log_service)
):
    """Get all logs for a specific user"""
    logs = service.get_user_logs(user_id)
    if logs is None:
        raise HTTPException(status_code=404, detail="User not found")
    return logs

@router.get("/system/health")
def get_system_health_logs(service: LogService = Depends(get_log_service)):
    """Get system health logs"""
    return service.get_system_health_logs()

@router.get("/error/summary")
def get_error_summary(service: LogService = Depends(get_log_service)):
    """Get error log summary"""
    return service.get_error_summary()

@router.get("/stats/summary")
async def get_log_stats(db: Session = Depends(get_db)):
    try:
        service = LogService(db)
        stats = service.get_log_stats()
        return stats
    except Exception as e:
        api_logger.error(f"Failed to retrieve log statistics: {str(e)}")
        raise HTTPException(status_code=500, detail=str(e)) 

@router.patch("/{log_id:int}/status")
def update_log_status(log_id: int, payload: dict, service: LogService = Depends(get_log_service)):
    updated = service.update_log_status(log_id, payload.get("status"), payload.get("assigned_to"))
    if not updated:
        raise HTTPException(status_code=404, detail="Log not found")
    return updated

@router.patch("/{log_id:int}/notes")
def add_resolution_notes(log_id: int, payload: dict, service: LogService = Depends(get_log_service)):
    updated = service.add_resolution_notes(log_id, payload.get("notes", ""))
    if not updated:
        raise HTTPException(status_code=404, detail="Log not found")
    return updated

@router.get("/date-range")
def get_logs_by_date_range(start_date: datetime, end_date: datetime, service: LogService = Depends(get_log_service)):
    return service.get_logs(start_date=start_date, end_date=end_date)

@router.get("/source")
def get_logs_by_source(source: str, service: LogService = Depends(get_log_service)):
    return service.get_logs(source=source)

@router.get("/priority")
def get_logs_by_priority(priority: str, service: LogService = Depends(get_log_service)):
    return service.get_logs(priority=priority)
