from typing import Dict, Any, List
from app.schemas.ai import AIPromptTemplate, AIModelConfig, AIProvider


class PromptTemplateManager:
    """Manager for AI prompt templates"""
    
    def __init__(self):
        self.templates = self._load_templates()
    
    def _load_templates(self) -> Dict[str, AIPromptTemplate]:
        """Load predefined prompt templates"""
        
        templates = {}
        
        # App Generation Template
        templates["app_generation"] = AIPromptTemplate(
            name="app_generation",
            category="application",
            template="""You are an expert full-stack developer and UX designer. Generate a complete application specification based on the following user request.

User Request: {prompt}

App Type: {app_type}
Target Audience: {target_audience}
Requested Features: {features}

Please provide a comprehensive response in the following JSON format:

{{
    "app_name": "Generated application name",
    "description": "Detailed description of the application",
    "app_type": "{app_type}",
    "components": [
        {{
            "name": "Component name",
            "type": "component_type (navbar, hero_section, form, card, etc.)",
            "description": "What this component does",
            "position": {{"x": 0, "y": 0}},
            "size": {{"width": 800, "height": 400}},
            "props": {{
                "title": "Component title",
                "content": "Component content",
                // other component-specific properties
            }},
            "styles": {{
                "backgroundColor": "#ffffff",
                "color": "#333333",
                "padding": "20px",
                // other CSS properties
            }},
            "children": [] // nested components if any
        }}
    ],
    "theme": {{
        "primaryColor": "#3B82F6",
        "secondaryColor": "#1F2937",
        "fontFamily": "Inter, sans-serif",
        "spacing": "16px",
        "borderRadius": "8px"
    }},
    "pages": [
        {{
            "name": "Home",
            "route": "/",
            "components": ["component_ids"]
        }}
    ],
    "features": [
        "List of implemented features"
    ],
    "suggestions": [
        "Suggestions for improvements or additional features"
    ]
}}

Focus on creating a user-friendly, modern design with proper component hierarchy and responsive layout.""",
            variables=["prompt", "app_type", "target_audience", "features"],
            model_config=AIModelConfig(
                provider=AIProvider.OPENAI,
                model_name="gpt-4",
                temperature=0.7,
                max_tokens=3000
            )
        )
        
        # Component Generation Template
        templates["component_generation"] = AIPromptTemplate(
            name="component_generation",
            category="component",
            template="""You are a skilled frontend developer. Generate a detailed component specification based on the description provided.

Component Description: {description}
Component Type Preference: {component_type}
Parent Application Context: {app_context}
Styling Context: {styling_context}

Generate a response in the following JSON format:

{{
    "name": "Component name",
    "type": "Specific component type (button, input, card, navbar, etc.)",
    "description": "Detailed description of the component's purpose",
    "props": {{
        "title": "Component title or label",
        "placeholder": "Input placeholder if applicable",
        "variant": "Component variant (primary, secondary, outline, etc.)",
        "size": "Component size (small, medium, large)",
        "disabled": false,
        "required": false,
        // Add other relevant properties based on component type
    }},
    "styles": {{
        "display": "flex",
        "alignItems": "center",
        "padding": "12px 24px",
        "backgroundColor": "#3B82F6",
        "color": "#ffffff",
        "borderRadius": "8px",
        "border": "none",
        "cursor": "pointer",
        "fontSize": "16px",
        "fontWeight": "500",
        "transition": "all 0.2s ease",
        // Add responsive styles and hover states
        "@media (max-width: 768px)": {{
            "fontSize": "14px",
            "padding": "10px 20px"
        }}
    }},
    "events": {{
        "onClick": "handleClick",
        "onFocus": "handleFocus",
        "onBlur": "handleBlur"
        // Add relevant event handlers
    }},
    "accessibility": {{
        "ariaLabel": "Descriptive label for screen readers",
        "ariaRole": "button",
        "tabIndex": 0
    }},
    "responsive_config": {{
        "mobile": {{"width": "100%", "margin": "8px 0"}},
        "tablet": {{"width": "auto", "margin": "12px 0"}},
        "desktop": {{"width": "auto", "margin": "16px 0"}}
    }},
    "validation": {{
        // Add validation rules if applicable
        "required": false,
        "minLength": 0,
        "pattern": ""
    }}
}}

Ensure the component is accessible, responsive, and follows modern design patterns.""",
            variables=["description", "component_type", "app_context", "styling_context"],
            model_config=AIModelConfig(
                provider=AIProvider.OPENAI,
                model_name="gpt-4",
                temperature=0.6,
                max_tokens=2000
            )
        )
        
        # Code Review Template
        templates["code_review"] = AIPromptTemplate(
            name="code_review",
            category="analysis",
            template="""You are a senior software engineer conducting a code review. Analyze the following code and provide detailed feedback.

Code to Review:
```
{code_content}
```

Analysis Type: {analysis_type}
Context: {context}

Provide your analysis in the following JSON format:

{{
    "overall_quality": {{
        "score": 8.5,
        "grade": "B+",
        "summary": "Overall assessment of code quality"
    }},
    "strengths": [
        "List of things done well in the code"
    ],
    "issues": [
        {{
            "severity": "high|medium|low",
            "type": "security|performance|maintainability|style",
            "description": "Description of the issue",
            "line_numbers": [10, 15],
            "suggestion": "How to fix this issue"
        }}
    ],
    "suggestions": [
        "General improvement suggestions"
    ],
    "security_concerns": [
        "Specific security issues if any"
    ],
    "performance_optimizations": [
        "Performance improvement suggestions"
    ],
    "best_practices": [
        "Best practice recommendations"
    ]
}}""",
            variables=["code_content", "analysis_type", "context"],
            model_config=AIModelConfig(
                provider=AIProvider.OPENAI,
                model_name="gpt-4",
                temperature=0.3,
                max_tokens=2500
            )
        )
        
        # Document Analysis Template
        templates["document_analysis"] = AIPromptTemplate(
            name="document_analysis",
            category="document",
            template="""You are a business analyst specializing in requirement extraction. Analyze the following document and extract application requirements.

Document Content:
{document_content}

Document Type: {document_type}
Processing Instructions: {processing_instructions}

Extract information in the following JSON format:

{{
    "app_requirements": {{
        "title": "Suggested application name",
        "description": "Brief description of the application purpose",
        "app_type": "web_app|mobile_app|dashboard|api",
        "target_users": "Primary user groups",
        "main_goals": [
            "Primary objectives of the application"
        ]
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
    "data_requirements": [
        {{
            "entity": "Data entity name",
            "fields": ["field1", "field2"],
            "relationships": "Relationships to other entities"
        }}
    ],
    "ui_suggestions": [
        {{
            "page": "Page name",
            "components": ["List of suggested components"],
            "layout": "Suggested layout approach"
        }}
    ],
    "technical_considerations": [
        "Important technical aspects to consider"
    ]
}}""",
            variables=["document_content", "document_type", "processing_instructions"],
            model_config=AIModelConfig(
                provider=AIProvider.OPENAI,
                model_name="gpt-4",
                temperature=0.5,
                max_tokens=3000
            )
        )
        
        return templates
    
    def get_template(self, template_name: str) -> AIPromptTemplate:
        """Get a specific template by name"""
        return self.templates.get(template_name)
    
    def get_templates_by_category(self, category: str) -> List[AIPromptTemplate]:
        """Get all templates in a specific category"""
        return [
            template for template in self.templates.values()
            if template.category == category
        ]
    
    def render_template(self, template_name: str, variables: Dict[str, Any]) -> str:
        """Render a template with provided variables"""
        template = self.get_template(template_name)
        if not template:
            raise ValueError(f"Template '{template_name}' not found")
        
        # Replace variables in template
        rendered = template.template
        for var_name, var_value in variables.items():
            placeholder = "{" + var_name + "}"
            rendered = rendered.replace(placeholder, str(var_value))
        
        return rendered
    
    def validate_template_variables(self, template_name: str, variables: Dict[str, Any]) -> bool:
        """Validate that all required variables are provided"""
        template = self.get_template(template_name)
        if not template:
            return False
        
        required_vars = set(template.variables)
        provided_vars = set(variables.keys())
        
        return required_vars.issubset(provided_vars)


# Global instance
prompt_manager = PromptTemplateManager()