/**
 * Cross-Platform Export Service
 * Handles exporting apps to different platforms (React Native, Flutter, etc.)
 */

import { apiClient } from './apiClient';

export interface Platform {
  id: string;
  name: string;
  description: string;
  icon: string;
  features: string[];
  requirements: string[];
  estimated_time: string;
  supported: boolean;
}

export interface ExportConfig {
  include_dependencies?: boolean;
  include_styles?: boolean;
  include_navigation?: boolean;
  include_state_management?: boolean;
  typescript?: boolean;
  package_manager?: 'npm' | 'yarn' | 'pnpm';
}

export interface ExportResult {
  success: boolean;
  platform: string;
  export_id: string;
  files_count: number;
  dependencies_count: number;
  ready_for_download: boolean;
  result: {
    files: Record<string, string>;
    dependencies: string[];
    dev_dependencies: string[];
    scripts: Record<string, string>;
    configuration_files: Record<string, string>;
    instructions: string;
  };
}

export interface ExportPreview {
  platform: string;
  estimated_files: number;
  file_structure: Record<string, string>;
  components_breakdown: Record<string, number>;
  features: string[];
  estimated_size: string;
}

export interface BatchExportResult {
  success: boolean;
  total_platforms: number;
  successful_exports: number;
  failed_exports: number;
  results: Array<{
    platform: string;
    success: boolean;
    files_count: number;
    errors: string[];
  }>;
  batch_id: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
  component_count: number;
  estimated_export_time: string;
}

class CrossPlatformExportService {
  private baseUrl = '/api/v1/export';

