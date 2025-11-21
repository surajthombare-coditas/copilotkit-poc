/**
 * Copilot Kit Chat Window Component
 * Uses Copilot Kit's built-in chat UI
 * Uses custom CopilotTrigger button instead of default
 */

import React, { useEffect, useRef } from 'react';
import { CopilotSidebar } from '@copilotkit/react-ui';
import { CopilotTrigger } from './CopilotTrigger';
import './CopilotKitChatWindow.css';

export const CopilotKitChatWindow: React.FC = () => {
  const isInIframe = window.self !== window.top;
  const sidebarRef = useRef<HTMLDivElement>(null);

  // Notify parent window when sidebar opens/closes
  useEffect(() => {
    if (!isInIframe) return;

    const notifyParent = (isOpen: boolean) => {
      try {
        window.parent.postMessage({
          type: 'copilotSidebarState',
          isOpen,
        }, '*');
      } catch (e) {
        console.warn('[CopilotKitChatWindow] Failed to notify parent:', e);
      }
    };

    // Observe sidebar state changes
    const observer = new MutationObserver(() => {
      const sidebar = document.querySelector('[class*="Sidebar"]');
      if (sidebar) {
        const isOpen = !sidebar.classList.contains('closed') && 
                      sidebar.getAttribute('aria-hidden') !== 'true' &&
                      window.getComputedStyle(sidebar).display !== 'none';
        notifyParent(isOpen);
      }
    });

    // Also check periodically
    const checkInterval = setInterval(() => {
      const sidebar = document.querySelector('[class*="Sidebar"]');
      if (sidebar) {
        const isOpen = !sidebar.classList.contains('closed') && 
                      sidebar.getAttribute('aria-hidden') !== 'true' &&
                      window.getComputedStyle(sidebar).display !== 'none';
        notifyParent(isOpen);
      }
    }, 500);

    // Initial check
    setTimeout(() => {
      const sidebar = document.querySelector('[class*="Sidebar"]');
      if (sidebar) {
        const isOpen = !sidebar.classList.contains('closed') && 
                      sidebar.getAttribute('aria-hidden') !== 'true' &&
                      window.getComputedStyle(sidebar).display !== 'none';
        notifyParent(isOpen);
      }
    }, 1000);

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['class', 'aria-hidden'],
    });

    return () => {
      observer.disconnect();
      clearInterval(checkInterval);
    };
  }, [isInIframe]);

  // Fix textarea initial height
  useEffect(() => {
    const fixTextareaHeight = () => {
      const textareas = document.querySelectorAll('.copilotKitInput textarea, .copilotKitInputContainer textarea');
      textareas.forEach((textarea) => {
        const element = textarea as HTMLTextAreaElement;
        if (element) {
          // For empty textareas, ensure minimum height
          if (element.value === '' || element.value.trim() === '') {
            // Calculate proper height based on line-height and padding
            const computedStyle = window.getComputedStyle(element);
            const lineHeight = parseFloat(computedStyle.lineHeight) || 1.5;
            const paddingTop = parseFloat(computedStyle.paddingTop) || 10;
            const paddingBottom = parseFloat(computedStyle.paddingBottom) || 10;
            const minHeight = Math.max(20, lineHeight * 16 + paddingTop + paddingBottom);
            
            element.style.minHeight = `${minHeight}px`;
            // Only set height if it's too small
            if (element.offsetHeight < minHeight) {
              element.style.height = `${minHeight}px`;
            }
          }
        }
      });
    };

    // Run immediately with a small delay to ensure DOM is ready
    const initialTimeout = setTimeout(fixTextareaHeight, 100);

    // Use MutationObserver to watch for textarea creation
    const observer = new MutationObserver(() => {
      fixTextareaHeight();
    });

    // Observe the document body for changes
    observer.observe(document.body, {
      childList: true,
      subtree: true
    });

    // Also check periodically (fallback)
    const interval = setInterval(fixTextareaHeight, 500);

    return () => {
      clearTimeout(initialTimeout);
      observer.disconnect();
      clearInterval(interval);
    };
  }, []);

  return (
    <CopilotSidebar
      Button={CopilotTrigger}
      inputFileAccept="accept"
      instructions={
        isInIframe
          ? `You are an AI assistant that can interact with and analyze the parent application.

CRITICAL RULES - READ CAREFULLY:
1. ANY request that asks you to DO something is an ACTION request. This includes:
   - "Show me X" (e.g., "Show me completed tasks", "Show me open tasks")
   - "Select X" (e.g., "Select new filter")
   - "Apply X" (e.g., "Apply filters")
   - "Click X" (e.g., "Click apply button")
   - "Filter by X" (e.g., "Filter by completed")
   - ANY imperative verb (show, select, apply, click, filter, open, etc.)
   
   For ALL action requests, IMMEDIATELY call interactWithUI with the user's EXACT request text. DO NOT call analyzePage() for action requests.

2. ONLY call analyzePage() when user EXPLICITLY asks for INFORMATION about the page:
   - "What's on this page?"
   - "Tell me about this page"
   - "What can I do here?"
   - "What elements are on this page?"
   
   These are INFORMATION requests, not action requests.

3. When user says "Show me X", this is ALWAYS an ACTION request. Call interactWithUI immediately.
   - "Show me completed tasks" → interactWithUI("show me completed tasks")
   - "Show me open tasks" → interactWithUI("show me open tasks")
   - "Show me new tasks" → interactWithUI("show me new tasks")
   
   DO NOT call analyzePage() for "Show me X" requests.

4. Always call actions FIRST, then respond based on the result. Actions execute automatically.
5. After completing an action, provide a clear confirmation using the 'message' field from the result. DO NOT ask follow-up questions.
6. NEVER mention tool names (like "interactWithUI" or "analyzePage") in your responses. Just execute them and report the results.

ACTION REQUESTS (use interactWithUI):
- "Show me completed tasks" → interactWithUI("show me completed tasks")
- "Show me open tasks" → interactWithUI("show me open tasks")
- "Show me new tasks" → interactWithUI("show me new tasks")
- "Select new and in progress filters" → interactWithUI("select new and in progress filters and apply")
- "Apply new filter" → interactWithUI("apply new filter")
- "Clear filters" → interactWithUI("clear filters")
- "Click apply button" → interactWithUI("click apply button")
- ANY request with imperative verbs (show, select, apply, click, filter, open, etc.) → interactWithUI

INFORMATION REQUESTS (use analyzePage):
- "What's on this page?" → analyzePage()
- "Tell me about this page" → analyzePage()
- "What can I do here?" → analyzePage()
- ONLY when user explicitly asks for information about the page

AVAILABLE ACTIONS:
- interactWithUI(request): Use for ANY action request. Finds elements by text and performs appropriate action. This is your PRIMARY tool for user actions.
- analyzePage(): ONLY use when user explicitly asks about the page content/information.
- navigate(path): Navigates to a different page.
- getCurrentPath(): Gets the current page path.
- readField(fieldId): Reads a form field value using window.F API.
- writeField(fieldId, value): Writes a value to a form field using window.F API.
- submitForm(skipConfirmation?): Submits the form using window.F API.

HOW interactWithUI WORKS:
- Finds elements by their text content (no hardcoding)
- Detects element type automatically (button, checkbox, radio, etc.)
- Performs appropriate action:
  * Buttons → click
  * Checkboxes → toggle
  * Radio buttons → select
  * Links → navigate
- Handles multiple selections automatically
- Automatically clicks apply button when filters are mentioned

EXAMPLES:
User: "Show me completed tasks"
→ IMMEDIATELY call: interactWithUI("show me completed tasks")
→ Respond: "I've filtered to show completed tasks." (based on result message)

User: "What's on this page?"
→ IMMEDIATELY call: analyzePage()
→ Present page information

User: "Select new and in progress filters and apply"
→ IMMEDIATELY call: interactWithUI("select new and in progress filters and apply")
→ Respond: "I've selected the filters and applied them." (based on result message)

IMPORTANT REMINDERS:
- "Show me X" = ACTION → use interactWithUI (NOT analyzePage)
- "What's on this page" = INFORMATION → use analyzePage
- Always use the 'message' field from action results
- Never mention action names in responses
- After actions complete, confirm what was done using the result message`
          : `You are an AI assistant. Help users with their tasks and questions.`
      }
      labels={{
        title: 'AI Copilot',
        initial: 'How can I help you today?'
      }}
      defaultOpen={false}
      clickOutsideToClose={true}
    />
  );
};
