from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.orm import DeclarativeBase, sessionmaker
from sqlalchemy import create_engine
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)


class Base(DeclarativeBase):
    pass


class Database:
    engine = None
    async_session_maker = None
    session_maker = None


db = Database()


async def get_database() -> AsyncSession:
    """Get async database session"""
    async with db.async_session_maker() as session:
        try:
            yield session
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


def get_sync_database():
    """Get sync database session for migrations"""
    with db.session_maker() as session:
        try:
            yield session
        finally:
            session.close()


async def init_database():
    """Initialize database connection"""
    try:
        # Create async engine
        db.engine = create_async_engine(
            settings.DATABASE_URL,
            echo=settings.DEBUG,
            pool_size=10,
            max_overflow=20,
            pool_pre_ping=True,
            pool_recycle=300
        )
        
        # Create session maker
        db.async_session_maker = async_sessionmaker(
            db.engine,
            class_=AsyncSession,
            expire_on_commit=False
        )
        
        # Create sync engine for migrations
        sync_engine = create_engine(
            settings.DATABASE_URL.replace("+aiomysql", "+pymysql"),
            echo=settings.DEBUG
        )
        
        db.session_maker = sessionmaker(sync_engine)
        
        # Test connection
        async with db.engine.begin() as conn:
            from sqlalchemy import text
            await conn.execute(text("SELECT 1"))
        
        logger.info(f"Connected to MySQL database: {settings.MYSQL_DATABASE}")
        
    except Exception as e:
        logger.error(f"Failed to connect to MySQL: {e}")
        raise


async def close_database():
    """Close database connection"""
    if db.engine:
        await db.engine.dispose()
        logger.info("Database connection closed")