import openai
import anthropic
import httpx
import json
import time
import logging
import asyncio
from typing import Dict, Any, List, Optional, AsyncGenerator, Union
from abc import ABC, abstractmethod
from datetime import datetime, timedelta
import hashlib

from app.core.config import settings
from app.schemas.ai import AIProvider, AIModelConfig, AIGenerationResponse, BatchGenerationRequest, BatchGenerationResponse

logger = logging.getLogger(__name__)


class BaseAIService(ABC):
    """Abstract base class for AI services"""
    
    def __init__(self, config: AIModelConfig):
        self.config = config
        
    @abstractmethod
    async def generate_completion(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> AIGenerationResponse:
        """Generate AI completion"""
        pass
    
    @abstractmethod
    async def generate_stream(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        """Generate streaming AI completion"""
        pass
    
    async def generate_batch(
        self,
        requests: List[Dict[str, Any]],
        max_concurrent: int = 3
    ) -> List[AIGenerationResponse]:
        """Generate multiple completions concurrently"""
        semaphore = asyncio.Semaphore(max_concurrent)
        
        async def process_single_request(request_data: Dict[str, Any]) -> AIGenerationResponse:
            async with semaphore:
                return await self.generate_completion(
                    request_data.get("prompt", ""),
                    request_data.get("system_prompt"),
                    request_data.get("context")
                )
        
        tasks = [process_single_request(req) for req in requests]
        return await asyncio.gather(*tasks)
    
    def get_cache_key(self, prompt: str, system_prompt: Optional[str] = None) -> str:
        """Generate cache key for response caching"""
        content = f"{prompt}_{system_prompt or ''}_{self.config.model_name}_{self.config.temperature}"
        return hashlib.md5(content.encode()).hexdigest()


class OpenAIService(BaseAIService):
    """OpenAI GPT service implementation"""
    
    def __init__(self, config: AIModelConfig):
        super().__init__(config)
        if not settings.OPENAI_API_KEY:
            raise ValueError("OpenAI API key not configured")
        
        self.client = openai.AsyncOpenAI(
            api_key=settings.OPENAI_API_KEY
        )
    
    async def generate_completion(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> AIGenerationResponse:
        """Generate completion using OpenAI GPT"""
        try:
            start_time = time.time()
            
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            
            messages.append({"role": "user", "content": prompt})
            
            response = await self.client.chat.completions.create(
                model=self.config.model_name,
                messages=messages,
                temperature=self.config.temperature,
                max_tokens=self.config.max_tokens,
                top_p=self.config.top_p,
                frequency_penalty=self.config.frequency_penalty,
                presence_penalty=self.config.presence_penalty
            )
            
            processing_time = time.time() - start_time
            
            # Extract response content
            content = response.choices[0].message.content
            tokens_used = response.usage.total_tokens
            
            # Try to parse as JSON if it looks like structured data
            try:
                if content.strip().startswith('{') or content.strip().startswith('['):
                    generated_content = json.loads(content)
                else:
                    generated_content = {"content": content, "type": "text"}
            except json.JSONDecodeError:
                generated_content = {"content": content, "type": "text"}
            
            return AIGenerationResponse(
                success=True,
                generated_content=generated_content,
                tokens_used=tokens_used,
                model_used=self.config.model_name,
                processing_time=processing_time,
                metadata={
                    "finish_reason": response.choices[0].finish_reason,
                    "model": response.model
                }
            )
            
        except Exception as e:
            logger.error(f"OpenAI generation error: {e}")
            return AIGenerationResponse(
                success=False,
                generated_content={"error": str(e)},
                tokens_used=0,
                model_used=self.config.model_name,
                processing_time=time.time() - start_time
            )
    
    async def generate_stream(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        """Generate streaming completion"""
        try:
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            
            messages.append({"role": "user", "content": prompt})
            
            stream = await self.client.chat.completions.create(
                model=self.config.model_name,
                messages=messages,
                temperature=self.config.temperature,
                max_tokens=self.config.max_tokens,
                stream=True
            )
            
            async for chunk in stream:
                if chunk.choices[0].delta.content:
                    yield chunk.choices[0].delta.content
                    
        except Exception as e:
            logger.error(f"OpenAI streaming error: {e}")
            yield f"Error: {str(e)}"


class LocalLLMService(BaseAIService):
    """Local LLM service implementation for self-hosted models"""
    
    def __init__(self, config: AIModelConfig):
        super().__init__(config)
        self.base_url = getattr(settings, 'LOCAL_LLM_BASE_URL', 'http://localhost:8000')
        self.api_key = getattr(settings, 'LOCAL_LLM_API_KEY', None)
        
    async def generate_completion(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> AIGenerationResponse:
        """Generate completion using local LLM"""
        try:
            start_time = time.time()
            
            headers = {"Content-Type": "application/json"}
            if self.api_key:
                headers["Authorization"] = f"Bearer {self.api_key}"
            
            # Prepare messages in OpenAI-compatible format
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})
            
            # Request payload for local LLM
            payload = {
                "model": self.config.model_name,
                "messages": messages,
                "temperature": self.config.temperature,
                "max_tokens": self.config.max_tokens,
                "top_p": self.config.top_p,
                "stream": False
            }
            
            async with httpx.AsyncClient(timeout=60.0) as client:
                response = await client.post(
                    f"{self.base_url}/v1/chat/completions",
                    json=payload,
                    headers=headers
                )
                response.raise_for_status()
                
            processing_time = time.time() - start_time
            result = response.json()
            
            # Extract response content
            content = result["choices"][0]["message"]["content"]
            tokens_used = result.get("usage", {}).get("total_tokens", 0)
            
            # Try to parse as JSON if it looks like structured data
            try:
                if content.strip().startswith('{') or content.strip().startswith('['):
                    generated_content = json.loads(content)
                else:
                    generated_content = {"content": content, "type": "text"}
            except json.JSONDecodeError:
                generated_content = {"content": content, "type": "text"}
            
            return AIGenerationResponse(
                success=True,
                generated_content=generated_content,
                tokens_used=tokens_used,
                model_used=self.config.model_name,
                processing_time=processing_time,
                metadata={
                    "finish_reason": result["choices"][0].get("finish_reason", "stop"),
                    "model": result.get("model", self.config.model_name),
                    "provider": "local"
                }
            )
            
        except Exception as e:
            logger.error(f"Local LLM generation error: {e}")
            return AIGenerationResponse(
                success=False,
                generated_content={"error": str(e)},
                tokens_used=0,
                model_used=self.config.model_name,
                processing_time=time.time() - start_time
            )
    
    async def generate_stream(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        """Generate streaming completion using local LLM"""
        try:
            headers = {"Content-Type": "application/json"}
            if self.api_key:
                headers["Authorization"] = f"Bearer {self.api_key}"
            
            messages = []
            if system_prompt:
                messages.append({"role": "system", "content": system_prompt})
            messages.append({"role": "user", "content": prompt})
            
            payload = {
                "model": self.config.model_name,
                "messages": messages,
                "temperature": self.config.temperature,
                "max_tokens": self.config.max_tokens,
                "stream": True
            }
            
            async with httpx.AsyncClient(timeout=60.0) as client:
                async with client.stream(
                    "POST",
                    f"{self.base_url}/v1/chat/completions",
                    json=payload,
                    headers=headers
                ) as response:
                    response.raise_for_status()
                    
                    async for line in response.aiter_lines():
                        if line.startswith("data: "):
                            data = line[6:]
                            if data == "[DONE]":
                                break
                            try:
                                chunk = json.loads(data)
                                if "choices" in chunk and len(chunk["choices"]) > 0:
                                    delta = chunk["choices"][0].get("delta", {})
                                    if "content" in delta:
                                        yield delta["content"]
                            except json.JSONDecodeError:
                                continue
                    
        except Exception as e:
            logger.error(f"Local LLM streaming error: {e}")
            yield f"Error: {str(e)}"


class AnthropicService(BaseAIService):
    """Anthropic Claude service implementation"""
    
    def __init__(self, config: AIModelConfig):
        super().__init__(config)
        if not settings.ANTHROPIC_API_KEY:
            raise ValueError("Anthropic API key not configured")
        
        self.client = anthropic.AsyncAnthropic(
            api_key=settings.ANTHROPIC_API_KEY
        )
    
    async def generate_completion(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> AIGenerationResponse:
        """Generate completion using Anthropic Claude"""
        try:
            start_time = time.time()
            
            # Claude uses a different message format
            full_prompt = prompt
            if system_prompt:
                full_prompt = f"{system_prompt}\n\nHuman: {prompt}\n\nAssistant:"
            else:
                full_prompt = f"Human: {prompt}\n\nAssistant:"
            
            response = await self.client.messages.create(
                model=self.config.model_name,
                max_tokens=self.config.max_tokens,
                temperature=self.config.temperature,
                messages=[{"role": "user", "content": full_prompt}]
            )
            
            processing_time = time.time() - start_time
            
            # Extract response content
            content = response.content[0].text
            tokens_used = response.usage.input_tokens + response.usage.output_tokens
            
            # Try to parse as JSON if it looks like structured data
            try:
                if content.strip().startswith('{') or content.strip().startswith('['):
                    generated_content = json.loads(content)
                else:
                    generated_content = {"content": content, "type": "text"}
            except json.JSONDecodeError:
                generated_content = {"content": content, "type": "text"}
            
            return AIGenerationResponse(
                success=True,
                generated_content=generated_content,
                tokens_used=tokens_used,
                model_used=self.config.model_name,
                processing_time=processing_time,
                metadata={
                    "model": response.model,
                    "stop_reason": response.stop_reason
                }
            )
            
        except Exception as e:
            logger.error(f"Anthropic generation error: {e}")
            return AIGenerationResponse(
                success=False,
                generated_content={"error": str(e)},
                tokens_used=0,
                model_used=self.config.model_name,
                processing_time=time.time() - start_time
            )
    
    async def generate_stream(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        """Generate streaming completion using Anthropic Claude"""
        try:
            # Prepare the messages for streaming
            messages = []
            if system_prompt:
                messages.append({"role": "user", "content": f"{system_prompt}\n\n{prompt}"})
            else:
                messages.append({"role": "user", "content": prompt})
            
            # Use Anthropic's streaming API
            async with self.client.messages.stream(
                model=self.config.model_name,
                max_tokens=self.config.max_tokens,
                temperature=self.config.temperature,
                messages=messages
            ) as stream:
                async for text in stream.text_stream:
                    yield text
                    
        except Exception as e:
            logger.error(f"Anthropic streaming error: {e}")
            yield f"Error: {str(e)}"


class AIServiceFactory:
    """Factory for creating AI service instances"""
    
    # Response cache to avoid duplicate requests
    _response_cache: Dict[str, Dict[str, Any]] = {}
    _cache_timestamps: Dict[str, datetime] = {}
    _cache_ttl = timedelta(hours=1)  # Cache responses for 1 hour
    
    @staticmethod
    def create_service(provider: AIProvider, config: AIModelConfig) -> BaseAIService:
        """Create an AI service instance based on provider"""
        if provider == AIProvider.OPENAI:
            return OpenAIService(config)
        elif provider == AIProvider.ANTHROPIC:
            return AnthropicService(config)
        elif provider == AIProvider.LOCAL:
            return LocalLLMService(config)
        else:
            raise ValueError(f"Unsupported AI provider: {provider}")
    
    @staticmethod
    def get_default_config(provider: AIProvider, model_name: str) -> AIModelConfig:
        """Get default configuration for a provider/model combination"""
        # Different defaults based on provider
        if provider == AIProvider.ANTHROPIC:
            return AIModelConfig(
                provider=provider,
                model_name=model_name,
                temperature=0.7,
                max_tokens=4000,  # Claude can handle more tokens
                top_p=1.0,
                frequency_penalty=0.0,
                presence_penalty=0.0
            )
        elif provider == AIProvider.LOCAL:
            return AIModelConfig(
                provider=provider,
                model_name=model_name,
                temperature=0.8,  # Local models often benefit from higher temperature
                max_tokens=2000,
                top_p=0.9,
                frequency_penalty=0.1,
                presence_penalty=0.1
            )
        else:  # OpenAI default
            return AIModelConfig(
                provider=provider,
                model_name=model_name,
                temperature=0.7,
                max_tokens=2000,
                top_p=1.0,
                frequency_penalty=0.0,
                presence_penalty=0.0
            )
    
    @classmethod
    def get_cached_response(cls, cache_key: str) -> Optional[Dict[str, Any]]:
        """Get cached response if available and not expired"""
        if cache_key in cls._response_cache:
            timestamp = cls._cache_timestamps.get(cache_key)
            if timestamp and datetime.now() - timestamp < cls._cache_ttl:
                return cls._response_cache[cache_key]
            else:
                # Remove expired cache entry
                cls._response_cache.pop(cache_key, None)
                cls._cache_timestamps.pop(cache_key, None)
        return None
    
    @classmethod
    def cache_response(cls, cache_key: str, response: Dict[str, Any]):
        """Cache a response"""
        cls._response_cache[cache_key] = response
        cls._cache_timestamps[cache_key] = datetime.now()
        
        # Clean up old cache entries (keep only last 100)
        if len(cls._response_cache) > 100:
            oldest_keys = sorted(
                cls._cache_timestamps.keys(),
                key=lambda k: cls._cache_timestamps[k]
            )[:50]  # Remove oldest 50 entries
            
            for key in oldest_keys:
                cls._response_cache.pop(key, None)
                cls._cache_timestamps.pop(key, None)
    
    @staticmethod
    async def generate_batch(
        provider: AIProvider,
        config: AIModelConfig,
        requests: List[Dict[str, Any]],
        max_concurrent: int = 3
    ) -> BatchGenerationResponse:
        """Generate multiple AI responses concurrently"""
        start_time = time.time()
        service = AIServiceFactory.create_service(provider, config)
        
        results = await service.generate_batch(requests, max_concurrent)
        
        # Calculate batch statistics
        total_tokens = sum(r.tokens_used for r in results)
        success_count = sum(1 for r in results if r.success)
        error_count = len(results) - success_count
        errors = [r.generated_content.get("error", "Unknown error") for r in results if not r.success]
        
        return BatchGenerationResponse(
            results=results,
            total_tokens_used=total_tokens,
            total_processing_time=time.time() - start_time,
            success_count=success_count,
            error_count=error_count,
            errors=errors
        )


class ConversationMemoryManager:
    """Manages conversation memory and context for AI services"""
    
    def __init__(self, max_history: int = 10):
        self.max_history = max_history
        self.conversations: Dict[str, List[Dict[str, str]]] = {}
    
    def add_message(self, conversation_id: str, role: str, content: str):
        """Add a message to conversation history"""
        if conversation_id not in self.conversations:
            self.conversations[conversation_id] = []
        
        self.conversations[conversation_id].append({
            "role": role,
            "content": content,
            "timestamp": datetime.now().isoformat()
        })
        
        # Keep only the last max_history messages
        if len(self.conversations[conversation_id]) > self.max_history:
            self.conversations[conversation_id] = self.conversations[conversation_id][-self.max_history:]
    
    def get_context(self, conversation_id: str, include_system: bool = True) -> List[Dict[str, str]]:
        """Get conversation context for AI generation"""
        if conversation_id not in self.conversations:
            return []
        
        messages = self.conversations[conversation_id]
        if not include_system:
            messages = [m for m in messages if m["role"] != "system"]
        
        return messages
    
    def clear_conversation(self, conversation_id: str):
        """Clear conversation history"""
        self.conversations.pop(conversation_id, None)
    
    def get_conversation_summary(self, conversation_id: str) -> str:
        """Get a summary of the conversation"""
        messages = self.get_context(conversation_id, include_system=False)
        if not messages:
            return "No conversation history"
        
        summary_parts = []
        for msg in messages[-5:]:  # Last 5 messages
            role = msg["role"].title()
            content = msg["content"][:100] + "..." if len(msg["content"]) > 100 else msg["content"]
            summary_parts.append(f"{role}: {content}")
        
        return "\n".join(summary_parts)


class DocumentProcessor:
    """Processes documents for AI analysis and app generation"""
    
    @staticmethod
    async def extract_text_from_file(file_path: str, file_type: str) -> str:
        """Extract text content from various file types"""
        try:
            if file_type.lower() in ['txt', 'md']:
                with open(file_path, 'r', encoding='utf-8') as f:
                    return f.read()
            elif file_type.lower() == 'json':
                with open(file_path, 'r', encoding='utf-8') as f:
                    data = json.load(f)
                    return json.dumps(data, indent=2)
            else:
                # For other file types, return a placeholder
                # In a real implementation, you'd use libraries like PyPDF2, python-docx, etc.
                return f"[{file_type.upper()} file content - processing not implemented for this file type]"
        except Exception as e:
            logger.error(f"Error extracting text from {file_path}: {e}")
            return f"Error reading file: {str(e)}"
    
    @staticmethod
    async def analyze_document_for_requirements(
        content: str,
        ai_service: BaseAIService,
        document_type: str = "general"
    ) -> Dict[str, Any]:
        """Analyze document content to extract app requirements"""
        try:
            analysis_prompt = f"""
Analyze the following document and extract application requirements:

Document Type: {document_type}
Document Content:
{content[:3000]}{'...' if len(content) > 3000 else ''}

Please provide a detailed analysis in the following JSON format:
{{
    "app_requirements": {{
        "title": "Suggested application name",
        "description": "Brief description of the application purpose",
        "app_type": "web_app|mobile_app|dashboard|api",
        "target_users": "Primary user groups",
        "main_goals": ["Primary objectives of the application"]
    }},
    "functional_requirements": [
        {{
            "category": "user_management|data_processing|reporting|etc.",
            "requirement": "Specific functional requirement",
            "priority": "high|medium|low",
            "complexity": "simple|medium|complex"
        }}
    ],
    "suggested_features": [
        {{
            "name": "Feature name",
            "description": "Feature description",
            "component_type": "Suggested UI component type",
            "priority": "high|medium|low"
        }}
    ],
    "technical_considerations": ["Important technical aspects to consider"]
}}"""
            
            system_prompt = "You are a business analyst specializing in requirement extraction and application design."
            
            response = await ai_service.generate_completion(analysis_prompt, system_prompt)
            
            if response.success:
                return {
                    "success": True,
                    "analysis": response.generated_content,
                    "tokens_used": response.tokens_used,
                    "processing_time": response.processing_time
                }
            else:
                return {
                    "success": False,
                    "error": "Failed to analyze document",
                    "analysis": {},
                    "tokens_used": 0,
                    "processing_time": 0
                }
                
        except Exception as e:
            logger.error(f"Error analyzing document: {e}")
            return {
                "success": False,
                "error": str(e),
                "analysis": {},
                "tokens_used": 0,
                "processing_time": 0
            }


class AIServiceWithContext(BaseAIService):
    """Enhanced AI service with conversation memory and context management"""
    
    def __init__(self, base_service: BaseAIService, memory_manager: ConversationMemoryManager):
        self.base_service = base_service
        self.memory_manager = memory_manager
        self.config = base_service.config
    
    async def generate_completion_with_context(
        self,
        prompt: str,
        conversation_id: str,
        system_prompt: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None,
        use_cache: bool = True
    ) -> AIGenerationResponse:
        """Generate completion with conversation context"""
        try:
            # Check cache first if enabled
            if use_cache:
                cache_key = self.base_service.get_cache_key(prompt, system_prompt)
                cached_response = AIServiceFactory.get_cached_response(cache_key)
                if cached_response:
                    logger.info(f"Using cached response for prompt: {prompt[:50]}...")
                    return AIGenerationResponse(**cached_response)
            
            # Get conversation history
            conversation_history = self.memory_manager.get_context(conversation_id)
            
            # Build enhanced prompt with context
            enhanced_prompt = prompt
            if conversation_history:
                context_summary = self.memory_manager.get_conversation_summary(conversation_id)
                enhanced_prompt = f"""Previous conversation context:
{context_summary}

Current request: {prompt}"""
            
            # Generate response
            response = await self.base_service.generate_completion(
                enhanced_prompt, system_prompt, context
            )
            
            # Add to memory
            self.memory_manager.add_message(conversation_id, "user", prompt)
            if response.success:
                content = response.generated_content.get("content", "")
                self.memory_manager.add_message(conversation_id, "assistant", content)
                
                # Cache successful response
                if use_cache:
                    cache_key = self.base_service.get_cache_key(prompt, system_prompt)
                    AIServiceFactory.cache_response(cache_key, response.dict())
            
            return response
            
        except Exception as e:
            logger.error(f"Error in contextual generation: {e}")
            return AIGenerationResponse(
                success=False,
                generated_content={"error": str(e)},
                tokens_used=0,
                model_used=self.config.model_name,
                processing_time=0
            )
    
    async def generate_completion(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None,
        context: Optional[Dict[str, Any]] = None
    ) -> AIGenerationResponse:
        """Standard completion without context"""
        return await self.base_service.generate_completion(prompt, system_prompt, context)
    
    async def generate_stream(
        self, 
        prompt: str, 
        system_prompt: Optional[str] = None
    ) -> AsyncGenerator[str, None]:
        """Standard streaming without context"""
        async for chunk in self.base_service.generate_stream(prompt, system_prompt):
            yield chunk