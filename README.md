# AppForge - AI-Powered App Builder

An intelligent application builder that allows both technical and non-technical users to design, configure, and deploy applications using AI assistance and drag-and-drop interfaces.

## Architecture Overview

- **Frontend**: React with Webpack Module Federation
- **Backend**: FastAPI with Python
- **Database**: mysaql
- **Authentication**: JWT with multi-tenant support
- **AI Integration**: Multiple LLM providers
- **Workflows**: n8n-based automation
- **Deployment**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Node.js 18+
- Python 3.9+
- Docker & Docker Compose
- MongoDB

### Development Setup

1. **Clone and install dependencies:**
   ```bash
   npm install
   cd frontend && npm install
   cd ../backend && pip install -r requirements.txt
   ```

2. **Start development servers:**
   ```bash
   npm run dev
   ```

3. **Or use Docker:**
   ```bash
   npm run docker:up
   ```

### Access Points

- Frontend: http://localhost:3000
- Backend API: http://localhost:8000
- API Docs: http://localhost:8000/docs
- n8n Workflows: http://localhost:5678

## Features

- 🚀 AI-powered app generation
- 🎨 Drag-and-drop interface builder  
- 🔐 Multi-tenant JWT authentication
- 📄 Document ingestion for app creation
- 🔄 Workflow automation with n8n
- 📱 Responsive, mobile-friendly UI
- 🚢 Export apps without vendor lock-in
- 🐳 Containerized deployment

## Documentation

- [API Documentation](docs/api.md)
- [Frontend Architecture](docs/frontend.md)
- [Backend Architecture](docs/backend.md)
- [Deployment Guide](docs/deployment.md)

## License

MIT License - see LICENSE file for details.