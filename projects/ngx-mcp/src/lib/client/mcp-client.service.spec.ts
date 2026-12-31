import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { provideMcpClient } from '../providers';
import { MCP_CLIENT_CONFIG } from '../tokens';
import { McpClientService } from './mcp-client.service';
import { McpSignalClientService } from '../signal-client/mcp-signal-client.service';

function setup(serverUrl: string): McpClientService {
  TestBed.configureTestingModule({ providers: [provideMcpClient({ serverUrl })] });
  return TestBed.inject(McpClientService);
}

describe('McpClientService', () => {
  it('provideMcpClient registers config and both services', () => {
    const service = setup('http://localhost:9/mcp');
    expect(TestBed.inject(MCP_CLIENT_CONFIG).serverUrl).toBe('http://localhost:9/mcp');
    expect(service).toBeTruthy();
    expect(TestBed.inject(McpSignalClientService)).toBeTruthy();
  });

  it('has no server info before connecting', () => {
    expect(setup('http://localhost:9/mcp').serverInfo).toBeNull();
  });

  it('prefixes errors with [ngx-mcp] when the server URL is invalid', async () => {
    const service = setup('not a url');
    await expectAsync(firstValueFrom(service.listTools())).toBeRejectedWithError(/^\[ngx-mcp\]/);
  });

  it('disconnect is safe without an open connection', () => {
    const service = setup('http://localhost:9/mcp');
    expect(() => service.disconnect()).not.toThrow();
    expect(service.serverInfo).toBeNull();
  });
});
