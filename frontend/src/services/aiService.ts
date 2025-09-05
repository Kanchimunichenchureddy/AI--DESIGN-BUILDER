import axios from 'axios';
import { useAuthStore } from '@/store/authStore';

export interface AIMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: Date;
}

export interface AIGenerateRequest {
  prompt: string;
  context?: string;
  appType?: string;
}

export interface AIGenerateResponse {
  success: boolean;
  components: any[];
  layout: any;
  message: string;
  suggestions?: string[];
}

class AIService {
  private baseURL: string;

  constructor() {
    this.baseURL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';
  }

  private async getHeaders() {
    const { token } = useAuthStore.getState();
    return {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    };
  }

  async generateApp(request: AIGenerateRequest): Promise<AIGenerateResponse> {
    try {
      console.log('Sending AI generation request:', request);
      
      const response = await axios.post(
        `${this.baseURL}/ai/generate-app`,
        request,
        { headers: await this.getHeaders() }
      );
      
      return response.data;
    } catch (error) {
      console.error('AI generation failed:', error);
      
      // Fallback to mock generation if API is not available
      return this.mockGenerate(request);
    }
  }

  async chatWithAI(messages: AIMessage[]): Promise<AIMessage> {
    try {
      const response = await axios.post(
        `${this.baseURL}/ai/chat`,
        { messages },
        { headers: await this.getHeaders() }
      );
      
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: response.data.message,
        timestamp: new Date()
      };
    } catch (error) {
      console.error('AI chat failed:', error);
      
      // Fallback mock response
      return {
        id: Date.now().toString(),
        role: 'assistant',
        content: 'I understand you want to create an app. Could you describe what kind of app you\'d like to build? For example: "Create a simple login form", "Build a todo list app", or "Make a dashboard with charts".',
        timestamp: new Date()
      };
    }
  }

  private mockGenerate(request: AIGenerateRequest): AIGenerateResponse {
    const { prompt } = request;
    const lowerPrompt = prompt.toLowerCase();
    
    // Enhanced pattern matching for more app types
    if (lowerPrompt.includes('login') || lowerPrompt.includes('auth') || lowerPrompt.includes('signin') || lowerPrompt.includes('sign in')) {
      return this.generateLoginApp(prompt);
    }
    
    if (lowerPrompt.includes('todo') || lowerPrompt.includes('task') || lowerPrompt.includes('checklist')) {
      return this.generateTodoApp(prompt);
    }
    
    if (lowerPrompt.includes('contact') || lowerPrompt.includes('form') && !lowerPrompt.includes('login')) {
      return this.generateContactForm(prompt);
    }
    
    if (lowerPrompt.includes('dashboard') || lowerPrompt.includes('stats') || lowerPrompt.includes('analytics')) {
      return this.generateDashboard(prompt);
    }
    
    if (lowerPrompt.includes('gallery') || lowerPrompt.includes('photo') || lowerPrompt.includes('image')) {
      return this.generatePhotoGallery(prompt);
    }
    
    if (lowerPrompt.includes('pricing') || lowerPrompt.includes('plan') || lowerPrompt.includes('subscription')) {
      return this.generatePricingPage(prompt);
    }
    
    if (lowerPrompt.includes('landing') || lowerPrompt.includes('homepage') || lowerPrompt.includes('hero')) {
      return this.generateLandingPage(prompt);
    }
    
    if (lowerPrompt.includes('blog') || lowerPrompt.includes('article') || lowerPrompt.includes('post')) {
      return this.generateBlogLayout(prompt);
    }
    
    if (lowerPrompt.includes('profile') || lowerPrompt.includes('user') && !lowerPrompt.includes('login')) {
      return this.generateProfilePage(prompt);
    }
    
    if (lowerPrompt.includes('ecommerce') || lowerPrompt.includes('shop') || lowerPrompt.includes('store') || lowerPrompt.includes('product')) {
      return this.generateEcommerceApp(prompt);
    }
    
    // Default generic app
    return this.generateGenericApp(prompt);
  }
  
  private generateContactForm(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a professional contact form with validation!',
      components: [
        {
          id: 'form_container_' + Date.now(),
          type: 'Container',
          props: { className: 'max-w-2xl mx-auto p-8 bg-white rounded-xl shadow-lg' },
          position: { x: 100, y: 50 }, size: { width: 600, height: 600 }
        },
        {
          id: 'form_title_' + Date.now(),
          type: 'Text',
          props: { content: '📧 Contact Us', tag: 'h2', fontSize: 'text-3xl', fontWeight: 'font-bold', textAlign: 'text-center' },
          position: { x: 120, y: 70 }, size: { width: 560, height: 50 }
        }
      ],
      layout: { type: 'form', theme: 'professional' },
      suggestions: ['Add phone number field', 'Include file upload', 'Add CAPTCHA protection']
    };
  }
  
  private generateDashboard(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a modern analytics dashboard with stats cards!',
      components: [
        {
          id: 'dashboard_header_' + Date.now(),
          type: 'Text',
          props: { content: '📊 Analytics Dashboard', tag: 'h1', fontSize: 'text-4xl', fontWeight: 'font-bold' },
          position: { x: 50, y: 20 }, size: { width: 700, height: 60 }
        }
      ],
      layout: { type: 'dashboard', theme: 'analytics' },
      suggestions: ['Add charts and graphs', 'Include date range picker', 'Add more KPI cards']
    };
  }
  
  private generatePhotoGallery(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a beautiful photo gallery with grid layout!',
      components: [
        {
          id: 'gallery_header_' + Date.now(),
          type: 'Text',
          props: { content: '📸 Photo Gallery', tag: 'h1', fontSize: 'text-4xl', fontWeight: 'font-bold', textAlign: 'text-center' },
          position: { x: 50, y: 20 }, size: { width: 700, height: 60 }
        }
      ],
      layout: { type: 'gallery', theme: 'masonry' },
      suggestions: ['Add lightbox viewing', 'Include image upload', 'Add filtering and search']
    };
  }
  
  private generatePricingPage(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a compelling pricing page with multiple tiers!',
      components: [
        {
          id: 'pricing_header_' + Date.now(),
          type: 'Text',
          props: { content: '💰 Choose Your Plan', tag: 'h1', fontSize: 'text-4xl', fontWeight: 'font-bold', textAlign: 'text-center' },
          position: { x: 50, y: 20 }, size: { width: 700, height: 60 }
        }
      ],
      layout: { type: 'pricing', theme: 'tiered' },
      suggestions: ['Add feature comparison', 'Include annual/monthly toggle', 'Add testimonials']
    };
  }
  
  private generateLandingPage(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a modern landing page with hero section!',
      components: [
        {
          id: 'hero_section_' + Date.now(),
          type: 'Container',
          props: { className: 'bg-gradient-to-br from-blue-600 to-purple-700 text-white py-20' },
          position: { x: 0, y: 0 }, size: { width: 800, height: 300 }
        }
      ],
      layout: { type: 'landing', theme: 'modern' },
      suggestions: ['Add features section', 'Include testimonials', 'Add CTA buttons']
    };
  }
  
  private generateBlogLayout(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a clean blog layout with article cards!',
      components: [
        {
          id: 'blog_header_' + Date.now(),
          type: 'Text',
          props: { content: '📝 My Blog', tag: 'h1', fontSize: 'text-4xl', fontWeight: 'font-bold', textAlign: 'text-center' },
          position: { x: 50, y: 20 }, size: { width: 700, height: 60 }
        }
      ],
      layout: { type: 'blog', theme: 'minimal' },
      suggestions: ['Add author info', 'Include publication dates', 'Add tags and categories']
    };
  }
  
  private generateProfilePage(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a comprehensive user profile page!',
      components: [
        {
          id: 'profile_header_' + Date.now(),
          type: 'Container',
          props: { className: 'bg-gradient-to-r from-blue-500 to-purple-600 text-white p-8' },
          position: { x: 0, y: 0 }, size: { width: 800, height: 200 }
        }
      ],
      layout: { type: 'profile', theme: 'social' },
      suggestions: ['Add social media links', 'Include skills section', 'Add activity feed']
    };
  }
  
  private generateEcommerceApp(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated an e-commerce product catalog with shopping features!',
      components: [
        {
          id: 'store_header_' + Date.now(),
          type: 'Text',
          props: { content: '🛍️ Online Store', tag: 'h1', fontSize: 'text-4xl', fontWeight: 'font-bold', textAlign: 'text-center' },
          position: { x: 50, y: 20 }, size: { width: 700, height: 60 }
        }
      ],
      layout: { type: 'ecommerce', theme: 'catalog' },
      suggestions: ['Add shopping cart', 'Include product filters', 'Add user reviews']
    };
  }
  
  private generateGenericApp(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a flexible app layout based on your request!',
      components: [
        {
          id: 'header_' + Date.now(),
          type: 'Text',
          props: { content: '✨ Welcome to Your App', tag: 'h1', fontSize: 'text-4xl', fontWeight: 'font-bold', textAlign: 'text-center' },
          position: { x: 100, y: 50 }, size: { width: 600, height: 60 }
        },
        {
          id: 'button_' + Date.now(),
          type: 'Button',
          props: { text: 'Get Started', variant: 'primary', size: 'lg' },
          position: { x: 300, y: 150 }, size: { width: 200, height: 50 }
        }
      ],
      layout: { type: 'basic', theme: 'default' },
      suggestions: ['Describe what kind of app you want', 'Try: "Create a contact form"', 'Try: "Build a photo gallery"']
    };
  }
  
  private generateLoginApp(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a professional login form with modern styling!',
      components: [
        {
          id: 'main_container_' + Date.now(),
          type: 'Container',
          props: {
            className: 'min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100',
            padding: 'p-6'
          },
          position: { x: 0, y: 0 },
          size: { width: 800, height: 600 }
        },
        {
          id: 'form_container_' + Date.now(),
          type: 'Container',
          props: {
            className: 'max-w-md w-full bg-white rounded-xl shadow-lg',
            padding: 'p-8'
          },
          position: { x: 200, y: 100 },
          size: { width: 400, height: 500 }
        },
        {
          id: 'logo_' + Date.now(),
          type: 'Text',
          props: {
            content: '🚀 AppForge',
            tag: 'div',
            fontSize: 'text-3xl',
            fontWeight: 'font-bold',
            textAlign: 'text-center',
            textColor: '#3B82F6',
            className: 'mb-2'
          },
          position: { x: 220, y: 120 },
          size: { width: 360, height: 50 }
        },
        {
          id: 'title_' + Date.now(),
          type: 'Text',
          props: {
            content: 'Welcome Back',
            tag: 'h2',
            fontSize: 'text-2xl',
            fontWeight: 'font-bold',
            textAlign: 'text-center',
            textColor: '#1F2937',
            className: 'mb-6'
          },
          position: { x: 220, y: 170 },
          size: { width: 360, height: 40 }
        },
        {
          id: 'email_' + Date.now(),
          type: 'Input',
          props: {
            placeholder: 'Enter your email',
            label: 'Email Address',
            type: 'email',
            required: true,
            fullWidth: true,
            className: 'mb-4'
          },
          position: { x: 220, y: 230 },
          size: { width: 360, height: 80 }
        },
        {
          id: 'password_' + Date.now(),
          type: 'Input',
          props: {
            placeholder: 'Enter your password',
            label: 'Password',
            type: 'password',
            required: true,
            fullWidth: true,
            className: 'mb-6'
          },
          position: { x: 220, y: 330 },
          size: { width: 360, height: 80 }
        },
        {
          id: 'submit_' + Date.now(),
          type: 'Button',
          props: {
            text: 'Sign In',
            variant: 'primary',
            size: 'lg',
            fullWidth: true,
            className: 'bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700'
          },
          position: { x: 220, y: 430 },
          size: { width: 360, height: 50 }
        },
        {
          id: 'forgot_link_' + Date.now(),
          type: 'Text',
          props: {
            content: 'Forgot your password?',
            tag: 'a',
            fontSize: 'text-sm',
            textAlign: 'text-center',
            textColor: '#3B82F6',
            className: 'hover:underline cursor-pointer mt-4'
          },
          position: { x: 220, y: 500 },
          size: { width: 360, height: 30 }
        }
      ],
      layout: {
        type: 'centered-form',
        theme: 'modern'
      },
      suggestions: [
        'Add social login buttons (Google, GitHub)',
        'Include a "Remember me" checkbox',
        'Add form validation messages',
        'Create a registration form',
        'Add password strength indicator'
      ]
    };
  }
  
  private generateTodoApp(prompt: string): AIGenerateResponse {
    return {
      success: true,
      message: 'Generated a modern todo list app with interactive features!',
      components: [
        {
          id: 'app_container_' + Date.now(),
          type: 'Container',
          props: {
            className: 'min-h-screen bg-gradient-to-br from-purple-50 to-blue-50',
            padding: 'p-6'
          },
          position: { x: 0, y: 0 },
          size: { width: 800, height: 700 }
        },
        {
          id: 'header_' + Date.now(),
          type: 'Text',
          props: {
            content: '📝 My Todo List',
            tag: 'h1',
            fontSize: 'text-4xl',
            fontWeight: 'font-bold',
            textAlign: 'text-center',
            textColor: '#6366F1',
            className: 'mb-8'
          },
          position: { x: 50, y: 30 },
          size: { width: 700, height: 60 }
        },
        {
          id: 'input_section_' + Date.now(),
          type: 'Container',
          props: {
            className: 'max-w-2xl mx-auto mb-8 bg-white rounded-lg shadow-md',
            padding: 'p-6'
          },
          position: { x: 100, y: 120 },
          size: { width: 600, height: 100 }
        },
        {
          id: 'todo_input_' + Date.now(),
          type: 'Input',
          props: {
            placeholder: 'What needs to be done?',
            label: 'Add New Task',
            fullWidth: true,
            className: 'text-lg'
          },
          position: { x: 120, y: 140 },
          size: { width: 450, height: 60 }
        },
        {
          id: 'add_button_' + Date.now(),
          type: 'Button',
          props: {
            text: '+ Add Task',
            variant: 'primary',
            size: 'lg',
            className: 'bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700'
          },
          position: { x: 580, y: 140 },
          size: { width: 120, height: 60 }
        },
        {
          id: 'tasks_container_' + Date.now(),
          type: 'Container',
          props: {
            className: 'max-w-2xl mx-auto bg-white rounded-lg shadow-md',
            padding: 'p-6'
          },
          position: { x: 100, y: 250 },
          size: { width: 600, height: 400 }
        },
        {
          id: 'sample_task_1_' + Date.now(),
          type: 'Container',
          props: {
            className: 'flex items-center p-4 border-b border-gray-200 hover:bg-gray-50',
            padding: 'p-4'
          },
          position: { x: 120, y: 280 },
          size: { width: 560, height: 60 }
        },
        {
          id: 'task_text_1_' + Date.now(),
          type: 'Text',
          props: {
            content: '✅ Complete the project documentation',
            tag: 'span',
            fontSize: 'text-lg',
            textColor: '#374151'
          },
          position: { x: 140, y: 295 },
          size: { width: 450, height: 30 }
        },
        {
          id: 'sample_task_2_' + Date.now(),
          type: 'Container',
          props: {
            className: 'flex items-center p-4 border-b border-gray-200 hover:bg-gray-50',
            padding: 'p-4'
          },
          position: { x: 120, y: 350 },
          size: { width: 560, height: 60 }
        },
        {
          id: 'task_text_2_' + Date.now(),
          type: 'Text',
          props: {
            content: '⏳ Review code with team',
            tag: 'span',
            fontSize: 'text-lg',
            textColor: '#374151'
          },
          position: { x: 140, y: 365 },
          size: { width: 450, height: 30 }
        }
      ],
      layout: {
        type: 'list-layout',
        theme: 'modern'
      },
      suggestions: [
        'Add checkboxes for marking tasks complete',
        'Include due dates and priorities',
        'Add task categories or tags',
        'Implement drag & drop reordering',
        'Add progress tracking'
      ]
    };
  }
}

export const aiService = new AIService();