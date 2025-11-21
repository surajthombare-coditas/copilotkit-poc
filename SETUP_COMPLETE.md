# Copilot App Setup Complete

## Changes Made

### 1. Added FormAPIProxy
- **File**: `src/utils/FormAPIProxy.ts`
- Provides proxy interface to interact with window.F from iframe using postMessage API

### 2. Added Copilot Kit Tools
- **File**: `src/utils/copilotKitTools.ts`
- Pre-configured tools for form and field operations using window.F API

### 3. Updated CopilotKitProvider
- **File**: `src/components/Copilot/CopilotKitProvider.tsx`
- Now initializes FormAPIProxy and creates tools from it
- Passes tools to CopilotKit component

### 4. Updated CopilotKitActions
- **File**: `src/components/Copilot/CopilotKitActions.tsx`
- Simplified to use FormAPIProxy instead of old iframeCommunication
- Provides context about form API availability

### 5. Updated CopilotKitChatWindow
- **File**: `src/components/Copilot/CopilotKitChatWindow.tsx`
- Updated instructions to mention window.F API and field IDs

## Environment Variables

Create a `.env` file in the copilot app root with:

```env
VITE_COPILOT_RUNTIME_URL=
VITE_COPILOT_PUBLIC_API_KEY=your-public-key-here
```

**Note**: Runtime URL is left empty as requested. Add your public API key when ready.

**Important**: This app uses Vite, so environment variables must be prefixed with `VITE_` (not `REACT_APP_`).

## Running the App

The app is configured to run on port 3001:

```bash
cd C:\Suraj\MetricStream\metricstream-copilot-app
npm run dev
```

**Note**: This is a Vite app, so use `npm run dev` instead of `npm start`.

## Integration with ui-next

The parent app (ui-next) has been updated to:
1. Initialize postMessage handler in `_app.js`
2. Render CopilotIframe component in form pages
3. Iframe points to `http://localhost:3001`

## Available Tools

The copilot now has access to these tools via window.F API:

### Form Tools:
- submitForm
- cancelForm
- refreshForm
- hideAllFields
- showAllFields
- enableAllFields
- disableAllFields
- getFormStatus
- getFormTitle

### Field Tools:
- readField
- writeField
- clickField
- enableField
- disableField
- showField
- hideField
- makeFieldRequired
- makeFieldNotRequired
- setFieldError
- clearFieldError
- getFieldLabel
- setFieldLabel
- checkFieldEmpty

## Testing

1. Start the copilot app: `npm run dev` (runs on port 3001)
2. Start the ui-next app (runs on its configured port)
3. Navigate to a form page
4. The copilot iframe should appear at the bottom of the form
5. Click the copilot button to open the chat
6. Try commands like:
   - "Read the value of FIELD_NAME"
   - "Write 'test' to FIELD_NAME"
   - "Click BUTTON_ID"
   - "Submit the form"

## Troubleshooting

- If copilot doesn't load: Check browser console for errors
- If tools don't work: Verify postMessage handler is initialized in parent app
- If parent not responding: Check that `NEXT_PUBLIC_COPILOT_ORIGINS` includes `http://localhost:3001`

