import { apiClient } from './apiClient';
import { useAuthStore } from '@/store/authStore';
import type { User, Tenant } from '@/store/authStore';

export interface LoginCredentials {
  email: string;
  password: string;
  tenant_subdomain?: string;
}

export interface RegisterData {
  email: string;
  password: string;
  full_name: string;
  tenant_name: string;
  subdomain: string;
}

interface LoginResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: User;
  tenant: Tenant;
}

class AuthService {
  async login(credentials: LoginCredentials): Promise<LoginResponse> {
    const response = await apiClient.post<LoginResponse>('/api/v1/auth/login', credentials);
    return response.data;
  }

  async register(userData: RegisterData): Promise<{ message: string }> {
    const response = await apiClient.post('/api/v1/auth/register', userData);
    return response.data;
  }

  async logout(): Promise<void> {
    const { refreshToken } = useAuthStore.getState();
    
    if (refreshToken) {
      try {
        await apiClient.post('/api/v1/auth/logout', {
          refresh_token: refreshToken,
        });
      } catch (error) {
        // Ignore logout errors - token might already be invalid
        console.warn('Logout request failed:', error);
      }
    }
    
    // Clear local auth state
    useAuthStore.getState().logout();
  }

  async refreshToken(refreshToken: string): Promise<{ access_token: string }> {
    const response = await apiClient.post('/api/v1/auth/refresh', {
      refresh_token: refreshToken,
    });
    return response.data;
  }

  async getProfile(): Promise<User> {
    const response = await apiClient.get<User>('/api/v1/users/me');
    return response.data;
  }

  async forgotPassword(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/api/v1/auth/forgot-password', {
      email,
    });
    return response.data;
  }

  async resetPassword(token: string, newPassword: string): Promise<{ message: string }> {
    const response = await apiClient.post('/api/v1/auth/reset-password', {
      token,
      new_password: newPassword,
    });
    return response.data;
  }

  async verifyEmail(token: string): Promise<{ message: string }> {
    const response = await apiClient.post('/api/v1/auth/verify-email', {
      token,
    });
    return response.data;
  }

  async resendVerification(email: string): Promise<{ message: string }> {
    const response = await apiClient.post('/api/v1/auth/resend-verification', {
      email,
    });
    return response.data;
  }
}

export const authService = new AuthService();
export default authService;
