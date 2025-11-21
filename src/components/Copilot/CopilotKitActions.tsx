/**
 * Copilot Kit Actions Component
 * Defines actions that the AI can perform on the parent application
 * - Uses window.F for form interactions
 * - Uses generic UI detection for everything else
 */

import React, { useState, useEffect } from 'react';
import { useCopilotAction, useCopilotReadable } from '@copilotkit/react-core';
import FormAPIProxy from '../../utils/FormAPIProxy';

interface CopilotKitActionsProps {
  children: React.ReactNode;
  formAPI?: FormAPIProxy;
}

export const CopilotKitActions: React.FC<CopilotKitActionsProps> = ({ children, formAPI }) => {
  const isInIframe = window.self !== window.top;
  const [formAPIInstance, setFormAPIInstance] = useState<FormAPIProxy | null>(formAPI || null);
  
  // Initialize FormAPIProxy if not provided
  useEffect(() => {
    if (!formAPIInstance && isInIframe) {
      let parentOrigin = '*';
      try {
        if (window.parent && window.parent !== window) {
          try {
            const parentUrl = window.parent.location.href;
            const parentOriginUrl = new URL(parentUrl).origin;
            parentOrigin = parentOriginUrl;
          } catch (e) {
            // Cross-origin
            const envParentOrigin = import.meta.env.VITE_PARENT_ORIGIN;
            if (envParentOrigin) {
              parentOrigin = envParentOrigin;
            }
          }
        }
      } catch (e) {
        // Can't access parent
        const envParentOrigin = import.meta.env.VITE_PARENT_ORIGIN;
        if (envParentOrigin) {
          parentOrigin = envParentOrigin;
        }
      }

      const api = new FormAPIProxy({
        parentOrigin: parentOrigin,
        timeout: 30000,
        checkReady: true,
      });
      setFormAPIInstance(api);
      
      api.checkParentReady().then((ready) => {
        if (ready) {
          console.log('[CopilotKitActions] Parent window is ready');
        } else {
          console.warn('[CopilotKitActions] Parent window not responding');
        }
      });
    }
  }, [isInIframe, formAPIInstance]);

  const api = formAPIInstance;

  // Provide context about the current environment
  useCopilotReadable({
    description: isInIframe 
      ? 'The copilot is running in an iframe and can interact with the parent application. Use window.F API for form interactions, and UI API for general page interactions.'
      : 'The copilot is running standalone.',
    value: {
      isInIframe,
      canInteractWithParent: isInIframe && api !== null,
      formAPIReady: api !== null,
    }
  });

  // Action: Analyze the current page
  // @ts-ignore
  useCopilotAction({
    name: 'analyzePage',
    description: 'Analyzes the current page and returns information about what\'s available: page path, title, interactive elements (buttons, filters, checkboxes), navigation links, and form status. Use this when user asks "what\'s on this page" or "what can I do here".',
    parameters: [],
    handler: async () => {
      if (!isInIframe) {
        return { success: false, error: 'Not running in iframe. Cannot interact with parent application.' };
      }
      if (!api) {
        return { success: false, error: 'API not available' };
      }
      try {
        console.log('[Action] analyzePage called');
        const result = await api.callUIMethod('analyzePage');
        console.log('[Action] analyzePage result:', result);
        
        const pageInfo = result?.pageInfo || result;
        
        if (!pageInfo) {
          return { success: false, error: 'No page information available' };
        }
        
        let message = `Current Page: ${pageInfo.title || pageInfo.path}\n\n`;
        
        if (pageInfo.hasForm) {
          message += `This page contains a form.\n`;
          if (pageInfo.formTitle) message += `Form: ${pageInfo.formTitle}\n`;
          if (pageInfo.formStatus) message += `Status: ${pageInfo.formStatus}\n`;
          message += '\n';
        }
        
        if (pageInfo.buttons && pageInfo.buttons.length > 0) {
          message += `Available Buttons:\n`;
          pageInfo.buttons.forEach((btn: any) => {
            message += `- ${btn.text} (${btn.type})\n`;
          });
          message += '\n';
        }
        
        if (pageInfo.filters && pageInfo.filters.length > 0) {
          message += `Available Filters:\n`;
          pageInfo.filters.forEach((filter: any) => {
            const status = filter.checked ? '✓' : ' ';
            message += `- [${status}] ${filter.text} (${filter.type})\n`;
          });
          message += '\n';
        }
        
        if (pageInfo.navigation && pageInfo.navigation.length > 0) {
          message += `Navigation Links:\n`;
          pageInfo.navigation.slice(0, 10).forEach((nav: any) => {
            message += `- ${nav.text}\n`;
          });
          message += '\n';
        }
        
        return {
          success: true,
          pageInfo: pageInfo,
          message: message.trim()
        };
      } catch (error: any) {
        console.error('[Action] analyzePage error:', error);
        return { success: false, error: error.message || 'Unknown error occurred' };
      }
    }
  });

  // Action: Interact with UI elements (generic)
  // @ts-ignore
  useCopilotAction({
    name: 'interactWithUI',
    description: 'Generic UI interaction tool. Finds elements on the page by their text content and performs the appropriate interaction (click button, toggle checkbox, select radio, etc.) based on element type. Use this for ANY UI interaction request. Examples: "select new filter", "click apply", "show completed tasks", "clear filters". The tool automatically detects element types and performs the right action.',
    parameters: [
      {
        name: 'request',
        type: 'string',
        description: 'The user\'s request describing what to interact with (e.g., "select new filter", "click apply button", "show completed tasks")',
        required: true
      }
    ],
    handler: async ({ request }: { request: string }) => {
      if (!isInIframe) {
        return { success: false, error: 'Not running in iframe. Cannot interact with parent application.' };
      }
      if (!api) {
        return { success: false, error: 'API not available' };
      }
      try {
        console.log('[Action] interactWithUI called with request:', request);
        const result = await api.callUIMethod('interactWithUI', request);
        console.log('[Action] interactWithUI result:', result);
        return {
          success: result?.success !== false,
          message: result?.message || result?.error || 'Interaction completed',
          result
        };
      } catch (error: any) {
        console.error('[Action] interactWithUI error:', error);
        return { success: false, error: error.message || 'Unknown error occurred' };
      }
    }
  });

  // Action: Navigate to a page
  // @ts-ignore
  useCopilotAction({
    name: 'navigate',
    description: 'Navigates to a different page in the application.',
    parameters: [
      {
        name: 'path',
        type: 'string',
        description: 'The path to navigate to (e.g., "/tasks", "/dashboard")',
        required: true
      }
    ],
    handler: async ({ path }: { path: string }) => {
      if (!isInIframe) {
        return { success: false, error: 'Not running in iframe. Cannot interact with parent application.' };
      }
      if (!api) {
        return { success: false, error: 'API not available' };
      }
      try {
        console.log('[Action] navigate called with path:', path);
        const result = await api.callUIMethod('navigate', path);
        console.log('[Action] navigate result:', result);
        return {
          success: result?.success !== false,
          message: result?.message || `Navigated to ${path}`,
          result
        };
      } catch (error: any) {
        console.error('[Action] navigate error:', error);
        return { success: false, error: error.message || 'Unknown error occurred' };
      }
    }
  });

  // Action: Get current path
  // @ts-ignore
  useCopilotAction({
    name: 'getCurrentPath',
    description: 'Gets the current page path.',
    parameters: [],
    handler: async () => {
      if (!isInIframe) {
        return { success: false, error: 'Not running in iframe. Cannot interact with parent application.' };
      }
      if (!api) {
        return { success: false, error: 'API not available' };
      }
      try {
        console.log('[Action] getCurrentPath called');
        const result = await api.callUIMethod('getCurrentPath');
        console.log('[Action] getCurrentPath result:', result);
        return {
          success: true,
          path: result,
          message: `Current path: ${result}`
        };
      } catch (error: any) {
        console.error('[Action] getCurrentPath error:', error);
        return { success: false, error: error.message || 'Unknown error occurred' };
      }
    }
  });

  // Form actions using window.F
  // @ts-ignore
  useCopilotAction({
    name: 'readField',
    description: 'Reads the value of a form field by field ID using window.F API.',
    parameters: [
      {
        name: 'fieldId',
        type: 'string',
        description: 'The ID of the field to read',
        required: true
      }
    ],
    handler: async ({ fieldId }: { fieldId: string }) => {
      if (!isInIframe) {
        return { success: false, error: 'Not running in iframe. Cannot interact with parent application.' };
      }
      if (!api) {
        return { success: false, error: 'API not available' };
      }
      try {
        console.log('[Action] readField called with fieldId:', fieldId);
        const result = await api.callFieldMethod(fieldId, 'read');
        console.log('[Action] readField result:', result);
        return {
          success: true,
          value: result,
          message: `Field "${fieldId}" value: ${result}`
        };
      } catch (error: any) {
        console.error('[Action] readField error:', error);
        return { success: false, error: error.message || 'Unknown error occurred' };
      }
    }
  });

  // @ts-ignore
  useCopilotAction({
    name: 'writeField',
    description: 'Writes a value to a form field by field ID using window.F API.',
    parameters: [
      {
        name: 'fieldId',
        type: 'string',
        description: 'The ID of the field to write to',
        required: true
      },
      {
        name: 'value',
        type: 'string',
        description: 'The value to write',
        required: true
      }
    ],
    handler: async ({ fieldId, value }: { fieldId: string; value: string }) => {
      if (!isInIframe) {
        return { success: false, error: 'Not running in iframe. Cannot interact with parent application.' };
      }
      if (!api) {
        return { success: false, error: 'API not available' };
      }
      try {
        console.log('[Action] writeField called with fieldId:', fieldId, 'value:', value);
        const result = await api.callFieldMethod(fieldId, 'write', value);
        console.log('[Action] writeField result:', result);
        return {
          success: result?.success !== false,
          message: result?.success !== false
            ? `Successfully wrote "${value}" to field "${fieldId}"`
            : `Failed to write to field "${fieldId}"`
        };
      } catch (error: any) {
        console.error('[Action] writeField error:', error);
        return { success: false, error: error.message || 'Unknown error occurred' };
      }
    }
  });

  // @ts-ignore
  useCopilotAction({
    name: 'submitForm',
    description: 'Submits the form using window.F API.',
    parameters: [
      {
        name: 'skipConfirmation',
        type: 'boolean',
        description: 'Whether to skip confirmation dialog (default: false)',
        required: false
      }
    ],
    handler: async ({ skipConfirmation }: { skipConfirmation?: boolean }) => {
      if (!isInIframe) {
        return { success: false, error: 'Not running in iframe. Cannot interact with parent application.' };
      }
      if (!api) {
        return { success: false, error: 'API not available' };
      }
      try {
        console.log('[Action] submitForm called with skipConfirmation:', skipConfirmation);
        const result = await api.callFormMethod('submit', skipConfirmation || false);
        console.log('[Action] submitForm result:', result);
        return {
          success: result?.success !== false,
          message: result?.success !== false
            ? 'Successfully submitted the form'
            : 'Failed to submit the form'
        };
      } catch (error: any) {
        console.error('[Action] submitForm error:', error);
        return { success: false, error: error.message || 'Unknown error occurred' };
      }
    }
  });

  return <>{children}</>;
};
