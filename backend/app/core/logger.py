import logging
import json
from datetime import datetime
from typing import Any, Dict, Optional
from fastapi import Request
from sqlalchemy.orm import Session
from app.models.log import Log
from app.db.init_db import SessionLocal

class StructuredLogger:
    def __init__(self, name: str):
        self.logger = logging.getLogger(name)
        self.logger.setLevel(logging.INFO)
        
        # Create handlers
        console_handler = logging.StreamHandler()
        file_handler = logging.FileHandler('app.log')
        
        # Create formatters
        formatter = logging.Formatter('%(asctime)s - %(name)s - %(levelname)s - %(message)s')
        console_handler.setFormatter(formatter)
        file_handler.setFormatter(formatter)
        
        # Add handlers
        self.logger.addHandler(console_handler)
        self.logger.addHandler(file_handler)

    def _format_log(self, level: str, message: str, extra: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
        log_data = {
            "timestamp": datetime.utcnow().isoformat(),
            "level": level,
            "message": message,
            "extra": extra or {}
        }
        return log_data

    def info(self, message: str, extra: Optional[Dict[str, Any]] = None):
        log_data = self._format_log("INFO", message, extra)
        self.logger.info(json.dumps(log_data))
        self._save_to_db(log_data)

    def error(self, message: str, extra: Optional[Dict[str, Any]] = None):
        log_data = self._format_log("ERROR", message, extra)
        self.logger.error(json.dumps(log_data))
        self._save_to_db(log_data)

    def warning(self, message: str, extra: Optional[Dict[str, Any]] = None):
        log_data = self._format_log("WARNING", message, extra)
        self.logger.warning(json.dumps(log_data))
        self._save_to_db(log_data)

    def debug(self, message: str, extra: Optional[Dict[str, Any]] = None):
        log_data = self._format_log("DEBUG", message, extra)
        self.logger.debug(json.dumps(log_data))
        self._save_to_db(log_data)

    def _save_to_db(self, log_data: Dict[str, Any]):
        db = SessionLocal()
        try:
            log = Log(
                timestamp=datetime.fromisoformat(log_data["timestamp"]),
                level=log_data["level"],
                message=log_data["message"],
                extra_data=log_data["extra"]
            )
            db.add(log)
            db.commit()
        except Exception as e:
            self.logger.error(f"Failed to save log to database: {str(e)}")
        finally:
            db.close()

# Create logger instances
api_logger = StructuredLogger("api")
service_logger = StructuredLogger("service")
repository_logger = StructuredLogger("repository") 
