#!/usr/bin/env python3
"""
Simple test script for AppForge APIs
"""

import asyncio
import httpx


async def test_basic_apis():
    """Test basic API endpoints"""
    
    base_url = "http://localhost:8000"
    
    print("🧪 Testing AppForge Basic APIs")
    print("=" * 40)
    
    async with httpx.AsyncClient() as client:
        try:
            # Test 1: Health check
            print("\n1. Health Check...")
            response = await client.get(f"{base_url}/health")
            if response.status_code == 200:
                print("✅ Health check passed")
            else:
                print("❌ Health check failed")
                return
            
            # Test 2: Login
            print("\n2. Testing login...")
            login_data = {
                "email": "admin@demo.appforge.com", 
                "password": "admin123",
                "tenant_subdomain": "demo"
            }
            
            response = await client.post(f"{base_url}/api/v1/auth/login", json=login_data)
            
            if response.status_code == 200:
                result = response.json()
                access_token = result["access_token"]
                headers = {"Authorization": f"Bearer {access_token}"}
                print("✅ Login successful")
                
                # Test 3: Get current user
                print("\n3. Getting current user...")
                response = await client.get(f"{base_url}/api/v1/auth/me", headers=headers)
                
                if response.status_code == 200:
                    user = response.json()
                    print(f"✅ User: {user['email']} (Role: {user['role']})")
                else:
                    print(f"❌ Failed to get user: {response.text}")
                
                # Test 4: Create application
                print("\n4. Creating application...")
                app_data = {
                    "name": "Test App",
                    "description": "Simple test application",
                    "app_type": "web_app",
                    "is_public": False
                }
                
                response = await client.post(f"{base_url}/api/v1/apps/", json=app_data, headers=headers)
                
                if response.status_code == 201:
                    app = response.json()
                    print(f"✅ App created: {app['name']} (ID: {app['id']})")
                    
                    # Test 5: List applications
                    print("\n5. Listing applications...")
                    response = await client.get(f"{base_url}/api/v1/apps/", headers=headers)
                    
                    if response.status_code == 200:
                        apps = response.json()
                        print(f"✅ Found {len(apps)} applications")
                    else:
                        print(f"❌ Failed to list apps: {response.text}")
                        
                else:
                    print(f"❌ Failed to create app: {response.text}")
                
            else:
                print(f"❌ Login failed: {response.text}")
            
            print("\n🎉 Basic API tests completed!")
            
        except Exception as e:
            print(f"❌ Test failed: {e}")


if __name__ == "__main__":
    print("Make sure FastAPI is running: python -m uvicorn app.main:app --reload")
    print()
    
    asyncio.run(test_basic_apis())