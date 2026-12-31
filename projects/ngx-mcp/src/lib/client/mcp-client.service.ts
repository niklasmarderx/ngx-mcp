import { Injectable, OnDestroy, inject, signal } from '@angular/core';
import { Observable, Subject, from, throwError } from 'rxjs';
import { catchError, map, tap } from 'rxjs/operators';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { SSEClientTransport } from '@modelcontextprotocol/sdk/client/sse.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { MCP_CLIENT_CONFIG, MCP_CLIENT_CONFIG_DEFAULTS } from '../tokens';
import {
  McpClientConfig,
  McpTool,
  McpResource,
  McpPrompt,
  McpToolResult,
  McpResourceContent,
  McpPromptResult,
  McpServerInfo,
} from '../models/mcp.models';

export type McpConnectionState = 'disconnected' | 'connecting' | 'connected' | 'error';

@Injectable()
export class McpClientService implements OnDestroy {
  private config: McpClientConfig = {
    ...MCP_CLIENT_CONFIG_DEFAULTS,
    ...inject(MCP_CLIENT_CONFIG),
  };

  private client: Client | null = null;
  private connectPromise: Promise<void> | null = null;
  private readonly destroy$ = new Subject<void>();

  readonly connectionState = signal<McpConnectionState>('disconnected');
  readonly connectionError = signal<string | null>(null);

  get serverInfo(): McpServerInfo | null {
    const v = this.client?.getServerVersion();
    return v ? { name: v.name, version: v.version } : null;
  }

  connect(): Observable<void> {
    return from(this.ensureConnected());
  }

  connectTo(url: string, transport?: 'http-sse' | 'streamable-http'): Observable<void> {
    this.disconnect();
    this.config = { ...this.config, serverUrl: url, transport: transport ?? this.config.transport };
    this.connectionState.set('connecting');
    this.connectionError.set(null);
    return from(this.initClient()).pipe(
      tap(() => this.connectionState.set('connected')),
      catchError((err) => {
        this.connectionState.set('error');
        this.connectionError.set(err instanceof Error ? err.message : String(err));
        return throwError(() => err);
      }),
    );
  }

  listTools(): Observable<McpTool[]> {
    return from(this.ensureConnected().then(() => this.client!.listTools())).pipe(
      map((r) => r.tools as McpTool[]),
      catchError(this.mapError),
    );
  }

  callTool(name: string, args: Record<string, unknown> = {}): Observable<McpToolResult> {
    return from(
      this.ensureConnected().then(() => this.client!.callTool({ name, arguments: args })),
    ).pipe(
      map((r) => r as McpToolResult),
      catchError(this.mapError),
    );
  }

  listResources(): Observable<McpResource[]> {
    return from(this.ensureConnected().then(() => this.client!.listResources())).pipe(
      map((r) => r.resources as McpResource[]),
      catchError(this.mapError),
    );
  }

  readResource(uri: string): Observable<McpResourceContent> {
    return from(
      this.ensureConnected().then(() => this.client!.readResource({ uri })),
    ).pipe(
      map((r) => r.contents[0] as McpResourceContent),
      catchError(this.mapError),
    );
  }

  listPrompts(): Observable<McpPrompt[]> {
    return from(this.ensureConnected().then(() => this.client!.listPrompts())).pipe(
      map((r) => r.prompts as McpPrompt[]),
      catchError(this.mapError),
    );
  }

  getPrompt(name: string, args?: Record<string, string>): Observable<McpPromptResult> {
    return from(
      this.ensureConnected().then(() =>
        this.client!.getPrompt({ name, arguments: args }),
      ),
    ).pipe(
      map((r) => r as McpPromptResult),
      catchError(this.mapError),
    );
  }

  disconnect(): void {
    this.client?.close();
    this.client = null;
    this.connectPromise = null;
    this.connectionState.set('disconnected');
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    this.disconnect();
  }

  private async ensureConnected(): Promise<void> {
    if (this.connectPromise) return this.connectPromise;
    this.connectPromise = this.initClient();
    return this.connectPromise;
  }

  private async initClient(): Promise<void> {
    const url = new URL(this.config.serverUrl);
    const headers = {
      'Accept': 'application/json, text/event-stream',
      ...this.config.headers,
    };

    const transport =
      this.config.transport === 'streamable-http'
        ? new StreamableHTTPClientTransport(url, { requestInit: { headers } })
        : new SSEClientTransport(url, { eventSourceInit: { withCredentials: false }, requestInit: { headers } });

    this.client = new Client(
      { name: 'ngx-mcp', version: '0.1.2' },
      { capabilities: {} },
    );

    await this.client.connect(transport);
  }

  private mapError(err: unknown): Observable<never> {
    const msg = err instanceof Error ? err.message : String(err);
    return throwError(() => new Error(`[ngx-mcp] ${msg}`));
  }
}
