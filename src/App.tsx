/**
 * Copilot App - Main Component
 * This app runs in an iframe and provides AI copilot functionality
 */

import React from 'react';
import { CopilotKitProvider } from './components/Copilot/CopilotKitProvider';
import { CopilotKitChatWindow } from './components/Copilot/CopilotKitChatWindow';
import './App.css';

function App() {
  return (
    <CopilotKitProvider>
      <div className="copilot-app">
        <CopilotKitChatWindow />
      </div>
    </CopilotKitProvider>
  );
}

export default App;
