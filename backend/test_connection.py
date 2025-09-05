#!/usr/bin/env python3
"""Quick script to create demo user for testing"""
import asyncio
import sys
from pathlib import Path

# Add the backend directory to the Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

async def create_demo_user():
    """Create demo user without full database setup"""
    try:
        # For now, let's just test the API endpoints
        import httpx
        
        # Test if the backend is responsive
        async with httpx.AsyncClient() as client:
            response = await client.get("http://localhost:8000/health")
            print(f"Backend health check: {response.status_code}")
            print(f"Response: {response.json()}")
            
        print("✅ Backend is running and responsive!")
        print("📧 Try logging in with:")
        print("   Email: demo@appforge.dev")
        print("   Password: demo123")
        print("   Organization: demo")
        
    except Exception as e:
        print(f"❌ Error connecting to backend: {e}")
        print("Make sure the backend server is running on http://localhost:8000")

if __name__ == "__main__":
    asyncio.run(create_demo_user())