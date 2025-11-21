/**
 * Copilot Trigger Button Component
 * Custom button for CopilotSidebar that uses useChatContext
 * Listens for messages from parent app to open/close chat
 */

import React, { useEffect } from 'react';
import { ButtonProps, useChatContext } from '@copilotkit/react-ui';
import { iframeCommunication } from '../../services/iframeCommunication';
import './CopilotTrigger.css';

export const CopilotTrigger: React.FC<ButtonProps> = () => {
  const { open, setOpen } = useChatContext();
  const isInIframe = iframeCommunication.getIsInIframe();

  // Listen for messages from parent to open/close chat
  useEffect(() => {
    if (!isInIframe) return;

    const handleMessage = (event: MessageEvent) => {
      // In production, verify origin
      if (event.data?.type === 'OPEN_CHAT') {
        setOpen(true);
      } else if (event.data?.type === 'CLOSE_CHAT') {
        setOpen(false);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, [isInIframe, setOpen]);

  // Notify parent when chat state changes
  useEffect(() => {
    if (!isInIframe) return;

    iframeCommunication.sendToParent({
      type: open ? 'CHAT_OPENED' : 'CHAT_CLOSED',
      payload: {}
    });
  }, [isInIframe, open]);

  return (
    <button
      className={`copilot-trigger ${open ? 'copilot-trigger-hidden' : ''}`}
      onClick={() => setOpen(!open)}
      aria-label={open ? "Close AI Copilot" : "Open AI Copilot"}
      title={open ? "Close AI Copilot" : "Open AI Copilot"}
    >
      {open ? (
        // Close icon (X)
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12 19 6.41z"
            fill="currentColor"
            stroke="currentColor"
          />
        </svg>
      ) : (
        // Chat/message icon
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <path
            d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"
            fill="currentColor"
          />
          <path
            d="M7 9h10v2H7zm0 4h7v2H7z"
            fill="currentColor"
          />
        </svg>
      )}
    </button>
  );
};

