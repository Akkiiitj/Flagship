from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from app.models.base import Base
from app.core.config import settings

# Initialize engine and SessionLocal ONCE at startup
engine = create_engine(settings.SQLALCHEMY_DATABASE_URI)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def init_db():
    """Initialize database tables"""
    Base.metadata.create_all(bind=engine)

def get_db():
    """Dependency for getting DB sessions (properly closes connections)"""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()  # This ensures connections are released
