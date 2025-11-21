/**
 * FormAPIProxy - For use in Copilot Kit App (iframe)
 * 
 * This utility provides a proxy interface to interact with window.F
 * It automatically detects same-origin vs cross-origin and uses the appropriate method:
 * - Same-origin: Direct access to window.parent.F
 * - Cross-origin: postMessage API
 */

class FormAPIProxy {
  private requestId: number = 0;
  private pendingRequests: Map<number, { resolve: (value: any) => void; reject: (error: any) => void }> = new Map();
  private timeout: number;
  private parentOrigin: string;
  private isSameOrigin: boolean = false;
  private directAccess: any = null;

  constructor(options: { timeout?: number; parentOrigin?: string; checkReady?: boolean } = {}) {
    this.timeout = options.timeout || 30000; // 30 seconds default timeout
    this.parentOrigin = options.parentOrigin || '*'; // '*' for same-origin, specific origin for cross-origin
    
    // Detect if we're in same-origin or cross-origin scenario
    this.detectOrigin();
    
    // Set up message listener for cross-origin communication
    if (!this.isSameOrigin) {
      this.setupMessageListener();
    }
    
    // Optional: Set up ready check
    if (options.checkReady !== false) {
      this.checkParentReady();
    }
  }

  /**
   * Detect if we're in same-origin or cross-origin scenario
   */
  private detectOrigin(): void {
    try {
      // Try to access parent window directly
      if (window.parent && window.parent !== window) {
        // Check if we can access parent's location (same-origin)
        try {
          const parentLocation = window.parent.location.href;
          const currentLocation = window.location.href;
          
          // Extract origins
          const parentOrigin = new URL(parentLocation).origin;
          const currentOrigin = new URL(currentLocation).origin;
          
          this.isSameOrigin = parentOrigin === currentOrigin;
          
          if (this.isSameOrigin) {
            // Try to get direct access to window.F
            try {
              this.directAccess = (window.parent as any).F;
              if (this.directAccess) {
                console.log('[FormAPIProxy] Same-origin detected. Using direct access to window.F');
              }
            } catch (e) {
              // Can't access, fall back to postMessage
              this.isSameOrigin = false;
            }
          } else {
            console.log('[FormAPIProxy] Cross-origin detected. Using postMessage API');
          }
        } catch (e) {
          // Can't access parent location (cross-origin)
          this.isSameOrigin = false;
          console.log('[FormAPIProxy] Cross-origin detected (cannot access parent location). Using postMessage API');
        }
      } else {
        // Not in iframe
        this.isSameOrigin = false;
        console.warn('[FormAPIProxy] Not running in iframe');
      }
    } catch (e) {
      // Error detecting origin, assume cross-origin
      this.isSameOrigin = false;
      console.warn('[FormAPIProxy] Error detecting origin, assuming cross-origin');
    }
  }

  private setupMessageListener(): void {
    window.addEventListener('message', (event) => {
      // Security: Validate origin if parentOrigin is specified
      if (this.parentOrigin !== '*' && event.origin !== this.parentOrigin) {
        return;
      }

      if (event.data.type === 'response') {
        const { requestId, result, error, success } = event.data;
        const resolver = this.pendingRequests.get(requestId);
        
        if (resolver) {
          if (success) {
            resolver.resolve(result);
          } else {
            resolver.reject(new Error(error || 'Unknown error'));
          }
          this.pendingRequests.delete(requestId);
        }
      }
    });
  }

  public checkParentReady(): Promise<boolean> {
    if (this.isSameOrigin && this.directAccess) {
      // Same-origin: Check if window.F exists
      return Promise.resolve(this.directAccess !== null && this.directAccess !== undefined);
    } else {
      // Cross-origin: Send ping via postMessage
      const pingId = this.generateRequestId();
      return new Promise((resolve) => {
        const timeout = setTimeout(() => {
          console.warn('[FormAPIProxy] Parent window not responding. Make sure postMessage handler is initialized.');
          resolve(false);
        }, 2000);

        const listener = (event: MessageEvent) => {
          if (event.data.type === 'pong' && event.data.requestId === pingId) {
            clearTimeout(timeout);
            window.removeEventListener('message', listener);
            resolve(true);
          }
        };

        window.addEventListener('message', listener);
        if (window.parent) {
          window.parent.postMessage({
            type: 'ping',
            requestId: pingId,
          }, this.parentOrigin);
        } else {
          clearTimeout(timeout);
          resolve(false);
        }
      });
    }
  }

