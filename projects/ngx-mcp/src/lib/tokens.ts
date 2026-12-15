import { InjectionToken } from '@angular/core';
import { McpClientConfig } from '../models/mcp.models';

export const MCP_CLIENT_CONFIG = new InjectionToken<McpClientConfig>('MCP_CLIENT_CONFIG');

export const MCP_CLIENT_CONFIG_DEFAULTS: Partial<McpClientConfig> = {
  transport: 'http-sse',
  autoConnect: true,
  reconnectOnFailure: true,
  timeoutMs: 30_000,
};
