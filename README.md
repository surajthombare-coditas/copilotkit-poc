# MetricStream Copilot App

A standalone AI Copilot application built with React, TypeScript, and CopilotKit. This application is designed to run in an iframe and can be embedded in parent applications (React 17, Backbone.js, etc.).

## Tech Stack

- **React** 18.2.0
- **TypeScript** 5.2.2
- **Vite** 5.0.8
- **CopilotKit** (@copilotkit/react-core, @copilotkit/react-ui) 1.10.6

## Installation

Install dependencies:

```bash
npm install
```

## Development

Run the development server:

```bash
npm run dev
```

The app will run on **http://localhost:3001**

### Development Server Configuration

The Vite server is configured with:
- Port: 3001 (strict port)
- Host: External access enabled
- HMR: WebSocket protocol for hot module replacement
- Headers: Configured to allow iframe embedding (`X-Frame-Options: ALLOWALL`)

## Building

Build for production:

```bash
npm run build
```

This will:
1. Type-check the TypeScript code
2. Build the application to the `dist` directory

## Preview Production Build

Preview the production build locally:

```bash
npm run preview
```

## Project Structure

```
metricstream-copilot-app/
├── src/
│   ├── components/     # React components
│   ├── services/       # Service layer
│   ├── utils/          # Utility functions
│   ├── App.tsx         # Main application component
│   ├── App.css         # Application styles
│   ├── index.tsx       # Application entry point
│   └── index.css       # Global styles
├── public/             # Static assets
├── dist/               # Production build output
├── vite.config.ts      # Vite configuration
└── package.json        # Project dependencies and scripts
```

## Integration

This copilot app is designed to be embedded in parent applications via an iframe. The application is configured with appropriate headers to allow cross-origin embedding.

### Iframe Embedding

The app can be embedded in parent applications using:

```html
<iframe 
  src="http://localhost:3001" 
  width="100%" 
  height="600px"
  frameborder="0">
</iframe>
```

### Cross-Origin Setup

For production deployments, ensure proper CORS and iframe embedding configurations. See `CROSS_ORIGIN_SETUP.md` for detailed setup instructions.

## Additional Documentation

- `CROSS_ORIGIN_SETUP.md` - Cross-origin and iframe embedding setup
- `ORIGIN_DETECTION.md` - Origin detection configuration
- `START_COPILOT.md` - Copilot startup instructions
- `SETUP_COMPLETE.md` - Setup completion checklist

## Notes

- This is a Vite-based application optimized for fast development and production builds
- The application uses TypeScript for type safety
- CopilotKit provides the AI copilot functionality
- The app is configured to run on port 3001 by default
