from typing import List, Optional
from datetime import datetime
from app.repositories.log_repository import LogRepository
from app.models.log import Log, LogStatus, LogPriority, LogSource
from app.core.base_service import BaseService
from app.core.logger import service_logger

class LogService(BaseService):
    def __init__(self, db):
        repository = LogRepository(db)
        super().__init__(repository)
        self.repository = repository

    def create_log(self, log_data: dict) -> Log:
        try:
            log = self.repository.create(log_data)
            service_logger.info(f"Created log with ID {log.id}")
            return log
        except Exception as e:
            service_logger.error(f"Failed to create log: {str(e)}")
            return self.handle_internal_error(e)

    def get_logs(
        self,
        skip: int = 0,
        limit: int = 100,
        status: Optional[LogStatus] = None,
        priority: Optional[LogPriority] = None,
        source: Optional[LogSource] = None,
        start_date: Optional[datetime] = None,
        end_date: Optional[datetime] = None
    ) -> List[Log]:
        try:
            status = self._enum_value(status, LogStatus)
            priority = self._enum_value(priority, LogPriority)
            source = self._enum_value(source, LogSource)
            start_date = self._date_value(start_date)
            end_date = self._date_value(end_date)
            logs = self.repository.get_all(
                skip=skip,
                limit=limit,
                status=status,
                priority=priority,
                source=source,
                start_date=start_date,
                end_date=end_date
            )
            service_logger.info(f"Retrieved {len(logs)} logs")
            return logs
        except Exception as e:
            service_logger.error(f"Failed to retrieve logs: {str(e)}")
            return self.handle_internal_error(e)

    def get_log_by_id(self, log_id: int) -> Optional[Log]:
        try:
            log = self.repository.get_by_id(log_id)
            if not log:
                service_logger.warning(f"Log with ID {log_id} not found")
                return None
            return log
        except Exception as e:
            service_logger.error(f"Failed to retrieve log {log_id}: {str(e)}")
            return self.handle_internal_error(e)

    def update_log_status(
        self,
        log_id: int,
        status: LogStatus,
        assigned_to: Optional[str] = None
    ) -> Optional[Log]:
        try:
            status = self._enum_value(status, LogStatus)
            if status is None:
                raise ValueError("Invalid log status")
            try:
                assigned_to = int(assigned_to) if assigned_to is not None else None
            except (TypeError, ValueError):
                assigned_to = None
            log = self.repository.update_status(log_id, status, assigned_to)
            if not log:
                service_logger.warning(f"Log with ID {log_id} not found")
                return None
            service_logger.info(f"Updated log {log_id} status to {status.value}")
            return log
        except Exception as e:
            service_logger.error(f"Failed to update log {log_id} status: {str(e)}")
            return self.handle_internal_error(e)

    def add_resolution_notes(self, log_id: int, notes: str) -> Optional[Log]:
        try:
            log = self.repository.add_resolution_notes(log_id, notes)
            if not log:
                service_logger.warning(f"Log with ID {log_id} not found")
                return None
            service_logger.info(f"Added resolution notes to log {log_id}")
            return log
        except Exception as e:
            service_logger.error(f"Failed to add resolution notes to log {log_id}: {str(e)}")
            return self.handle_internal_error(e)

    def get_log_stats(self) -> dict:
        try:
            stats = self.repository.get_stats()
            service_logger.info("Retrieved log statistics")
            return stats
        except Exception as e:
            service_logger.error(f"Failed to retrieve log statistics: {str(e)}")
            return self.handle_internal_error(e) 

    @staticmethod
    def _enum_value(value, enum_type):
        if value is None or value == "":
            return None
        if isinstance(value, enum_type):
            return value
        try:
            return enum_type(value.lower())
        except (ValueError, AttributeError):
            return None

    @staticmethod
    def _date_value(value):
        if value is None or value == "":
            return None
        return datetime.fromisoformat(value) if isinstance(value, str) else value

    def update_log_fields(self, log_id: int, fields: dict):
        log = self.repository.update_fields(log_id, fields)
        if not log:
            return None
        return log

    def delete_log(self, log_id: int) -> bool:
        return self.repository.soft_delete(log_id)

    def search_logs(self, query: str):
        return self.repository.search(query)

    def get_user_logs(self, user_id: int):
        return self.repository.get_by_user(user_id)

    def get_system_health_logs(self):
        return self.get_logs(source=LogSource.SYSTEM)

    def get_error_summary(self):
        errors = self.repository.db.query(Log).filter(Log.level == "ERROR").count()
        return {"error_count": errors}
