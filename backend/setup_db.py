#!/usr/bin/env python3
"""Database initialization and migration script for AppForge"""
import asyncio
import sys
from pathlib import Path

# Add the backend directory to the Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

from alembic.config import Config
from alembic import command
from sqlalchemy import create_engine, text
from sqlalchemy.exc import ProgrammingError

from app.core.config import settings
from app.core.database import Base, init_database
from app.models import *  # Import all models


def create_database_if_not_exists():
    """Create database if it doesn't exist"""
    # Create connection without database name
    base_url = f"mysql+pymysql://{settings.MYSQL_USER}:{settings.MYSQL_PASSWORD}@{settings.MYSQL_SERVER}:{settings.MYSQL_PORT}"
    
    engine = create_engine(base_url)
    
    try:
        with engine.connect() as connection:
            # Check if database exists
            result = connection.execute(
                text(f"SELECT SCHEMA_NAME FROM INFORMATION_SCHEMA.SCHEMATA WHERE SCHEMA_NAME = '{settings.MYSQL_DATABASE}'")
            )
            
            if not result.fetchone():
                # Create database
                connection.execute(text(f"CREATE DATABASE {settings.MYSQL_DATABASE}"))
                print(f"Created database: {settings.MYSQL_DATABASE}")
            else:
                print(f"Database {settings.MYSQL_DATABASE} already exists")
                
    except Exception as e:
        print(f"Error creating database: {e}")
        sys.exit(1)
    finally:
        engine.dispose()


def run_migrations():
    """Run Alembic migrations"""
    try:
        # Get alembic config
        alembic_cfg = Config("alembic.ini")
        
        # Run migrations
        command.upgrade(alembic_cfg, "head")
        print("Migrations completed successfully")
        
    except Exception as e:
        print(f"Error running migrations: {e}")
        sys.exit(1)


async def create_initial_data():
    """Create initial data for the application"""
    try:
        await init_database()
        
        from app.core.database import get_database
        from app.models.user import User
        from app.models.tenant import Tenant
        from app.core.security import security
        from sqlalchemy import select
        
        async for db in get_database():
            # Check if we already have data
            result = await db.execute(select(Tenant))
            existing_tenant = result.scalar_one_or_none()
            
            if existing_tenant:
                print("Initial data already exists")
                return
            
            # Create demo tenant
            demo_tenant = Tenant(
                name="Demo Organization",
                subdomain="demo",
                api_key=security.generate_api_key(),
                plan="free",
                primary_color="#3B82F6",
                secondary_color="#1F2937",
                is_active=True
            )
            
            db.add(demo_tenant)
            await db.flush()
            
            # Create demo admin user
            demo_user = User(
                email="admin@demo.appforge.com",
                hashed_password=security.get_password_hash("admin123"),
                full_name="Demo Admin",
                tenant_id=demo_tenant.id,
                role="admin",
                is_active=True,
                is_verified=True
            )
            
            db.add(demo_user)
            await db.commit()
            
            print("Created initial demo data:")
            print(f"  Tenant: {demo_tenant.subdomain}")
            print(f"  Admin: {demo_user.email} / admin123")
            print(f"  API Key: {demo_tenant.api_key}")
            
            break
            
    except Exception as e:
        print(f"Error creating initial data: {e}")


async def main():
    """Main setup function"""
    print("AppForge Database Setup")
    print("=" * 30)
    
    # Step 1: Create database
    print("\n1. Creating database...")
    create_database_if_not_exists()
    
    # Step 2: Run migrations
    print("\n2. Running migrations...")
    run_migrations()
    
    # Step 3: Create initial data
    print("\n3. Creating initial data...")
    await create_initial_data()
    
    print("\n✅ Database setup completed!")
    print("\nYou can now start the application with:")
    print("  python -m uvicorn app.main:app --reload")


if __name__ == "__main__":
    asyncio.run(main())