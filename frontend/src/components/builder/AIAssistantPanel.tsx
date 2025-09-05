import React, { useState, useRef, useEffect } from 'react';
import { 
  MessageCircle, 
  Send, 
  Minimize2, 
  Maximize2, 
  X, 
  Bot, 
  User, 
  Lightbulb,
  Code,
  Zap,
  Wand2,
  Download,
  RefreshCw
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import toast from 'react-hot-toast';

interface Message {
  id: string;
  type: 'user' | 'ai' | 'system';
  content: string;
  timestamp: Date;
  actions?: ActionButton[];
  metadata?: any;
}

interface ActionButton {
  label: string;
  action: string;
  icon?: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'success' | 'warning';
  data?: any;
}

interface Suggestion {
  id: string;
  type: 'improvement' | 'feature' | 'optimization' | 'fix';
  title: string;
  description: string;
  impact: 'low' | 'medium' | 'high';
  actionable: boolean;
  code?: string;
}

interface AIAssistantPanelProps {
  isOpen: boolean;
  onToggle: () => void;
  currentContext: any;
  onExecuteAction: (action: string, data: any) => void;
  onApplyChanges: (changes: any) => void;
}

export const AIAssistantPanel: React.FC<AIAssistantPanelProps> = ({
  isOpen,
  onToggle,
  currentContext,
  onExecuteAction,
  onApplyChanges
}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hi! I\'m your AI assistant. I can help you build, modify, and optimize your app. Try commands like:\n\n• "Change dashboard title to AI Control Panel"\n• "Add a login page with Google Sign-In"\n• "Create a chart for expense tracking"\n• "Suggest improvements for my app"',
      timestamp: new Date(),
      actions: [
        { label: 'Get Templates', action: 'show_templates', icon: <Code className="w-4 h-4" /> },
        { label: 'Auto Optimize', action: 'auto_optimize', icon: <Zap className="w-4 h-4" /> },
        { label: 'Export Code', action: 'export_menu', icon: <Download className="w-4 h-4" /> }
      ]
    }
  ]);
  
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [activeTab, setActiveTab] = useState<'chat' | 'suggestions'>('chat');
  const [sessionId] = useState(() => `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`);
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (isOpen && !isMinimized) {
      inputRef.current?.focus();
      generateContextualSuggestions();
    }
  }, [isOpen, isMinimized, currentContext]);

  const generateContextualSuggestions = async () => {
    try {
      const response = await fetch('/api/v1/ai/agent/suggest-improvements', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          focus_areas: ['design', 'ux', 'performance'],
          current_app: currentContext,
          context: { session_id: sessionId }
        })
      });
      
      if (response.ok) {
        const data = await response.json();
        if (data.result && data.result.suggestions) {
          setSuggestions(data.result.suggestions);
        }
      }
    } catch (error) {
      console.error('Failed to generate suggestions:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;

    const userMessage: Message = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type: 'user',
      content: inputMessage,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/v1/ai/agent/command', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          command: inputMessage,
          context: currentContext,
          session_id: sessionId
        })
      });

      if (!response.ok) {
        throw new Error('Failed to process command');
      }

      const data = await response.json();
      
      const aiMessage: Message = {
        id: `ai_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        type: 'ai',
        content: formatAIResponse(data.result),
        timestamp: new Date(),
        actions: generateActionsFromResult(data.result),
        metadata: data.result
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // If the AI made changes, notify parent
      if (data.result.changes) {
        onApplyChanges(data.result.changes);
        toast.success('Changes applied successfully!');
      }

    } catch (error) {
      const errorMessage: Message = {
        id: `error_${Date.now()}`,
        type: 'system',
        content: `Sorry, I encountered an error: ${error instanceof Error ? error.message : 'Unknown error'}. Please try again.`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      toast.error('Failed to process command');
    } finally {
      setIsLoading(false);
    }
  };

  const formatAIResponse = (result: any): string => {
    if (result.action === 'edit_content') {
      return `✅ I've updated the content as requested. The changes include:\n\n${JSON.stringify(result.changes, null, 2)}`;
    } else if (result.action === 'generate_component') {
      return `🎨 I've generated a new ${result.type} component for you. The component includes all the features you requested and follows best practices.`;
    } else if (result.action === 'create_page') {
      return `📄 I've created a new ${result.type} page with the following features:\n\n${result.page?.features?.join('\n• ') || 'Complete page structure'}`;
    } else if (result.action === 'suggest_improvements') {
      return `💡 I've analyzed your app and found several improvement opportunities:\n\n${result.suggestions?.map((s: any, i: number) => `${i + 1}. ${s.title}: ${s.description}`).join('\n\n') || 'Analysis complete'}`;
    } else if (result.action === 'export_code') {
      return `📦 I've prepared your app export for ${result.platform}. The code is ready for deployment with all dependencies included.`;
    }
    
    return result.message || JSON.stringify(result, null, 2);
  };

  const generateActionsFromResult = (result: any): ActionButton[] => {
    const actions: ActionButton[] = [];
    
    if (result.action === 'generate_component' && result.component) {
      actions.push({
        label: 'Add Component',
        action: 'add_component',
        icon: <Wand2 className="w-4 h-4" />,
        variant: 'primary',
        data: result.component
      });
    }
    
    if (result.action === 'create_page' && result.page) {
      actions.push({
        label: 'Create Page',
        action: 'create_page',
        icon: <Code className="w-4 h-4" />,
        variant: 'primary',
        data: result.page
      });
    }
    
    if (result.action === 'export_code') {
      actions.push({
        label: 'Download Export',
        action: 'download_export',
        icon: <Download className="w-4 h-4" />,
        variant: 'success',
        data: result.exported_code
      });
    }
    
    if (result.suggestions && result.suggestions.length > 0) {
      actions.push({
        label: 'Apply Suggestions',
        action: 'apply_suggestions',
        icon: <Lightbulb className="w-4 h-4" />,
        variant: 'warning',
        data: result.suggestions
      });
    }

    return actions;
  };

  const handleActionClick = (action: string, data: any) => {
    onExecuteAction(action, data);
    
    if (action === 'show_templates') {
      setActiveTab('suggestions');
      // Load templates
    } else if (action === 'auto_optimize') {
      handleAutoOptimize();
    } else if (action === 'export_menu') {
      // Show export options
    }
  };

  const handleAutoOptimize = async () => {
    setIsLoading(true);
    try {
      const response = await fetch('/api/v1/ai/agent/auto-optimize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app_config: currentContext
        })
      });

      if (response.ok) {
        const data = await response.json();
        onApplyChanges(data.result.optimized_app);
        toast.success('App automatically optimized!');
        
        const aiMessage: Message = {
          id: `auto_opt_${Date.now()}`,
          type: 'ai',
          content: `🚀 Auto-optimization complete! I've improved your app's performance, accessibility, and user experience. Check the changes applied.`,
          timestamp: new Date()
        };
        setMessages(prev => [...prev, aiMessage]);
      }
    } catch (error) {
      toast.error('Auto-optimization failed');
    } finally {
      setIsLoading(false);
    }
  };

  const QuickActions = () => (
    <div className="p-4 border-t border-gray-200">
      <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Actions</h4>
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => setInputMessage("Add a navigation menu with dropdown")}
          className="p-2 text-xs bg-blue-50 hover:bg-blue-100 rounded-lg text-blue-700 transition-colors"
        >
          🧭 Add Navigation
        </button>
        <button
          onClick={() => setInputMessage("Create a contact form with validation")}
          className="p-2 text-xs bg-green-50 hover:bg-green-100 rounded-lg text-green-700 transition-colors"
        >
          📝 Contact Form
        </button>
        <button
          onClick={() => setInputMessage("Add a chart to display analytics data")}
          className="p-2 text-xs bg-purple-50 hover:bg-purple-100 rounded-lg text-purple-700 transition-colors"
        >
          📊 Add Chart
        </button>
        <button
          onClick={() => setInputMessage("Suggest performance improvements")}
          className="p-2 text-xs bg-orange-50 hover:bg-orange-100 rounded-lg text-orange-700 transition-colors"
        >
          ⚡ Optimize
        </button>
      </div>
    </div>
  );

  const SuggestionsPanel = () => (
    <div className="flex-1 overflow-y-auto p-4">
      <h4 className="text-sm font-medium text-gray-700 mb-3">AI Suggestions</h4>
      <div className="space-y-3">
        {suggestions.map((suggestion) => (
          <div key={suggestion.id} className="p-3 bg-gray-50 rounded-lg">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <h5 className="text-sm font-medium text-gray-900">{suggestion.title}</h5>
                <p className="text-xs text-gray-600 mt-1">{suggestion.description}</p>
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-2 ${
                  suggestion.impact === 'high' ? 'bg-red-100 text-red-800' :
                  suggestion.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                  'bg-green-100 text-green-800'
                }`}>
                  {suggestion.impact} impact
                </span>
              </div>
              {suggestion.actionable && (
                <button
                  onClick={() => handleActionClick('apply_suggestion', suggestion)}
                  className="ml-2 px-3 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700 transition-colors"
                >
                  Apply
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  if (!isOpen) {
    return (
      <button
        onClick={onToggle}
        className="fixed bottom-6 right-6 w-14 h-14 bg-blue-600 hover:bg-blue-700 text-white rounded-full shadow-lg flex items-center justify-center transition-all duration-200 hover:scale-110 z-50"
      >
        <Bot className="w-6 h-6" />
      </button>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, x: 400 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 400 }}
      className={`fixed right-6 bottom-6 w-96 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 ${
        isMinimized ? 'h-14' : 'h-[600px]'
      } transition-all duration-300`}
    >
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-t-lg">
        <div className="flex items-center space-x-2">
          <Bot className="w-5 h-5" />
          <span className="font-medium">AI Assistant</span>
          {isLoading && <RefreshCw className="w-4 h-4 animate-spin" />}
        </div>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsMinimized(!isMinimized)}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
          </button>
          <button
            onClick={onToggle}
            className="p-1 hover:bg-white/20 rounded transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {!isMinimized && (
        <>
          {/* Tabs */}
          <div className="flex border-b border-gray-200">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === 'chat'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              💬 Chat
            </button>
            <button
              onClick={() => setActiveTab('suggestions')}
              className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                activeTab === 'suggestions'
                  ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              💡 Suggestions
            </button>
          </div>

          {activeTab === 'chat' ? (
            <>
              {/* Messages */}
              <div className="flex-1 overflow-y-auto p-4 h-96 space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    <div
                      className={`max-w-[85%] p-3 rounded-lg ${
                        message.type === 'user'
                          ? 'bg-blue-600 text-white'
                          : message.type === 'system'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      <div className="flex items-start space-x-2">
                        {message.type === 'ai' && <Bot className="w-4 h-4 mt-1 flex-shrink-0" />}
                        {message.type === 'user' && <User className="w-4 h-4 mt-1 flex-shrink-0" />}
                        <div className="flex-1">
                          <p className="text-sm whitespace-pre-wrap">{message.content}</p>
                          {message.actions && message.actions.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-3">
                              {message.actions.map((action, index) => (
                                <button
                                  key={index}
                                  onClick={() => handleActionClick(action.action, action.data)}
                                  className={`inline-flex items-center space-x-1 px-3 py-1 rounded-full text-xs font-medium transition-colors ${
                                    action.variant === 'primary' ? 'bg-blue-600 text-white hover:bg-blue-700' :
                                    action.variant === 'success' ? 'bg-green-600 text-white hover:bg-green-700' :
                                    action.variant === 'warning' ? 'bg-yellow-600 text-white hover:bg-yellow-700' :
                                    'bg-gray-600 text-white hover:bg-gray-700'
                                  }`}
                                >
                                  {action.icon}
                                  <span>{action.label}</span>
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
                <div ref={messagesEndRef} />
              </div>

              {/* Quick Actions */}
              <QuickActions />

              {/* Input */}
              <div className="p-4 border-t border-gray-200">
                <div className="flex space-x-2">
                  <input
                    ref={inputRef}
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                    placeholder="Ask me to modify your app..."
                    className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                    disabled={isLoading}
                  />
                  <button
                    onClick={handleSendMessage}
                    disabled={isLoading || !inputMessage.trim()}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </>
          ) : (
            <SuggestionsPanel />
          )}
        </>
      )}
    </motion.div>
  );
};