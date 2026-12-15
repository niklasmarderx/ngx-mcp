import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { McpClientConfig } from './models/mcp.models';
import { MCP_CLIENT_CONFIG } from './tokens';
import { McpClientService } from './client/mcp-client.service';
import { McpSignalClientService } from './signal-client/mcp-signal-client.service';

/**
 * Configure the ngx-mcp client. Add to your bootstrapApplication providers.
 *
 * @example
 * bootstrapApplication(AppComponent, {
 *   providers: [
 *     provideMcpClient({ serverUrl: 'http://localhost:8080/mcp' })
 *   ]
 * });
 */
export function provideMcpClient(config: McpClientConfig): EnvironmentProviders {
  return makeEnvironmentProviders([
    { provide: MCP_CLIENT_CONFIG, useValue: config },
    McpClientService,
    McpSignalClientService,
  ]);
}