  /**
   * Get supported export platforms
   */
  async getSupportedPlatforms(): Promise<{
    supported_platforms: Platform[];
    coming_soon: Platform[];
    total_platforms: number;
  }> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/platforms`);
      return response.data;
    } catch (error) {
      console.error('Failed to get supported platforms:', error);
      throw new Error('Failed to get supported platforms');
    }
  }

  /**
   * Validate app data before export
   */
  async validateAppData(appData: any): Promise<ValidationResult> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/validate`, {
        app_data: appData
      });
      return response.data;
    } catch (error) {
      console.error('Failed to validate app data:', error);
      throw new Error('Failed to validate app data');
    }
  }

  /**
   * Export app to specific platform
   */
  async exportToPlatform(
    platform: string,
    appData: any,
    config: ExportConfig = {}
  ): Promise<ExportResult> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/${platform}`, {
        app_data: appData,
        config
      });
      return response.data;
    } catch (error) {
      console.error(`Failed to export to ${platform}:`, error);
      throw new Error(`Failed to export to ${platform}`);
    }
  }

  /**
   * Download exported app as ZIP file
   */
  async downloadExport(
    platform: string,
    appData: any,
    config: ExportConfig = {}
  ): Promise<Blob> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/${platform}/download`, {
        app_data: appData,
        config
      }, {
        responseType: 'blob'
      });
      return response.data;
    } catch (error) {
      console.error(`Failed to download ${platform} export:`, error);
      throw new Error(`Failed to download ${platform} export`);
    }
  }

  /**
   * Export to multiple platforms
   */
  async batchExport(
    platforms: string[],
    appData: any,
    config: ExportConfig = {}
  ): Promise<BatchExportResult> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/batch`, {
        app_data: appData,
        platforms,
        config
      });
      return response.data;
    } catch (error) {
      console.error('Failed to perform batch export:', error);
      throw new Error('Failed to perform batch export');
    }
  }

  /**
   * Get platform-specific templates
   */
  async getPlatformTemplates(platform: string): Promise<{
    platform: string;
    templates: Array<{
      id: string;
      name: string;
      description: string;
      preview: string;
    }>;
    count: number;
  }> {
    try {
      const response = await apiClient.get(`${this.baseUrl}/templates/${platform}`);
      return response.data;
    } catch (error) {
      console.error(`Failed to get templates for ${platform}:`, error);
      throw new Error(`Failed to get templates for ${platform}`);
    }
  }

  /**
   * Preview export without generating files
   */
  async previewExport(platform: string, appData: any): Promise<{
    success: boolean;
    preview: ExportPreview;
    ready_to_export: boolean;
  }> {
    try {
      const response = await apiClient.post(`${this.baseUrl}/${platform}/preview`, {
        app_data: appData
      });
      return response.data;
    } catch (error) {
      console.error(`Failed to preview ${platform} export:`, error);
      throw new Error(`Failed to preview ${platform} export`);
    }
  }

  /**
   * Quick export methods for common platforms
   */
  async exportToReactNative(appData: any, config: ExportConfig = {}): Promise<ExportResult> {
    return this.exportToPlatform('mobile_react_native', appData, {
      typescript: true,
      include_navigation: true,
      include_state_management: true,
      ...config
    });
  }

  async exportToFlutter(appData: any, config: ExportConfig = {}): Promise<ExportResult> {
    return this.exportToPlatform('mobile_flutter', appData, {
      include_navigation: true,
      include_state_management: true,
      ...config
    });
  }

  async exportToNextJS(appData: any, config: ExportConfig = {}): Promise<ExportResult> {
    return this.exportToPlatform('web_nextjs', appData, {
      typescript: true,
      include_dependencies: true,
      include_styles: true,
      ...config
    });
  }

  async exportToFastAPI(appData: any, config: ExportConfig = {}): Promise<ExportResult> {
    return this.exportToPlatform('backend_fastapi', appData, {
      include_dependencies: true,
      ...config
    });
  }

  async exportToNodeJS(appData: any, config: ExportConfig = {}): Promise<ExportResult> {
    return this.exportToPlatform('backend_nodejs', appData, {
      typescript: true,
      include_dependencies: true,
      ...config
    });
  }

  /**
   * Download methods for different platforms
   */
  async downloadReactNativeExport(appData: any, config: ExportConfig = {}): Promise<Blob> {
    return this.downloadExport('mobile_react_native', appData, config);
  }

  async downloadFlutterExport(appData: any, config: ExportConfig = {}): Promise<Blob> {
    return this.downloadExport('mobile_flutter', appData, config);
  }

  async downloadNextJSExport(appData: any, config: ExportConfig = {}): Promise<Blob> {
    return this.downloadExport('web_nextjs', appData, config);
  }

  /**
   * Utility methods
   */
  async triggerDownload(blob: Blob, filename: string): Promise<void> {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }

  /**
   * Get estimated export time for platform
   */
  getEstimatedTime(platform: string, componentCount: number): string {
    const baseTime: Record<string, number> = {
      'mobile_react_native': 2,
      'mobile_flutter': 3,
      'web_nextjs': 1,
      'backend_fastapi': 1,
      'backend_nodejs': 1
    };
    const platformTime = baseTime[platform] || 2;

    const componentTime = Math.ceil(componentCount / 10) * 0.5;
    const totalMinutes = platformTime + componentTime;

    if (totalMinutes < 1) {
      return '< 1 minute';
    } else if (totalMinutes === 1) {
      return '1 minute';
    } else {
      return `${Math.ceil(totalMinutes)} minutes`;
    }
  }

  /**
   * Get platform icon
   */
  getPlatformIcon(platform: string): string {
    const icons: Record<string, string> = {
      'mobile_react_native': '📱',
      'mobile_flutter': '🦋',
      'web_nextjs': '⚡',
      'web_react': '⚛️',
      'backend_fastapi': '🚀',
      'backend_nodejs': '🟢',
      'backend_express': '🚂'
    };
    return icons[platform] || '📦';
  }

  /**
   * Check if platform is supported
   */
  async isPlatformSupported(platform: string): Promise<boolean> {
    try {
      const platforms = await this.getSupportedPlatforms();
      return platforms.supported_platforms.some(p => p.id === platform);
    } catch (error) {
      return false;
    }
  }

  /**
   * Get export recommendations based on app data
   */
  getExportRecommendations(appData: any): Array<{
    platform: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }> {
    const recommendations = [];
    const components = appData.components || [];
    const hasCharts = components.some((c: any) => c.type?.includes('Chart'));
    const hasNavigation = components.some((c: any) => c.type === 'Navbar');
    const hasForms = components.some((c: any) => c.type === 'Input' || c.type === 'Form');

    // React Native recommendation
    if (components.length > 0) {
      recommendations.push({
        platform: 'mobile_react_native',
        reason: 'Your app is ready for mobile deployment with React Native',
        priority: 'high' as const
      });
    }

    // Flutter recommendation
    if (hasCharts || components.length > 5) {
      recommendations.push({
        platform: 'mobile_flutter',
        reason: 'Flutter provides excellent performance for complex apps with charts',
        priority: 'medium' as const
      });
    }

    // Next.js recommendation
    if (hasNavigation || hasForms) {
      recommendations.push({
        platform: 'web_nextjs',
        reason: 'Next.js is perfect for web apps with navigation and forms',
        priority: 'high' as const
      });
    }

    // Backend recommendations
    if (hasForms) {
      recommendations.push({
        platform: 'backend_fastapi',
        reason: 'FastAPI backend needed for form processing and data handling',
        priority: 'medium' as const
      });
    }

    return recommendations.sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  }
}

export const crossPlatformExportService = new CrossPlatformExportService();