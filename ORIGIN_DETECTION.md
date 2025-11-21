# Origin Detection and Adaptive Communication

## Overview

The FormAPIProxy now automatically detects whether it's running in a same-origin or cross-origin scenario and adapts its communication method accordingly.

## How It Works

### 1. Origin Detection

The `FormAPIProxy` constructor automatically detects the origin scenario:

```typescript
// In FormAPIProxy.ts
private detectOrigin(): void {
  try {
    // Try to access parent window location
    const parentLocation = window.parent.location.href;
    const currentLocation = window.location.href;
    
    // Compare origins
    const parentOrigin = new URL(parentLocation).origin;
    const currentOrigin = new URL(currentLocation).origin;
    
    this.isSameOrigin = parentOrigin === currentOrigin;
    
    if (this.isSameOrigin) {
      // Get direct access to window.F
      this.directAccess = (window.parent as any).F;
    }
  } catch (e) {
    // Cross-origin (can't access parent location)
    this.isSameOrigin = false;
  }
}
```

### 2. Adaptive Method Calls

Based on the detected origin, the proxy uses the appropriate method:

#### Same-Origin Mode
- **Direct Access**: Calls `window.parent.F[method]()` directly
- **No postMessage**: Faster, synchronous execution
- **Full Access**: Can access all properties and methods directly

#### Cross-Origin Mode
- **postMessage API**: Uses secure postMessage communication
- **Async**: All calls are asynchronous via promises
- **Validated**: Origin validation and method whitelisting

### 3. Example Usage

```typescript
// The proxy automatically chooses the right method
const formAPI = new FormAPIProxy();

// Same-origin: Direct call to window.parent.F.submit()
// Cross-origin: postMessage to parent
await formAPI.callFormMethod('submit', true);

// Same-origin: Direct call to window.parent.F['FIELD_NAME'].write('value')
// Cross-origin: postMessage to parent
await formAPI.callFieldMethod('FIELD_NAME', 'write', 'value');
```

## Benefits

1. **Automatic Adaptation**: No configuration needed - works in both scenarios
2. **Performance**: Same-origin uses direct access (faster)
3. **Security**: Cross-origin uses validated postMessage
4. **Flexibility**: Works whether apps are on same or different ports/domains

## Testing

### Same-Origin Scenario
- Both apps on `localhost` (different ports)
- Same domain, different subdomains
- Direct access will be used

### Cross-Origin Scenario
- Different domains
- Different protocols (http vs https)
- postMessage will be used

## Console Logs

The proxy logs which mode it's using:
- `[FormAPIProxy] Same-origin detected. Using direct access to window.F`
- `[FormAPIProxy] Cross-origin detected. Using postMessage API`
- `[CopilotKitProvider] Using same-origin mode` or `cross-origin mode`

