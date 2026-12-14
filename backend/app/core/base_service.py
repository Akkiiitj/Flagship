from typing import TypeVar, Generic, Optional, List
from fastapi import HTTPException
from pydantic import BaseModel
from app.core.logger import service_logger

T = TypeVar('T', bound=BaseModel)

class BaseService(Generic[T]):
    def __init__(self, repository):
        self.repository = repository

    def handle_not_found(self, entity: Optional[T], entity_name: str = "Entity") -> T:
        if not entity:
            service_logger.warning(f"{entity_name} not found")
            raise HTTPException(status_code=404, detail=f"{entity_name} not found")
        return entity

    def handle_validation_error(self, error: Exception) -> None:
        service_logger.error(
            "Validation error",
            extra={
                "error": str(error),
                "stack_trace": str(error.__traceback__)
            }
        )
        raise HTTPException(status_code=400, detail=str(error))

    def handle_internal_error(self, error: Exception) -> None:
        service_logger.error(
            "Internal server error",
            extra={
                "error": str(error),
                "stack_trace": str(error.__traceback__)
            }
        )
        raise HTTPException(status_code=500, detail="Internal server error")

    def handle_success(self, data: T, status_code: int = 200) -> T:
        service_logger.info(
            "Operation successful",
            extra={
                "status_code": status_code,
                "data": data.dict() if hasattr(data, "dict") else data
            }
        )
        return data

    def handle_list_success(self, data: List[T], status_code: int = 200) -> List[T]:
        service_logger.info(
            "List operation successful",
            extra={
                "status_code": status_code,
                "count": len(data),
                "data": [item.dict() if hasattr(item, "dict") else item for item in data]
            }
        )
        return data 