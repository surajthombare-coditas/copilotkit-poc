/**
 * Iframe Communication Service
 * Handles communication between the copilot (iframe) and parent application
 */

export interface IframeMessage {
  type: string;
  payload?: any;
  requestId?: string;
}

export interface ParentMessage {
  type: string;
  payload?: any;
  requestId?: string;
}

export type MessageHandler = (message: ParentMessage) => void | Promise<void>;

class IframeCommunicationService {
  private isInIframe: boolean;
  private messageHandlers: Map<string, MessageHandler> = new Map();
  private pendingRequests: Map<string, { resolve: (value: any) => void; reject: (error: any) => void }> = new Map();
  private requestIdCounter = 0;

  constructor() {
    this.isInIframe = window.self !== window.top;
    
    if (this.isInIframe) {
      // Listen for messages from parent
      window.addEventListener('message', this.handleMessage.bind(this), false);
    }
  }

  /**
   * Check if running in an iframe
   */
  public getIsInIframe(): boolean {
    return this.isInIframe;
  }

  /**
   * Send message to parent window
   */
  public sendToParent(message: IframeMessage): void {
    if (!this.isInIframe) {
      console.warn('Not running in iframe, cannot send message to parent');
      return;
    }

    if (window.parent) {
      window.parent.postMessage(message, '*'); // Use '*' for development, restrict to specific origin in production
    }
  }

  /**
   * Send message to parent and wait for response
   */
  public async sendToParentAndWait(message: IframeMessage, timeout: number = 5000): Promise<any> {
    return new Promise((resolve, reject) => {
      const requestId = `req_${Date.now()}_${this.requestIdCounter++}`;
      message.requestId = requestId;

      const timeoutId = setTimeout(() => {
        this.pendingRequests.delete(requestId);
        reject(new Error('Request timeout'));
      }, timeout);

      this.pendingRequests.set(requestId, {
        resolve: (value) => {
          clearTimeout(timeoutId);
          resolve(value);
        },
        reject: (error) => {
          clearTimeout(timeoutId);
          reject(error);
        }
      });

      this.sendToParent(message);
    });
  }

  /**
   * Register a handler for specific message types from parent
   */
  public onMessage(type: string, handler: MessageHandler): void {
    console.log('getIsInIframe',this.getIsInIframe())
    this.messageHandlers.set(type, handler);
  }

  /**
   * Remove message handler
   */
  public offMessage(type: string): void {
    this.messageHandlers.delete(type);
  }

  /**
   * Handle incoming messages from parent
   */
  private handleMessage(event: MessageEvent<ParentMessage>): void {
    // In production, verify event.origin for security
    // if (event.origin !== 'https://expected-origin.com') return;

    const message = event.data;
    if (!message || !message.type) return;

    // Handle response to pending request
    if (message.requestId && this.pendingRequests.has(message.requestId)) {
      const { resolve, reject } = this.pendingRequests.get(message.requestId)!;
      this.pendingRequests.delete(message.requestId);
      
      if (message.type === 'ERROR') {
        reject(new Error(message.payload?.error || 'Unknown error'));
      } else {
        resolve(message.payload);
      }
      return;
    }

    // Handle registered message handlers
    const handler = this.messageHandlers.get(message.type);
    if (handler) {
      handler(message);
    }
  }

  /**
   * Notify parent that copilot is ready
   */
  public notifyReady(): void {
    this.sendToParent({
      type: 'COPILOT_READY',
      payload: {}
    });
  }

  /**
   * Request parent to fill a form field
   */
  public async fillFormField(selector: string, value: string): Promise<boolean> {
    try {
      const result = await this.sendToParentAndWait({
        type: 'FILL_FORM_FIELD',
        payload: { selector, value }
      });
      return result.success === true;
    } catch (error) {
      console.error('Failed to fill form field:', error);
      return false;
    }
  }

  /**
   * Request parent to click a button
   */
  public async clickButton(selector: string): Promise<boolean> {
    try {
      const result = await this.sendToParentAndWait({
        type: 'CLICK_BUTTON',
        payload: { selector }
      });
      return result.success === true;
    } catch (error) {
      console.error('Failed to click button:', error);
      return false;
    }
  }

  /**
   * Request parent to navigate to a route
   */
  public async navigateToRoute(route: string): Promise<boolean> {
    try {
      const result = await this.sendToParentAndWait({
        type: 'NAVIGATE_TO_ROUTE',
        payload: { route }
      });
      return result.success === true;
    } catch (error) {
      console.error('Failed to navigate:', error);
      return false;
    }
  }

  /**
   * Request parent to get current page information
   */
  public async getCurrentPageInfo(): Promise<any> {
    try {
      const result = await this.sendToParentAndWait({
        type: 'GET_CURRENT_PAGE_INFO',
        payload: {}
      });
      return result;
    } catch (error) {
      console.error('Failed to get page info:', error);
      return null;
    }
  }

  /**
   * Request parent to get form field values
   */
  public async getFormFieldValues(selectors: string[]): Promise<Record<string, any>> {
    try {
      const result = await this.sendToParentAndWait({
        type: 'GET_FORM_FIELD_VALUES',
        payload: { selectors }
      });
      return result.values || {};
    } catch (error) {
      console.error('Failed to get form field values:', error);
      return {};
    }
  }

  /**
   * Request parent to scroll to element
   */
  public async scrollToElement(selector: string): Promise<boolean> {
    try {
      const result = await this.sendToParentAndWait({
        type: 'SCROLL_TO_ELEMENT',
        payload: { selector }
      });
      return result.success === true;
    } catch (error) {
      console.error('Failed to scroll to element:', error);
      return false;
    }
  }
}

export const iframeCommunication = new IframeCommunicationService();

