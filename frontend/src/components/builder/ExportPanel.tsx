import React, { useState, useEffect } from 'react';
import { 
  Download, 
  Smartphone, 
  Globe, 
  Server, 
  Package, 
  CheckCircle, 
  AlertCircle,
  Clock,
  Settings,
  Eye,
  Play,
  X,
  Loader
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';
import { crossPlatformExportService, Platform, ExportConfig, ExportResult } from '../../services/crossPlatformExportService';

interface ExportPanelProps {
  isOpen: boolean;
  onClose: () => void;
  appData: any;
  appName?: string;
}

interface ExportProgress {
  platform: string;
  status: 'waiting' | 'exporting' | 'success' | 'error';
  progress: number;
  message: string;
  result?: ExportResult;
}

export const ExportPanel: React.FC<ExportPanelProps> = ({
  isOpen,
  onClose,
  appData,
  appName = 'MyApp'
}) => {
  const [platforms, setPlatforms] = useState<Platform[]>([]);
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([]);
  const [exportConfig, setExportConfig] = useState<ExportConfig>({
    include_dependencies: true,
    include_styles: true,
    include_navigation: true,
    include_state_management: true,
    typescript: true,
    package_manager: 'npm'
  });
  const [exportProgress, setExportProgress] = useState<Record<string, ExportProgress>>({});
  const [isExporting, setIsExporting] = useState(false);
  const [showConfig, setShowConfig] = useState(false);
  const [activeTab, setActiveTab] = useState<'platforms' | 'config' | 'progress'>('platforms');
  const [recommendations, setRecommendations] = useState<Array<{
    platform: string;
    reason: string;
    priority: 'high' | 'medium' | 'low';
  }>>([]);

  useEffect(() => {
    if (isOpen) {
      loadPlatforms();
      generateRecommendations();
    }
  }, [isOpen, appData]);

  const loadPlatforms = async () => {
    try {
      const result = await crossPlatformExportService.getSupportedPlatforms();
      setPlatforms(result.supported_platforms);
    } catch (error) {
      toast.error('Failed to load platforms');
    }
  };

  const generateRecommendations = () => {
    const recs = crossPlatformExportService.getExportRecommendations(appData);
    setRecommendations(recs);
    
    // Auto-select high priority platforms
    const highPriorityPlatforms = recs
      .filter(r => r.priority === 'high')
      .map(r => r.platform);
    setSelectedPlatforms(highPriorityPlatforms);
  };

  const handlePlatformToggle = (platformId: string) => {
    setSelectedPlatforms(prev => 
      prev.includes(platformId)
        ? prev.filter(id => id !== platformId)
        : [...prev, platformId]
    );
  };

  const handleExportAll = async () => {
    if (selectedPlatforms.length === 0) {
      toast.error('Please select at least one platform');
      return;
    }

    setIsExporting(true);
    setActiveTab('progress');
    
    // Initialize progress for all selected platforms
    const initialProgress: Record<string, ExportProgress> = {};
    selectedPlatforms.forEach(platform => {
      initialProgress[platform] = {
        platform,
        status: 'waiting',
        progress: 0,
        message: 'Preparing export...'
      };
    });
    setExportProgress(initialProgress);

    try {
      // Export to each platform
      for (const platform of selectedPlatforms) {
        setExportProgress(prev => ({
          ...prev,
          [platform]: {
            ...prev[platform],
            status: 'exporting',
            progress: 25,
            message: 'Exporting to platform...'
          }
        }));

        try {
          const result = await crossPlatformExportService.exportToPlatform(
            platform,
            appData,
            exportConfig
          );

          setExportProgress(prev => ({
            ...prev,
            [platform]: {
              ...prev[platform],
              status: 'success',
              progress: 100,
              message: 'Export completed!',
              result
            }
          }));
          
        } catch (error) {
          setExportProgress(prev => ({
            ...prev,
            [platform]: {
              ...prev[platform],
              status: 'error',
              progress: 0,
              message: `Export failed: ${error.message}`
            }
          }));
        }
      }

      const successCount = Object.values(exportProgress).filter(p => p.status === 'success').length;
      if (successCount > 0) {
        toast.success(`Successfully exported to ${successCount} platform(s)!`);
      }
      
    } catch (error) {
      toast.error('Export process failed');
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownload = async (platform: string) => {
    try {
      const blob = await crossPlatformExportService.downloadExport(platform, appData, exportConfig);
      const timestamp = new Date().toISOString().slice(0, 19).replace(/:/g, '-');
      const filename = `${appName}_${platform}_${timestamp}.zip`;
      await crossPlatformExportService.triggerDownload(blob, filename);
      toast.success(`Downloaded ${platform} export!`);
    } catch (error) {
      toast.error(`Failed to download ${platform} export`);
    }
  };

  const handlePreview = async (platform: string) => {
    try {
      const preview = await crossPlatformExportService.previewExport(platform, appData);
      // Show preview modal or navigate to preview page
      console.log('Preview:', preview);
      toast.success('Preview generated!');
    } catch (error) {
      toast.error('Failed to generate preview');
    }
  };

  const getPlatformIcon = (platformId: string) => {
    switch (platformId) {
      case 'mobile_react_native':
      case 'mobile_flutter':
        return <Smartphone className="w-5 h-5" />;
      case 'web_nextjs':
      case 'web_react':
        return <Globe className="w-5 h-5" />;
      case 'backend_fastapi':
      case 'backend_nodejs':
        return <Server className="w-5 h-5" />;
      default:
        return <Package className="w-5 h-5" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'error':
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case 'exporting':
        return <Loader className="w-5 h-5 text-blue-500 animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-gray-400" />;
    }
  };

  const PlatformsTab = () => (
    <div className="space-y-4">
      {/* Recommendations */}
      {recommendations.length > 0 && (
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h4 className="font-medium text-blue-900 mb-2">🎯 Recommended for your app:</h4>
          <div className="space-y-2">
            {recommendations.slice(0, 3).map((rec) => (
              <div key={rec.platform} className="text-sm text-blue-800">
                <span className="font-medium">
                  {platforms.find(p => p.id === rec.platform)?.name}
                </span>
                : {rec.reason}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Platform Selection */}
      <div className="grid grid-cols-1 gap-3">
        {platforms.map((platform) => (
          <div
            key={platform.id}
            className={`p-4 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
              selectedPlatforms.includes(platform.id)
                ? 'border-blue-500 bg-blue-50'
                : 'border-gray-200 hover:border-gray-300 bg-white'
            }`}
            onClick={() => handlePlatformToggle(platform.id)}
          >
            <div className="flex items-start space-x-3">
              <div className={`p-2 rounded-lg ${
                selectedPlatforms.includes(platform.id) ? 'bg-blue-500 text-white' : 'bg-gray-100'
              }`}>
                {getPlatformIcon(platform.id)}
              </div>
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium text-gray-900">{platform.name}</h3>
                  <span className="text-2xl">{platform.icon}</span>
                </div>
                <p className="text-sm text-gray-600 mt-1">{platform.description}</p>
                <div className="flex flex-wrap gap-1 mt-2">
                  {platform.features.slice(0, 3).map((feature) => (
                    <span
                      key={feature}
                      className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded"
                    >
                      {feature}
                    </span>
                  ))}
                </div>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-gray-500">
                    📦 {crossPlatformExportService.getEstimatedTime(platform.id, appData.components?.length || 0)}
                  </span>
                  <div className="flex space-x-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePreview(platform.id);
                      }}
                      className="p-1 text-gray-400 hover:text-gray-600 rounded"
                      title="Preview"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const ConfigTab = () => (
    <div className="space-y-6">
      <div>
        <h4 className="font-medium text-gray-900 mb-3">Export Options</h4>
        <div className="space-y-3">
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={exportConfig.include_dependencies}
              onChange={(e) => setExportConfig(prev => ({ ...prev, include_dependencies: e.target.checked }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Include dependencies</span>
          </label>
          
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={exportConfig.include_styles}
              onChange={(e) => setExportConfig(prev => ({ ...prev, include_styles: e.target.checked }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Include styles and themes</span>
          </label>
          
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={exportConfig.include_navigation}
              onChange={(e) => setExportConfig(prev => ({ ...prev, include_navigation: e.target.checked }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Include navigation setup</span>
          </label>
          
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={exportConfig.include_state_management}
              onChange={(e) => setExportConfig(prev => ({ ...prev, include_state_management: e.target.checked }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Include state management</span>
          </label>
          
          <label className="flex items-center space-x-3">
            <input
              type="checkbox"
              checked={exportConfig.typescript}
              onChange={(e) => setExportConfig(prev => ({ ...prev, typescript: e.target.checked }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm text-gray-700">Use TypeScript</span>
          </label>
        </div>
      </div>

      <div>
        <h4 className="font-medium text-gray-900 mb-3">Package Manager</h4>
        <select
          value={exportConfig.package_manager}
          onChange={(e) => setExportConfig(prev => ({ ...prev, package_manager: e.target.value as any }))}
          className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="npm">npm</option>
          <option value="yarn">Yarn</option>
          <option value="pnpm">pnpm</option>
        </select>
      </div>
    </div>
  );

  const ProgressTab = () => (
    <div className="space-y-4">
      {Object.values(exportProgress).map((progress) => {
        const platform = platforms.find(p => p.id === progress.platform);
        return (
          <div key={progress.platform} className="border rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center space-x-3">
                {getPlatformIcon(progress.platform)}
                <span className="font-medium">{platform?.name}</span>
                {getStatusIcon(progress.status)}
              </div>
              {progress.result && (
                <button
                  onClick={() => handleDownload(progress.platform)}
                  className="flex items-center space-x-1 px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                >
                  <Download className="w-4 h-4" />
                  <span>Download</span>
                </button>
              )}
            </div>
            
            <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
              <div
                className={`h-2 rounded-full transition-all duration-300 ${
                  progress.status === 'success' ? 'bg-green-500' :
                  progress.status === 'error' ? 'bg-red-500' :
                  'bg-blue-500'
                }`}
                style={{ width: `${progress.progress}%` }}
              />
            </div>
            
            <p className="text-sm text-gray-600">{progress.message}</p>
            
            {progress.result && (
              <div className="mt-2 text-xs text-gray-500">
                📁 {progress.result.files_count} files • 📦 {progress.result.dependencies_count} dependencies
              </div>
            )}
          </div>
        );
      })}
    </div>
  );

  if (!isOpen) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Export Your App</h2>
            <p className="text-sm text-gray-600 mt-1">
              Export to multiple platforms with production-ready code
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200">
          {[
            { id: 'platforms', label: '🎯 Platforms', count: selectedPlatforms.length },
            { id: 'config', label: '⚙️ Config' },
            { id: 'progress', label: '📊 Progress', count: Object.keys(exportProgress).length }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === tab.id
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab.label}
              {tab.count !== undefined && tab.count > 0 && (
                <span className="ml-2 px-2 py-1 bg-blue-100 text-blue-600 rounded-full text-xs">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="p-6 max-h-96 overflow-y-auto">
          {activeTab === 'platforms' && <PlatformsTab />}
          {activeTab === 'config' && <ConfigTab />}
          {activeTab === 'progress' && <ProgressTab />}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between p-6 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600">
            {selectedPlatforms.length > 0 && (
              <span>
                {selectedPlatforms.length} platform(s) selected • 
                Est. time: {Math.max(...selectedPlatforms.map(p => 
                  parseInt(crossPlatformExportService.getEstimatedTime(p, appData.components?.length || 0)) || 2
                ))} min
              </span>
            )}
          </div>
          <div className="flex space-x-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
            >
              Cancel
            </button>
            <button
              onClick={handleExportAll}
              disabled={selectedPlatforms.length === 0 || isExporting}
              className={`px-6 py-2 rounded-lg flex items-center space-x-2 ${
                selectedPlatforms.length === 0 || isExporting
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  : 'bg-blue-600 text-white hover:bg-blue-700'
              }`}
            >
              {isExporting ? (
                <>
                  <Loader className="w-4 h-4 animate-spin" />
                  <span>Exporting...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4" />
                  <span>Export All</span>
                </>
              )}
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};