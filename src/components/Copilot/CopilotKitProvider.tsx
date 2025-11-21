/**
 * Copilot Kit Provider Component
 * Wraps the app with Copilot Kit - actions are registered via useCopilotAction hooks in CopilotKitActions
 */

import React, { useEffect, useState } from 'react';
import { CopilotKit } from '@copilotkit/react-core';
import FormAPIProxy from '../../utils/FormAPIProxy';
import { CopilotKitActions } from './CopilotKitActions';

interface CopilotKitProviderProps {
  children: React.ReactNode;
}

export const CopilotKitProvider: React.FC<CopilotKitProviderProps> = ({ children }) => {
  const isInIframe = window.self !== window.top;
  const [formAPI, setFormAPI] = useState<FormAPIProxy | null>(null);

  // Initialize FormAPIProxy
  useEffect(() => {
    if (isInIframe) {
      // Auto-detect parent origin for flexibility
      // For cross-origin, we need to use '*' or the specific parent origin
      // The parent app must have the copilot origin in its ALLOWED_ORIGINS
      let parentOrigin = '*';
      try {
        if (window.parent && window.parent !== window) {
          try {
            const parentUrl = window.parent.location.href;
            const parentOriginUrl = new URL(parentUrl).origin;
            parentOrigin = parentOriginUrl;
            console.log('[CopilotKitProvider] Detected parent origin:', parentOrigin);
          } catch (e) {
            // Cross-origin - can't access parent.location
            // Use '*' for postMessage, but parent app must allow this copilot's origin
            // Or set VITE_PARENT_ORIGIN environment variable
            const envParentOrigin = import.meta.env.VITE_PARENT_ORIGIN;
            if (envParentOrigin) {
              parentOrigin = envParentOrigin;
              console.log('[CopilotKitProvider] Using parent origin from environment:', parentOrigin);
            } else {
              parentOrigin = '*';
              console.log('[CopilotKitProvider] Cross-origin detected, using wildcard. Make sure parent app allows this origin.');
            }
          }
        }
      } catch (e) {
        // Can't access parent
        const envParentOrigin = import.meta.env.VITE_PARENT_ORIGIN;
        if (envParentOrigin) {
          parentOrigin = envParentOrigin;
          console.log('[CopilotKitProvider] Using parent origin from environment:', parentOrigin);
        } else {
          parentOrigin = '*';
          console.log('[CopilotKitProvider] Cannot access parent, using wildcard. Make sure parent app allows this origin.');
        }
      }

      const api = new FormAPIProxy({
        parentOrigin: parentOrigin,
        timeout: 30000,
        checkReady: true,
      });
      setFormAPI(api);
      
      // Log the origin mode being used
      console.log('[CopilotKitProvider] Using', api.getOriginMode(), 'mode');
      
      // Check if parent is ready
      api.checkParentReady().then((ready) => {
        if (ready) {
          console.log('[CopilotKitProvider] Parent window is ready');
        } else {
          console.warn('[CopilotKitProvider] Parent window not responding');
        }
      });
    }
  }, [isInIframe]);

  // For development, we can use Copilot Kit without a backend
  // In production, configure with your Copilot Kit backend URL and API key
  const runtimeUrl = import.meta.env.VITE_COPILOT_RUNTIME_URL || '';
  const publicApiKey = import.meta.env.VITE_COPILOT_PUBLIC_API_KEY || '';

  // Copilot Kit props - no tools array, actions are registered via useCopilotAction hooks
  const copilotKitProps: any = {};
  
  if (runtimeUrl) {
    copilotKitProps.runtimeUrl = runtimeUrl;
  }
  if (publicApiKey) {
    copilotKitProps.publicApiKey = publicApiKey;
  }

  console.log('[CopilotKitProvider] Initializing CopilotKit');

  return (
    <CopilotKit {...copilotKitProps}>
      <CopilotKitActions formAPI={formAPI || undefined}>
        {children}
      </CopilotKitActions>
    </CopilotKit>
  );
};
