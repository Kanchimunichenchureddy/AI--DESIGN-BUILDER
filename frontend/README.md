# AppForge Frontend

React 18 frontend with TypeScript, Tailwind CSS, and Webpack Module Federation.

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation & Running

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Start Development Server:**
   ```bash
   npm start
   ```
   The app will be available at `http://localhost:3000`

3. **Build for Production:**
   ```bash
   npm run build
   ```

### Alternative Quick Setup
Run the batch script for Windows:
```bash
./install-and-setup.bat
```

## Features

- ✅ **Modern React 18** with TypeScript
- ✅ **Tailwind CSS** for styling
- ✅ **Webpack Module Federation** for micro-frontends
- ✅ **React Router v6** for navigation
- ✅ **Zustand** for state management
- ✅ **React Query** for API state management
- ✅ **React Hot Toast** for notifications
- ✅ **Multi-tenant Authentication** with JWT
- ✅ **Responsive Design** with mobile-first approach
- ✅ **Error Boundary** for graceful error handling

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── layouts/        # Layout components
│   ├── navigation/     # Navigation components
│   └── ui/            # Basic UI components
├── pages/              # Application pages
│   ├── auth/          # Authentication pages
│   └── dashboard/     # Main application pages
├── services/           # API services
├── store/             # State management
├── routes/            # Routing configuration
├── providers/         # React context providers
└── styles/            # Global styles
```

## Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm run build:dev` - Build for development
- `npm run lint` - Run ESLint
- `npm run lint:fix` - Fix ESLint errors
- `npm run type-check` - Run TypeScript type checking
- `npm test` - Run tests

## Backend Integration

The frontend is configured to proxy API requests to the FastAPI backend running on `http://localhost:8000`.

Make sure the backend is running before starting the frontend.

## Troubleshooting

### Common Issues

1. **Dependency Errors:**
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

2. **Port Already in Use:**
   The dev server will automatically find an available port if 3000 is taken.

3. **TypeScript Errors:**
   ```bash
   npm run type-check
   ```

4. **Build Errors:**
   Check the console output for specific error messages and fix accordingly.

### Error Boundary

The app includes an error boundary that will catch JavaScript errors and display a user-friendly error page with the option to reload.

## Development Notes

- The app uses path aliases (`@/`) for cleaner imports
- All components are written in TypeScript
- Tailwind CSS is configured with custom colors and animations
- State management is handled by Zustand stores
- API calls are made through a centralized `apiClient` with automatic token refresh", "original_text": "", "replace_all": false}]