/**
 * Copilot Kit Tools Definitions
 * 
 * These are the tool definitions that should be used in your Copilot Kit app.
 */

import FormAPIProxy from './FormAPIProxy';

/**
 * Helper function to create tool handlers
 * Copilot Kit expects tools with handler function
 */
export function createToolHandlers(formAPI: FormAPIProxy): any[] {
  if (!formAPI) {
    console.warn('[copilotKitTools] FormAPIProxy not provided');
    return [];
  }
  
  const tools = [
    // Form-level tools
    {
      name: 'submitForm',
      description: 'Submits the form. Optionally skips confirmation dialog.',
      parameters: {
        type: 'object',
        properties: {
          skipConfirmation: {
            type: 'boolean',
            description: 'Whether to skip confirmation dialog (default: false)',
            default: false,
          },
        },
      },
      handler: async (args: any) => {
        try {
          const params = args || {};
          console.log('[Tool] submitForm called with args:', args, 'params:', params);
          const result = await formAPI.callFormMethod('submit', params.skipConfirmation || false);
          console.log('[Tool] submitForm result:', result);
          return JSON.stringify(result);
        } catch (error: any) {
          console.error('[Tool] submitForm error:', error);
          return JSON.stringify({ success: false, error: error.message });
        }
      },
    },
    {
      name: 'cancelForm',
      description: 'Cancels the form and closes it.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        try {
          const result = await formAPI.callFormMethod('cancel');
          return JSON.stringify(result);
        } catch (error: any) {
          return JSON.stringify({ success: false, error: error.message });
        }
      },
    },
    {
      name: 'refreshForm',
      description: 'Refreshes the form to reload data.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callFormMethod('refreshForm');
      },
    },
    {
      name: 'hideAllFields',
      description: 'Hides all fields and field groups in the form.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callFormMethod('hideAll');
      },
    },
    {
      name: 'showAllFields',
      description: 'Shows all fields and field groups in the form.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callFormMethod('showAll');
      },
    },
    {
      name: 'enableAllFields',
      description: 'Enables all fields and containers in the form.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callFormMethod('enableAll');
      },
    },
    {
      name: 'disableAllFields',
      description: 'Disables all fields and containers in the form.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callFormMethod('disableAll');
      },
    },
    {
      name: 'getFormStatus',
      description: 'Gets the current status of the form.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callFormMethod('getStatus');
      },
    },
    {
      name: 'getFormTitle',
      description: 'Gets the primary title of the form.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callFormMethod('getTitle');
      },
    },
    // Field-level tools
    {
      name: 'readField',
      description: 'Reads the value of a form field.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to read',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'read');
      },
    },
    {
      name: 'writeField',
      description: 'Writes a value to a form field.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to write to',
          },
          value: {
            type: 'string',
            description: 'The value to write to the field',
          },
          rowNumber: {
            type: 'number',
            description: 'Optional row number for multirow fields',
          },
        },
        required: ['fieldId', 'value'],
      },
      handler: async (params: { fieldId: string; value: string; rowNumber?: number }) => {
        if (params.rowNumber !== undefined) {
          return await formAPI.callFieldMethod(params.fieldId, 'write', params.value, params.rowNumber);
        }
        return await formAPI.callFieldMethod(params.fieldId, 'write', params.value);
      },
    },
    {
      name: 'clickField',
      description: 'Clicks a field (triggers click event). Useful for buttons and clickable fields.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to click',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'triggerClick');
      },
    },
    {
      name: 'enableField',
      description: 'Enables a form field.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to enable',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'enable');
      },
    },
    {
      name: 'disableField',
      description: 'Disables a form field.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to disable',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'disable');
      },
    },
    {
      name: 'showField',
      description: 'Shows a hidden field.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to show',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'show');
      },
    },
    {
      name: 'hideField',
      description: 'Hides a field.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to hide',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'hide');
      },
    },
    {
      name: 'makeFieldRequired',
      description: 'Makes a field required.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to make required',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'makeRequired');
      },
    },
    {
      name: 'makeFieldNotRequired',
      description: 'Makes a field not required.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to make not required',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'makeNotRequired');
      },
    },
    {
      name: 'setFieldError',
      description: 'Sets an error state on a field with a custom message.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field',
          },
          message: {
            type: 'string',
            description: 'The error message to display',
          },
        },
        required: ['fieldId', 'message'],
      },
      handler: async (params: { fieldId: string; message: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'setErrorState', params.message);
      },
    },
    {
      name: 'clearFieldError',
      description: 'Removes the error state from a field.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'removeErrorState');
      },
    },
    {
      name: 'getFieldLabel',
      description: 'Gets the label of a field.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'getLabel');
      },
    },
    {
      name: 'setFieldLabel',
      description: 'Sets the label of a field.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field',
          },
          label: {
            type: 'string',
            description: 'The new label for the field',
          },
        },
        required: ['fieldId', 'label'],
      },
      handler: async (params: { fieldId: string; label: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'setLabel', params.label);
      },
    },
    {
      name: 'checkFieldEmpty',
      description: 'Checks if a field is empty.',
      parameters: {
        type: 'object',
        properties: {
          fieldId: {
            type: 'string',
            description: 'The ID of the field to check',
          },
        },
        required: ['fieldId'],
      },
      handler: async (params: { fieldId: string }) => {
        return await formAPI.callFieldMethod(params.fieldId, 'isEmpty');
      },
    },
    // UI interaction tools
    {
      name: 'clickElement',
      description: 'Clicks an element on the page by selector. Can find elements by data-id, id, class, query selector, or text content.',
      parameters: {
        type: 'object',
        properties: {
          selector: {
            type: 'string',
            description: 'The selector to find the element (e.g., "apply-button", "search-icon")',
          },
          by: {
            type: 'string',
            enum: ['data-id', 'id', 'class', 'query', 'text'],
            description: 'How to find the element (default: data-id)',
            default: 'data-id',
          },
        },
        required: ['selector'],
      },
      handler: async (params: { selector: string; by?: string }) => {
        return await formAPI.callUIMethod('clickElement', params.selector, { by: params.by || 'data-id' });
      },
    },
    {
      name: 'selectFilter',
      description: 'Selects a filter option. Use this to select checkboxes or radio buttons in filter sections.',
      parameters: {
        type: 'object',
        properties: {
          filterName: {
            type: 'string',
            description: 'The name of the filter (e.g., "Status", "Due Date", "Type")',
          },
          optionName: {
            type: 'string',
            description: 'The name of the option to select (e.g., "New", "In Progress", "One Week")',
          },
          filterType: {
            type: 'string',
            enum: ['checkbox', 'radio'],
            description: 'The type of filter (default: checkbox)',
            default: 'checkbox',
          },
        },
        required: ['filterName', 'optionName'],
      },
      handler: async (params: { filterName: string; optionName: string; filterType?: string }) => {
        return await formAPI.callUIMethod('selectFilter', params.filterName, params.optionName, params.filterType || 'checkbox');
      },
    },
    {
      name: 'applyFilters',
      description: 'Applies the selected filters. Call this after selecting filter options.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callUIMethod('applyFilters');
      },
    },
    {
      name: 'interactWithUI',
      description: 'Generic UI interaction tool. Finds elements on the page by text content and performs appropriate interactions (click, toggle, etc.) based on element type. Use this for any UI interaction request. Examples: "apply new filter", "show completed tasks", "click apply button", "select in progress". This tool automatically finds the element and performs the right action.',
      parameters: {
        type: 'object',
        properties: {
          request: {
            type: 'string',
            description: 'The user\'s request describing what to interact with (e.g., "apply new filter", "show completed tasks", "click apply button")',
          },
        },
        required: ['request'],
      },
      handler: async (args: any) => {
        try {
          const params = args || {};
          console.log('[Tool] interactWithUI called with args:', args, 'params:', params);
          if (!params.request) {
            throw new Error('request parameter is required');
          }
          const result = await formAPI.callUIMethod('interactWithUI', params.request);
          console.log('[Tool] interactWithUI result:', result);
          return JSON.stringify(result);
        } catch (error: any) {
          console.error('[Tool] interactWithUI error:', error);
          return JSON.stringify({ success: false, error: error.message });
        }
      },
    },
    {
      name: 'findElementByText',
      description: 'Finds elements on the page by searching their text content. Returns information about matching elements including their type, interactivity, and location.',
      parameters: {
        type: 'object',
        properties: {
          searchText: {
            type: 'string',
            description: 'Text to search for in element content',
          },
          exactMatch: {
            type: 'boolean',
            description: 'Whether to match exact text (default: false)',
            default: false,
          },
          visibleOnly: {
            type: 'boolean',
            description: 'Only search visible elements (default: true)',
            default: true,
          },
        },
        required: ['searchText'],
      },
      handler: async (params: { searchText: string; exactMatch?: boolean; visibleOnly?: boolean }) => {
        return await formAPI.callUIMethod('findElementByText', params.searchText, {
          exactMatch: params.exactMatch || false,
          visibleOnly: params.visibleOnly !== false,
        });
      },
    },
    {
      name: 'resetFilters',
      description: 'Resets or cancels all selected filters.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callUIMethod('resetFilters');
      },
    },
    {
      name: 'toggleTaskStatus',
      description: 'Toggles between Open and Completed task status in the tasks page.',
      parameters: {
        type: 'object',
        properties: {
          status: {
            type: 'string',
            enum: ['Open', 'Completed'],
            description: 'The status to switch to',
          },
        },
        required: ['status'],
      },
      handler: async (params: { status: 'Open' | 'Completed' }) => {
        return await formAPI.callUIMethod('toggleTaskStatus', params.status);
      },
    },
    {
      name: 'navigate',
      description: 'Navigates to a different page or route in the application.',
      parameters: {
        type: 'object',
        properties: {
          path: {
            type: 'string',
            description: 'The path to navigate to (e.g., "/tasks", "/form/create")',
          },
        },
        required: ['path'],
      },
      handler: async (params: { path: string }) => {
        return await formAPI.callUIMethod('navigate', params.path);
      },
    },
    {
      name: 'readElement',
      description: 'Reads the text content or value of an element on the page.',
      parameters: {
        type: 'object',
        properties: {
          selector: {
            type: 'string',
            description: 'The selector to find the element',
          },
          by: {
            type: 'string',
            enum: ['data-id', 'id', 'class', 'query'],
            description: 'How to find the element (default: data-id)',
            default: 'data-id',
          },
        },
        required: ['selector'],
      },
      handler: async (params: { selector: string; by?: string }) => {
        return await formAPI.callUIMethod('readElement', params.selector, { by: params.by || 'data-id' });
      },
    },
    {
      name: 'getAvailableFilters',
      description: 'Gets a list of all available filters and their options on the current page.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callUIMethod('getAvailableFilters');
      },
    },
    {
      name: 'searchInFilters',
      description: 'Opens the search box in the filter section and searches for text.',
      parameters: {
        type: 'object',
        properties: {
          searchText: {
            type: 'string',
            description: 'The text to search for',
          },
        },
        required: ['searchText'],
      },
      handler: async (params: { searchText: string }) => {
        return await formAPI.callUIMethod('searchInFilters', params.searchText);
      },
    },
    {
      name: 'getCurrentPath',
      description: 'Gets the current page path/URL.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callUIMethod('getCurrentPath');
      },
    },
    {
      name: 'analyzePage',
      description: 'Analyzes the current page comprehensively. Returns page path, title, URL, form information (if any), available filters, all interactive elements, buttons, headings, and main content. Use this whenever you need to understand what is on the current page. Call this immediately when asked about the page content.',
      parameters: {
        type: 'object',
        properties: {},
        required: [],
      },
      handler: async () => {
        try {
          const result = await formAPI.callUIMethod('analyzePage');
          return result;
        } catch (error: any) {
          return { success: false, error: error.message || 'Failed to analyze page' };
        }
      },
    },
    {
      name: 'getClickableElements',
      description: 'Gets all clickable/interactive elements on the page including buttons, links, and elements with data-id attributes.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callUIMethod('getClickableElements');
      },
    },
    {
      name: 'getPageStructure',
      description: 'Gets the page structure including title, headings, and sections. Useful for understanding page layout.',
      parameters: {
        type: 'object',
        properties: {},
      },
      handler: async () => {
        return await formAPI.callUIMethod('getPageStructure');
      },
    },
  ];
  
  // Log tools for debugging
  console.log('[copilotKitTools] Created', tools.length, 'tools');
  tools.forEach(tool => {
    console.log(`[copilotKitTools] Tool: ${tool.name}, hasHandler: ${!!tool.handler}`);
  });
  
  return tools;
}

