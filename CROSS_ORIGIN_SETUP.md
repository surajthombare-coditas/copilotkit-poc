# Cross-Origin Setup Guide

This guide explains how to configure the Copilot app and the parent ui-next app to work when they are hosted on different platforms/domains.

## Overview

The system uses `postMessage` API for cross-origin communication between the parent app (ui-next) and the Copilot app (iframe). Both apps need to be configured correctly for this to work.

## Configuration Steps

### 1. Parent App (ui-next) Configuration

The parent app needs to allow the Copilot app's origin in its allowed origins list.

#### Option A: Environment Variable (Recommended)

Add the Copilot app's origin(s) to your `.env` or `.env.local` file:

```bash
NEXT_PUBLIC_COPILOT_ORIGINS=https://copilot.example.com,https://copilot-staging.example.com
```

**Format:**
- Comma-separated list of origins
- Supports wildcard subdomains: `*.example.com` (allows all subdomains)
- Include protocol (`http://` or `https://`)
- Include port if not standard (e.g., `http://localhost:3001`)

**Examples:**
```bash
# Single origin
NEXT_PUBLIC_COPILOT_ORIGINS=https://copilot.example.com

# Multiple origins
NEXT_PUBLIC_COPILOT_ORIGINS=https://copilot.example.com,https://copilot-staging.example.com,http://localhost:3001

# Wildcard subdomain (allows any subdomain)
NEXT_PUBLIC_COPILOT_ORIGINS=*.example.com
```

#### Option B: Runtime Configuration

You can also set allowed origins at runtime in your `_app.js`:

```javascript
import { setAllowedOrigins } from '../utils/formAPI/postMessageHandler';

// In your component or useEffect
setAllowedOrigins([
  'https://copilot.example.com',
  'https://copilot-staging.example.com'
]);
```

### 2. Copilot App Configuration

The Copilot app automatically detects the parent origin. For cross-origin scenarios, you can optionally set the parent origin explicitly.

#### Option A: Environment Variable (Optional)

If you know the parent app's origin, you can set it in `.env`:

```bash
VITE_PARENT_ORIGIN=https://parent-app.example.com
```

**Note:** This is optional. If not set, the Copilot app will use `'*'` for cross-origin communication, which works as long as the parent app has the Copilot origin in its allowed list.

**Important**: This app uses Vite, so environment variables must be prefixed with `VITE_` (not `REACT_APP_`).

#### Option B: Automatic Detection (Default)

The Copilot app automatically:
- Detects same-origin scenarios and uses direct access
- Falls back to `postMessage` with `'*'` for cross-origin
- Works as long as the parent app allows the Copilot origin

### 3. Security Considerations

1. **Parent App (ui-next):**
   - Always explicitly list allowed origins in production
   - Don't use `'*'` in production (only for development)
   - Use HTTPS in production
   - Validate origins properly

2. **Copilot App:**
   - Uses `'*'` for postMessage target (acceptable for iframe → parent)
   - Parent app validates the origin, so this is secure
   - In production, consider setting `VITE_PARENT_ORIGIN` for explicit origin

## Example Scenarios

### Scenario 1: Different Domains (Production)

**Parent App:** `https://app.example.com`  
**Copilot App:** `https://copilot.example.com`

**Parent App `.env`:**
```bash
NEXT_PUBLIC_COPILOT_ORIGINS=https://copilot.example.com
```

**Copilot App `.env` (optional):**
```bash
VITE_PARENT_ORIGIN=https://app.example.com
```

### Scenario 2: Local Development

**Parent App:** `http://localhost:3000`  
**Copilot App:** `http://localhost:3001`

**Parent App `.env`:**
```bash
NEXT_PUBLIC_COPILOT_ORIGINS=http://localhost:3001
```

**Note:** In development, localhost origins are automatically allowed for convenience.

### Scenario 3: Wildcard Subdomain

**Parent App:** `https://app.example.com`  
**Copilot App:** `https://copilot.example.com` or `https://copilot-staging.example.com`

**Parent App `.env`:**
```bash
NEXT_PUBLIC_COPILOT_ORIGINS=*.example.com
```

This allows all subdomains of `example.com`.

## Troubleshooting

### Issue: "Rate limit exceeded" or messages not working

**Solution:** Check that:
1. The Copilot app's origin is in the parent app's `NEXT_PUBLIC_COPILOT_ORIGINS`
2. Origins match exactly (including protocol and port)
3. No typos in the origin URLs

