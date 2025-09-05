/**
 * Enhanced AI Agent Service
 * Handles all interactions with the enhanced AI agent backend
 */

import { apiClient } from './apiClient';

export interface AICommand {
  command: string;
  context: any;
  session_id?: string;
  platform?: string;
}

export interface ComponentGenerationRequest {
  component_type: string;
  requirements: any;
  platform?: string;
  context?: any;
  session_id?: string;
}

export interface PageGenerationRequest {
  page_type: string;
  features: string[];
  platform?: string;
  template?: string;
  context?: any;
  session_id?: string;
}

export interface ContentEditRequest {
  target_element: any;
  new_content: string;
  context: any;
  session_id?: string;
}

export interface ExportRequest {
  target_platform: string;
  app_config: any;
  context?: any;
  session_id?: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  features: string[];
  platforms: string[];
  preview_url: string;
  category?: string;
}

export interface AIAgentResponse {
  success: boolean;
  result: any;
  session_id: string;
  timestamp?: string;
}

export interface Suggestion {
  id: string;
  type: 'improvement' | 'feature' | 'optimization' | 'fix';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  actionable: boolean;
  code?: string;
  category?: string;
}

class EnhancedAIAgentService {
  private baseUrl = '/api/v1/ai/agent';
  
  /**
   * Process natural language commands
   */
  async processCommand(command: AICommand): Promise<AIAgentResponse> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/command`, command);
      return response.data;
    } catch (error) {
      console.error('Failed to process AI command:', error);
      throw new Error('Failed to process command');
    }
  }

  /**
   * Edit content dynamically
   */
  async editContent(request: ContentEditRequest): Promise<AIAgentResponse> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/edit-content`, request);
      return response.data;
    } catch (error) {
      console.error('Failed to edit content:', error);
      throw new Error('Failed to edit content');
    }
  }

  /**
   * Generate new components
   */
  async generateComponent(request: ComponentGenerationRequest): Promise<AIAgentResponse> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/generate-component`, request);
      return response.data;
    } catch (error) {
      console.error('Failed to generate component:', error);
      throw new Error('Failed to generate component');
    }
  }

  /**
   * Create complete pages
   */
  async createPage(request: PageGenerationRequest): Promise<AIAgentResponse> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/create-page`, request);
      return response.data;
    } catch (error) {
      console.error('Failed to create page:', error);
      throw new Error('Failed to create page');
    }
  }

  /**
   * Get improvement suggestions
   */
  async getSuggestions(
    focusAreas: string[] = ['design', 'ux', 'performance', 'seo'],
    currentApp: any = {},
    context: any = {}
  ): Promise<AIAgentResponse> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/suggest-improvements`, {
        focus_areas: focusAreas,
        current_app: currentApp,
        context
      });
      return response.data;
    } catch (error) {
      console.error('Failed to get suggestions:', error);
      throw new Error('Failed to get suggestions');
    }
  }

  /**
   * Export app to different platforms
   */
  async exportCode(request: ExportRequest): Promise<AIAgentResponse> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/export-code`, request);
      return response.data;
    } catch (error) {
      console.error('Failed to export code:', error);
      throw new Error('Failed to export code');
    }
  }

  /**
   * Stream real-time suggestions
   */
  async streamSuggestions(
    sessionId: string,
    context: any = {},
    onSuggestion: (suggestion: any) => void,
    onError: (error: Error) => void
  ): Promise<() => void> {
    try {
      const eventSource = new EventSource(
        `${this.baseUrl}/suggestions/stream?session_id=${sessionId}&context=${encodeURIComponent(JSON.stringify(context))}`
      );

      eventSource.onmessage = (event) => {
        try {
          const suggestion = JSON.parse(event.data);
          onSuggestion(suggestion);
        } catch (error) {
          console.error('Failed to parse suggestion:', error);
        }
      };

      eventSource.onerror = (error) => {
        console.error('SSE connection error:', error);
        onError(new Error('Connection to AI suggestions lost'));
        eventSource.close();
      };

      return () => eventSource.close();
    } catch (error) {
      console.error('Failed to establish SSE connection:', error);
      onError(new Error('Failed to connect to AI suggestions'));
      return () => {};
    }
  }

  /**
   * Auto-optimize entire app
   */
  async autoOptimize(appConfig: any): Promise<AIAgentResponse> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/auto-optimize`, {
        app_config: appConfig
      });
      return response.data;
    } catch (error) {
      console.error('Failed to auto-optimize app:', error);
      throw new Error('Failed to auto-optimize app');
    }
  }

  /**
   * Get available templates
   */
  async getTemplates(category?: string, platform: string = 'web_react'): Promise<{ templates: Record<string, Template> }> {
    try {
      const params = new URLSearchParams({ platform });
      if (category) {
        params.append('category', category);
      }
      
      const response = await apiClient.get(`${this.baseUrl}/templates?${params.toString()}`);
      return response.data;
    } catch (error) {
      console.error('Failed to get templates:', error);
      throw new Error('Failed to get templates');
    }
  }

  /**
   * Apply template to create new app
   */
  async applyTemplate(
    templateId: string,
    customizations: any = {},
    platform: string = 'web_react',
    appName?: string
  ): Promise<AIAgentResponse> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/apply-template`, {
        template_id: templateId,
        customizations,
        platform,
        app_name: appName
      });
      return response.data;
    } catch (error) {
      console.error('Failed to apply template:', error);
      throw new Error('Failed to apply template');
    }
  }

  /**
   * Quick actions for common tasks
   */
  quickActions = {
    /**
     * Change title of an element
     */
    changeTitle: async (elementId: string, newTitle: string, context: any) => {
      return this.editContent({
        target_element: { id: elementId, type: 'text' },
        new_content: newTitle,
        context
      });
    },

    /**
     * Add navigation menu
     */
    addNavigation: async (style: 'horizontal' | 'vertical' = 'horizontal', context: any) => {
      return this.generateComponent({
        component_type: 'navigation',
        requirements: {
          style,
          responsive: true,
          dropdown: true
        },
        context
      });
    },

    /**
     * Add chart component
     */
    addChart: async (chartType: 'line' | 'bar' | 'pie' | 'area' = 'line', dataSource: string, context: any) => {
      return this.generateComponent({
        component_type: 'chart',
        requirements: {
          type: chartType,
          dataSource,
          responsive: true,
          interactive: true
        },
        context
      });
    },

    /**
     * Add form with validation
     */
    addForm: async (fields: string[], validationRules: any = {}, context: any) => {
      return this.generateComponent({
        component_type: 'form',
        requirements: {
          fields,
          validation: validationRules,
          responsive: true,
          accessibility: true
        },
        context
      });
    },

    /**
     * Add authentication pages
     */
    addAuth: async (providers: string[] = ['email'], features: string[] = [], context: any) => {
      return this.createPage({
        page_type: 'authentication',
        features: ['login', 'register', 'forgot_password', ...features],
        context: {
          ...context,
          auth_providers: providers
        }
      });
    },

    /**
     * Add dashboard page
     */
    addDashboard: async (widgets: string[] = ['stats', 'charts', 'recent_activity'], context: any) => {
      return this.createPage({
        page_type: 'dashboard',
        features: widgets,
        context
      });
    },

    /**
     * Optimize for mobile
     */
    optimizeForMobile: async (context: any) => {
      return this.processCommand({
        command: 'Optimize the entire app for mobile devices with responsive design and touch-friendly interactions',
        context,
        platform: 'mobile_responsive'
      });
    },

    /**
     * Improve SEO
     */
    improveSEO: async (context: any) => {
      return this.processCommand({
        command: 'Improve SEO by adding meta tags, structured data, proper headings, and performance optimizations',
        context
      });
    },

    /**
     * Add dark mode
     */
    addDarkMode: async (context: any) => {
      return this.processCommand({
        command: 'Add dark mode support with toggle functionality and proper color schemes',
        context
      });
    }
  };

  /**
   * Platform-specific exports
   */
  exportToPlatform = {
    /**
     * Export to React Native
     */
    reactNative: async (appConfig: any, features: string[] = []) => {
      return this.exportCode({
        target_platform: 'mobile_react_native',
        app_config: appConfig,
        context: { features }
      });
    },

    /**
     * Export to Flutter
     */
    flutter: async (appConfig: any, features: string[] = []) => {
      return this.exportCode({
        target_platform: 'mobile_flutter',
        app_config: appConfig,
        context: { features }
      });
    },

    /**
     * Export to Next.js
     */
    nextjs: async (appConfig: any, features: string[] = []) => {
      return this.exportCode({
        target_platform: 'web_nextjs',
        app_config: appConfig,
        context: { features }
      });
    },

    /**
     * Export backend to Node.js
     */
    nodejs: async (appConfig: any, features: string[] = []) => {
      return this.exportCode({
        target_platform: 'backend_nodejs',
        app_config: appConfig,
        context: { features }
      });
    },

    /**
     * Export backend to FastAPI
     */
    fastapi: async (appConfig: any, features: string[] = []) => {
      return this.exportCode({
        target_platform: 'backend_fastapi',
        app_config: appConfig,
        context: { features }
      });
    }
  };

  /**
   * Generate session ID
   */
  generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Validate command before sending
   */
  private validateCommand(command: string): boolean {
    return command.trim().length > 0 && command.length < 1000;
  }

  /**
   * Format error messages
   */
  private formatError(error: any): string {
    if (error.response?.data?.detail) {
      return error.response.data.detail;
    }
    return error.message || 'An unexpected error occurred';
  }
}

export const enhancedAIAgentService = new EnhancedAIAgentService();