  private generateRequestId(): number {
    return ++this.requestId;
  }

  /**
   * Call a form-level method
   */
  public async callFormMethod(method: string, ...args: any[]): Promise<any> {
    if (this.isSameOrigin && this.directAccess) {
      // Same-origin: Direct call
      try {
        if (typeof this.directAccess[method] === 'function') {
          const result = this.directAccess[method](...args);
          // Handle promises
          if (result instanceof Promise) {
            return await result;
          }
          return result;
        } else {
          throw new Error(`Method ${method} does not exist on window.F`);
        }
      } catch (error: any) {
        throw new Error(`Failed to call form method ${method}: ${error.message}`);
      }
    } else {
      // Cross-origin: Use postMessage
      return this.sendRequest({
        type: 'form',
        method,
        args,
      });
    }
  }

  /**
   * Call a UI API method (for filters, navigation, etc.)
   */
  public async callUIMethod(method: string, ...args: any[]): Promise<any> {
    if (this.isSameOrigin && this.directAccess) {
      // Same-origin: Check if window.UI exists
      try {
        const uiApi = (window.parent as any).UI;
        if (uiApi && typeof uiApi[method] === 'function') {
          const result = uiApi[method](...args);
          if (result instanceof Promise) {
            return await result;
          }
          return result;
        }
        throw new Error(`UI method ${method} does not exist`);
      } catch (error: any) {
        throw new Error(`Failed to call UI method ${method}: ${error.message}`);
      }
    } else {
      // Cross-origin: Use postMessage
      return this.sendRequest({
        type: 'ui',
        method,
        args,
      });
    }
  }

  /**
   * Call a field-level method
   */
  public async callFieldMethod(fieldId: string, method: string, ...args: any[]): Promise<any> {
    if (this.isSameOrigin && this.directAccess) {
      // Same-origin: Direct call
      try {
        const field = this.directAccess[fieldId];
        if (!field) {
          throw new Error(`Field ${fieldId} does not exist`);
        }
        if (typeof field[method] === 'function') {
          const result = field[method](...args);
          // Handle promises
          if (result instanceof Promise) {
            return await result;
          }
          return result;
        } else {
          throw new Error(`Method ${method} does not exist on field ${fieldId}`);
        }
      } catch (error: any) {
        throw new Error(`Failed to call field method ${method} on ${fieldId}: ${error.message}`);
      }
    } else {
      // Cross-origin: Use postMessage
      return this.sendRequest({
        type: 'field',
        fieldId,
        method,
        args,
      });
    }
  }

  /**
   * Send a request and wait for response (cross-origin only)
   */
  private sendRequest(requestData: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const requestId = this.generateRequestId();
      const request = { ...requestData, requestId };

      // Set up timeout
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(requestId);
        reject(new Error('Request timeout'));
      }, this.timeout);

      // Store resolver
      this.pendingRequests.set(requestId, {
        resolve: (result: any) => {
          clearTimeout(timeout);
          resolve(result);
        },
        reject: (error: any) => {
          clearTimeout(timeout);
          reject(error);
        },
      });

      // Send message to parent
      try {
        window.parent.postMessage(request, this.parentOrigin);
      } catch (error: any) {
        clearTimeout(timeout);
        this.pendingRequests.delete(requestId);
        reject(new Error(`Failed to send message: ${error.message}`));
      }
    });
  }

  /**
   * Check if window.F is available (for same-origin scenarios)
   */
  public isDirectAccessAvailable(): boolean {
    return this.isSameOrigin && this.directAccess !== null;
  }

  /**
   * Get direct access to window.F (only works for same-origin)
   */
  public getDirectAccess(): any {
    if (this.isDirectAccessAvailable()) {
      return this.directAccess;
    }
    return null;
  }

  /**
   * Get the current origin mode
   */
  public getOriginMode(): 'same-origin' | 'cross-origin' {
    return this.isSameOrigin ? 'same-origin' : 'cross-origin';
  }

  /**
   * Refresh the connection (re-detect origin and re-establish connection)
   */
  public refresh(): void {
    this.detectOrigin();
    if (!this.isSameOrigin) {
      this.setupMessageListener();
    }
  }
}

export default FormAPIProxy;
