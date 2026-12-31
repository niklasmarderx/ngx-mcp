import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { provideMcpClient } from '../providers';
import { MCP_CLIENT_CONFIG } from '../tokens';
import { McpClientService } from './mcp-client.service';
import { McpSignalClientService } from '../signal-client/mcp-signal-client.service';

describe('McpClientService', () => {
  let service: McpClientService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideMcpClient({ serverUrl: 'http://localhost:9/mcp' })],
    });
    service = TestBed.inject(McpClientService);
  });

  it('provideMcpClient registers config and both services', () => {
    expect(TestBed.inject(MCP_CLIENT_CONFIG).serverUrl).toBe('http://localhost:9/mcp');
    expect(service).toBeTruthy();
    expect(TestBed.inject(McpSignalClientService)).toBeTruthy();
  });

  it('starts disconnected without server info', () => {
    expect(service.connectionState()).toBe('disconnected');
    expect(service.connectionError()).toBeNull();
    expect(service.serverInfo).toBeNull();
  });

  it('connectTo sets error state when the URL is invalid', async () => {
    await expectAsync(firstValueFrom(service.connectTo('not a url'))).toBeRejected();
    expect(service.connectionState()).toBe('error');
    expect(service.connectionError()).toBeTruthy();
  });

  it('disconnect resets state to disconnected', async () => {
    await expectAsync(firstValueFrom(service.connectTo('not a url'))).toBeRejected();
    service.disconnect();
    expect(service.connectionState()).toBe('disconnected');
  });
});