### Issue: "Invalid message structure" warnings

**Solution:** These are usually from other iframes. The handler now filters these out automatically. If you see many warnings, check for other iframes on the page.

### Issue: Actions not executing

**Solution:** 
1. Check browser console for errors
2. Verify the parent app's postMessage handler is initialized
3. Check that origins are correctly configured
4. Verify the Copilot app can access `window.parent`

## Testing Cross-Origin Setup

1. **Check Parent App Logs:**
   - Look for `[FormAPI] Allowed origins:` in console
   - Verify your Copilot origin is in the list

2. **Check Copilot App Logs:**
   - Look for `[CopilotKitProvider] Detected parent origin:` or `Cross-origin detected`
   - Verify `[CopilotKitProvider] Parent window is ready`

3. **Test Communication:**
   - Try asking the Copilot to analyze the page
   - Check console for `[Action] analyzePage called` and `[Action] analyzePage result:`

## Summary

✅ **Parent App:** Set `NEXT_PUBLIC_COPILOT_ORIGINS` with the Copilot app's origin(s)  
✅ **Copilot App:** Works automatically, or set `VITE_PARENT_ORIGIN` optionally  
✅ **Security:** Parent app validates origins, Copilot app uses `postMessage`  
✅ **Development:** Localhost origins are automatically allowed

The system is designed to work seamlessly across different platforms as long as the origins are properly configured!

## Special Scenario: Remote Parent App + Local Copilot App

If you're deploying the parent app (ui-next) on a remote instance and running the Copilot app locally:

### Setup:

**1. Parent App (Remote Instance) Configuration:**

In your `.env` or environment variables on the remote instance:

```bash
# Allow localhost copilot (for development/testing)
NEXT_PUBLIC_ALLOW_LOCALHOST_COPILOT=true

# Set the copilot URL (your local machine's IP or use a tunnel)
NEXT_PUBLIC_COPILOT_URL=http://YOUR_LOCAL_IP:3001
# OR use a tunnel service like ngrok:
# NEXT_PUBLIC_COPILOT_URL=https://your-ngrok-url.ngrok.io
```

**2. Find Your Local IP Address:**

- **Windows:** Run `ipconfig` and look for IPv4 Address
- **Mac/Linux:** Run `ifconfig` or `ip addr` and look for your local network IP
- Example: `192.168.1.100` or `10.0.0.5`

**3. Copilot App (Local) Configuration:**

In your local Copilot app's `.env`:

```bash
# Set the parent app's remote URL
VITE_PARENT_ORIGIN=https://your-remote-instance.com
```

**4. Alternative: Use a Tunnel Service (Recommended for Testing)**

Instead of exposing your local IP, use a tunnel service:

1. **Using ngrok:**
   ```bash
   ngrok http 3001
   ```
   Then set in parent app:
   ```bash
   NEXT_PUBLIC_COPILOT_URL=https://your-ngrok-url.ngrok.io
   NEXT_PUBLIC_COPILOT_ORIGINS=https://your-ngrok-url.ngrok.io
   ```

2. **Using Cloudflare Tunnel:**
   ```bash
   cloudflared tunnel --url http://localhost:3001
   ```

### Important Notes:

⚠️ **Security Warning:** 
- `NEXT_PUBLIC_ALLOW_LOCALHOST_COPILOT=true` allows localhost origins from any source
- Only use this for development/testing, NOT in production
- For production, use proper domains or tunnel services

✅ **Best Practice:**
- Use a tunnel service (ngrok, Cloudflare Tunnel) to expose localhost as HTTPS
- This is more secure and works better with modern browsers
- Set `NEXT_PUBLIC_COPILOT_ORIGINS` to the tunnel URL instead of using `ALLOW_LOCALHOST_COPILOT`

### Example Configuration:

**Remote Parent App (https://app.example.com):**
```bash
# Option 1: Using local IP (less secure, for testing only)
NEXT_PUBLIC_ALLOW_LOCALHOST_COPILOT=true
NEXT_PUBLIC_COPILOT_URL=http://192.168.1.100:3001

# Option 2: Using ngrok tunnel (recommended)
NEXT_PUBLIC_COPILOT_URL=https://abc123.ngrok.io
NEXT_PUBLIC_COPILOT_ORIGINS=https://abc123.ngrok.io
```

**Local Copilot App:**
```bash
VITE_PARENT_ORIGIN=https://app.example.com
```

This setup allows you to develop and test the Copilot app locally while the parent app runs on a remote instance!

