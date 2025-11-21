# Starting the Copilot App

## Quick Start

```bash
cd d:\Suraj\Dev\metricstream-copilot-app
npm install
npm start
```

The app will run on **http://localhost:3001**

## Troubleshooting

### If npm start fails:

1. **Check if dependencies are installed:**
   ```bash
   npm install
   ```

2. **Check for missing files:**
   - `src/App.tsx` should exist
   - `src/components/Copilot/CopilotKitProvider.tsx` should exist
   - `src/services/iframeCommunication.ts` should exist

3. **Check for errors in console:**
   - Look for import errors
   - Check if all dependencies are installed

4. **Verify port 3001 is available:**
   - Close any other apps using port 3001
   - Or change PORT in `.env` file

## Manual Start

Open a new terminal/command prompt and run:

```bash
cd d:\Suraj\Dev\metricstream-copilot-app
npm start
```










