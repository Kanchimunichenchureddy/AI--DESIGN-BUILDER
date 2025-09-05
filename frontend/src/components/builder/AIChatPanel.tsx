import React, { useState, useCallback, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import { aiService, AIMessage, AIGenerateRequest } from '@/services/aiService';
import { useAppBuilder } from './AppBuilderContext';
import { DroppedComponent } from './types';

interface AIChatPanelProps {
  isVisible: boolean;
  onClose: () => void;
}

export const AIChatPanel: React.FC<AIChatPanelProps> = ({ isVisible, onClose }) => {
  const { addComponent, generateComponentId, dispatch } = useAppBuilder();
  const [messages, setMessages] = useState<AIMessage[]>([
    {
      id: '1',
      role: 'system',
      content: 'Hello! I\'m your AI assistant for building applications. I can generate complete apps based on your descriptions.\n\n🚀 **What I can create:**\n• Login & Authentication forms\n• Todo lists & task managers\n• Contact forms & surveys\n• Dashboards & analytics\n• Photo galleries & media\n• Pricing & subscription pages\n• Landing pages & marketing\n• Blog layouts & content\n• E-commerce & shopping\n• User profiles & settings\n\n💡 **Try saying:** "Create a modern login form" or "Build a todo app with categories"',
      timestamp: new Date()
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  useEffect(() => {
    if (isVisible && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isVisible]);

  const handleSendMessage = useCallback(async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: AIMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);

    try {
      // Enhanced pattern matching for app generation
      const shouldGenerate = (
        inputValue.toLowerCase().includes('create') || 
        inputValue.toLowerCase().includes('build') || 
        inputValue.toLowerCase().includes('make') ||
        inputValue.toLowerCase().includes('generate') ||
        inputValue.toLowerCase().includes('design') ||
        inputValue.toLowerCase().includes('develop')
      );
      
      if (shouldGenerate) {
        // Show thinking message immediately
        const thinkingMessage: AIMessage = {
          id: (Date.now() + 0.5).toString(),
          role: 'assistant',
          content: '🤔 Analyzing your request and generating components...',
          timestamp: new Date()
        };
        setMessages(prev => [...prev, thinkingMessage]);
        
        const generateRequest: AIGenerateRequest = {
          prompt: inputValue,
          appType: 'webapp',
          context: `Previous messages: ${messages.slice(-3).map(m => m.content).join(' ')}`
        };

        const result = await aiService.generateApp(generateRequest);
        
        // Remove thinking message
        setMessages(prev => prev.filter(m => m.id !== thinkingMessage.id));
        
        if (result.success && result.components.length > 0) {
          // Clear existing components first
          dispatch({ type: 'CLEAR_ALL' });
          
          // Add generated components with a small delay for better UX
          let componentCount = 0;
          for (const comp of result.components) {
            setTimeout(() => {
              const newComponent: DroppedComponent = {
                id: generateComponentId(),
                type: comp.type,
                props: comp.props,
                position: comp.position,
                size: comp.size,
                parentId: comp.parentId
              };
              addComponent(newComponent);
              componentCount++;
              
              // Show progress
              if (componentCount === result.components.length) {
                toast.success(`✨ Generated ${componentCount} components!`);
              }
            }, componentCount * 100); // Stagger component addition
          }

          const aiResponse: AIMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: `✨ **${result.message}**\n\nI've generated **${result.components.length} components** for your app! \n\n🚀 **What you can do now:**\n${result.suggestions?.map(s => `• ${s}`).join('\n') || '• Customize components using the properties panel\n• Move and resize components as needed\n• Add more components from the palette'}\n\n💬 **Want to modify?** Just tell me what to change!`,
            timestamp: new Date()
          };

          setMessages(prev => [...prev, aiResponse]);
          
          // Show success toast with component count
          setTimeout(() => {
            toast.success(`🎉 App generated successfully! ${result.components.length} components added.`);
          }, result.components.length * 100 + 500);
        } else {
          throw new Error('Failed to generate app components');
        }
      } else {
        // Handle as regular conversation
        const conversationTopics = [
          'help', 'how', 'what', 'explain', 'tell me', 'show me', 'guide', 'tutorial'
        ];
        
        const isQuestion = conversationTopics.some(topic => 
          inputValue.toLowerCase().includes(topic)
        );
        
        if (isQuestion) {
          // Provide helpful guidance
          const helpResponse: AIMessage = {
            id: (Date.now() + 1).toString(),
            role: 'assistant',
            content: `I'd be happy to help! \n\n🚀 **To generate an app, try:**\n• "Create a [type] app" (e.g., "Create a todo app")\n• "Build a [feature]" (e.g., "Build a contact form")\n• "Make a [layout]" (e.g., "Make a dashboard")\n\n📝 **Popular requests:**\n• Login forms with authentication\n• Todo lists with categories\n• Contact forms with validation\n• Dashboards with charts\n• Photo galleries\n• Pricing pages\n\n💡 **Be specific for better results!** Instead of "make a form", try "create a contact form with name, email, and message fields".`,
            timestamp: new Date()
          };
          setMessages(prev => [...prev, helpResponse]);
        } else {
          // Regular chat using AI service
          const aiResponse = await aiService.chatWithAI([...messages, userMessage]);
          setMessages(prev => [...prev, aiResponse]);
        }
      }
    } catch (error) {
      console.error('AI request failed:', error);
      const errorMessage: AIMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `😔 Oops! I encountered an error while processing your request.\n\n🔄 **Please try:**\n• Refreshing the page and trying again\n• Being more specific in your request\n• Using simpler language\n\n💬 **Example requests:**\n• "Create a login form"\n• "Build a simple todo app"\n• "Make a contact form with email validation"\n\nI'm here to help once you're ready to try again!`,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorMessage]);
      toast.error('AI request failed - please try again');
    } finally {
      setIsLoading(false);
    }
  }, [inputValue, isLoading, messages, addComponent, generateComponentId, dispatch]);

  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  const quickPrompts = [
    'Create a modern login form with social auth',
    'Build a todo list app with categories',
    'Make a contact form with validation',
    'Create a dashboard with analytics charts',
    'Build a photo gallery with lightbox',
    'Make a pricing page with 3 tiers',
    'Create a landing page with hero section',
    'Build a blog layout with article cards',
    'Make an e-commerce product catalog',
    'Create a user profile page',
    'Build a settings panel with tabs',
    'Make a team management interface'
  ];

  const handleQuickPrompt = useCallback((prompt: string) => {
    setInputValue(prompt);
    inputRef.current?.focus();
  }, []);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl h-3/4 flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <span className="text-2xl">🤖</span>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">AI Assistant</h2>
              <p className="text-sm text-gray-500">Describe your app and I'll build it for you</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div
              key={message.id}
              className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                  message.role === 'user'
                    ? 'bg-blue-600 text-white'
                    : message.role === 'system'
                    ? 'bg-gray-100 text-gray-800 border'
                    : 'bg-gray-200 text-gray-800'
                }`}
              >
                <p className="whitespace-pre-wrap">{message.content}</p>
                <p className={`text-xs mt-1 ${message.role === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                  {message.timestamp.toLocaleTimeString()}
                </p>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="flex justify-start">
              <div className="bg-gray-200 text-gray-800 px-4 py-2 rounded-lg">
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-2 border-gray-600 border-t-transparent"></div>
                  <span>AI is thinking...</span>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        <div className="px-4 py-2 border-t border-gray-100">
          <p className="text-xs text-gray-500 mb-2">Quick prompts:</p>
          <div className="flex flex-wrap gap-2">
            {quickPrompts.map((prompt, index) => (
              <button
                key={index}
                onClick={() => handleQuickPrompt(prompt)}
                className="px-3 py-1 text-xs bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors duration-200"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex space-x-2">
            <input
              ref={inputRef}
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Describe the app you want to build..."
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              disabled={isLoading}
            />
            <button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
            >
              Send
            </button>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            💡 **Pro Tips:** Be specific ("Create a modern login form with Google auth") | Use action words ("Build", "Create", "Make") | Mention features you want ("with validation", "with charts")
          </p>
        </div>
      </div>
    </div>
  );
};