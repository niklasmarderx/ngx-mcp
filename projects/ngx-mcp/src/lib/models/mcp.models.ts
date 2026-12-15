export interface McpTool {
  name: string;
  description?: string;
  inputSchema: {
    type: 'object';
    properties?: Record<string, McpJsonSchema>;
    required?: string[];
  };
}

export interface McpResource {
  uri: string;
  name: string;
  description?: string;
  mimeType?: string;
}

export interface McpPrompt {
  name: string;
  description?: string;
  arguments?: McpPromptArgument[];
}

export interface McpPromptArgument {
  name: string;
  description?: string;
  required?: boolean;
}

export interface McpToolResult {
  content: McpContent[];
  isError?: boolean;
}

export interface McpResourceContent {
  uri: string;
  mimeType?: string;
  text?: string;
  blob?: string;
}

export interface McpPromptResult {
  description?: string;
  messages: McpPromptMessage[];
}

export interface McpPromptMessage {
  role: 'user' | 'assistant';
  content: McpContent;
}

export type McpContent =
  | { type: 'text'; text: string }
  | { type: 'image'; data: string; mimeType: string }
  | { type: 'resource'; resource: McpResourceContent };

export interface McpServerInfo {
  name: string;
  version: string;
  protocolVersion: string;
}

export interface McpClientConfig {
  serverUrl: string;
  transport?: 'http-sse' | 'streamable-http';
  autoConnect?: boolean;
  reconnectOnFailure?: boolean;
  headers?: Record<string, string>;
  timeoutMs?: number;
}

export interface McpJsonSchema {
  type?: string;
  description?: string;
  enum?: unknown[];
  items?: McpJsonSchema;
  properties?: Record<string, McpJsonSchema>;
  required?: string[];
  [key: string]: unknown;
}
