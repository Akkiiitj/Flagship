from sqlalchemy.orm import Session
from typing import List, Optional
from app.models.log import Log, LogStatus, LogPriority, LogSource
from datetime import datetime

class LogRepository:
    def __init__(self, db: Session):
        self.db = db

    def create(self, log_data: dict) -> Log:
        log = Log(**log_data)
        self.db.add(log)
        self.db.commit()
        self.db.refresh(log)
        return log

    def get_all(
        self,
        skip: int = 0,
        limit: int = 100,
        status: Optional[LogStatus] = None,
        priority: Optional[LogPriority] = None,
        source: Optional[LogSource] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> List[Log]:
        query = self.db.query(Log)
        
        if status:
            query = query.filter(Log.status == status)
        if priority:
            query = query.filter(Log.priority == priority)
        if source:
            query = query.filter(Log.source == source)
        if start_date:
            query = query.filter(Log.timestamp >= start_date)
        if end_date:
            query = query.filter(Log.timestamp <= end_date)
            
        return query.order_by(Log.timestamp.desc()).offset(skip).limit(limit).all()

    def get_by_id(self, log_id: int) -> Optional[Log]:
        return self.db.query(Log).filter(Log.id == log_id).first()

    def update_fields(self, log_id: int, fields: dict) -> Optional[Log]:
        log = self.get_by_id(log_id)
        if log:
            for key, value in fields.items():
                if hasattr(Log, key):
                    setattr(log, key, value)
            self.db.commit()
            self.db.refresh(log)
        return log

    def soft_delete(self, log_id: int) -> bool:
        log = self.get_by_id(log_id)
        if not log:
            return False
        log.is_deleted = True
        log.is_active = False
        self.db.commit()
        return True

    def search(self, term: str) -> List[Log]:
        return self.db.query(Log).filter(
            (Log.message.ilike(f"%{term}%")) | (Log.source.ilike(f"%{term}%"))
        ).all()

    def get_by_user(self, user_id: int) -> List[Log]:
        return self.db.query(Log).filter(Log.user_id == user_id).all()

    def update_status(self, log_id: int, status: LogStatus, assigned_to: Optional[str] = None) -> Optional[Log]:
        log = self.get_by_id(log_id)
        if log:
            log.status = status
            if assigned_to:
                log.assigned_to = assigned_to
            self.db.commit()
            self.db.refresh(log)
        return log

    def add_resolution_notes(self, log_id: int, notes: str) -> Optional[Log]:
        log = self.get_by_id(log_id)
        if log:
            log.resolution_notes = notes
            self.db.commit()
            self.db.refresh(log)
        return log

    def get_stats(self) -> dict:
        total = self.db.query(Log).count()
        by_status = {
            status.value: self.db.query(Log).filter(Log.status == status).count()
            for status in LogStatus
        }
        by_priority = {
            priority.value: self.db.query(Log).filter(Log.priority == priority).count()
            for priority in LogPriority
        }
        by_source = {
            source.value: self.db.query(Log).filter(Log.source == source).count()
            for source in LogSource
        }
        
        return {
            "total": total,
            "by_status": by_status,
            "by_priority": by_priority,
            "by_source": by_source
        } 
