#!/usr/bin/env python3
"""
Simple test script for authentication system
"""

import asyncio
import sys
from pathlib import Path

# Add the backend directory to the Python path
backend_dir = Path(__file__).parent
sys.path.insert(0, str(backend_dir))

import httpx
import json


async def test_authentication():
    """Test the authentication endpoints"""
    
    base_url = "http://localhost:8000"
    
    print("🧪 Testing AppForge Authentication System")
    print("=" * 50)
    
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
            
            # Test 2: Register new user and tenant
            print("\n2. Registering new user and tenant...")
            register_data = {
                "email": "test@example.com",
                "password": "testpass123",
                "full_name": "Test User",
                "tenant_name": "Test Company",
                "tenant_subdomain": "testcompany"
            }
            
            response = await client.post(f"{base_url}/api/v1/auth/register", json=register_data)
            
            if response.status_code == 201:
                print("✅ Registration successful")
                register_result = response.json()
                access_token = register_result["access_token"]
                print(f"   User ID: {register_result['user']['id']}")
                print(f"   Tenant: {register_result['tenant']['subdomain']}")
            else:
                print(f"❌ Registration failed: {response.text}")
                # Try login instead
                print("\n2b. Trying login with demo credentials...")
                login_data = {
                    "email": "admin@demo.appforge.com", 
                    "password": "admin123",
                    "tenant_subdomain": "demo"
                }
                
                response = await client.post(f"{base_url}/api/v1/auth/login", json=login_data)
                
                if response.status_code == 200:
                    print("✅ Login successful")
                    login_result = response.json()
                    access_token = login_result["access_token"]
                else:
                    print(f"❌ Login failed: {response.text}")
                    return
            
            # Test 3: Get current user info
            print("\n3. Getting current user info...")
            headers = {"Authorization": f"Bearer {access_token}"}
            
            response = await client.get(f"{base_url}/api/v1/auth/me", headers=headers)
            
            if response.status_code == 200:
                user_info = response.json()
                print("✅ User info retrieved")
                print(f"   Email: {user_info['email']}")
                print(f"   Role: {user_info['role']}")
                print(f"   Tenant ID: {user_info['tenant_id']}")
            else:
                print(f"❌ Failed to get user info: {response.text}")
            
            # Test 4: Get tenant info
            print("\n4. Getting tenant info...")
            
            response = await client.get(f"{base_url}/api/v1/auth/tenant", headers=headers)
            
            if response.status_code == 200:
                tenant_info = response.json()
                print("✅ Tenant info retrieved")
                print(f"   Name: {tenant_info['name']}")
                print(f"   Subdomain: {tenant_info['subdomain']}")
                print(f"   Plan: {tenant_info['plan']}")
                print(f"   API Key: {tenant_info['api_key']}")
            else:
                print(f"❌ Failed to get tenant info: {response.text}")
            
            # Test 5: List users (admin only)
            print("\n5. Listing users...")
            
            response = await client.get(f"{base_url}/api/v1/users/", headers=headers)
            
            if response.status_code == 200:
                users = response.json()
                print(f"✅ Found {len(users)} users")
                for user in users:
                    print(f"   - {user['email']} ({user['role']})")
            else:
                print(f"❌ Failed to list users: {response.text}")
            
            # Test 6: Validate token
            print("\n6. Validating token...")
            
            response = await client.get(f"{base_url}/api/v1/auth/validate-token", headers=headers)
            
            if response.status_code == 200:
                token_info = response.json()
                print("✅ Token is valid")
                print(f"   User ID: {token_info['user_id']}")
                print(f"   Tenant ID: {token_info['tenant_id']}")
                print(f"   Role: {token_info['role']}")
            else:
                print(f"❌ Token validation failed: {response.text}")
            
            print("\n🎉 Authentication system test completed!")
            
        except Exception as e:
            print(f"❌ Test failed with error: {e}")


if __name__ == "__main__":
    print("Make sure the FastAPI server is running on http://localhost:8000")
    print("Run: python -m uvicorn app.main:app --reload")
    print()
    
    asyncio.run(test_authentication())