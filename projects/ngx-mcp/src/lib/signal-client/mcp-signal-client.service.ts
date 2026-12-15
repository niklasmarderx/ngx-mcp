import { Injectable, Signal, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { McpClientService } from '../client/mcp-client.service';
import { McpPrompt, McpResource, McpTool, McpToolResult } from '../models/mcp.models';

/**
 * Signals-based wrapper around McpClientService for use in Angular 17+ templates.
 * Pre-fetches tools, resources and prompts on first access.
 */
@Injectable()
export class McpSignalClientService {
  private readonly client = inject(McpClientService);

  readonly tools: Signal<McpTool[]> = toSignal(
    this.client.listTools().pipe(catchError(() => of([]))),
    { initialValue: [] },
  );

  readonly resources: Signal<McpResource[]> = toSignal(
    this.client.listResources().pipe(catchError(() => of([]))),
    { initialValue: [] },
  );

  readonly prompts: Signal<McpPrompt[]> = toSignal(
    this.client.listPrompts().pipe(catchError(() => of([]))),
    { initialValue: [] },
  );

  /**
   * Call a tool and expose the result as a writable signal.
   * Usage:
   *   const result = this.mcp.callTool('my_tool', { query: 'hello' });
   *   // result() is null while loading, McpToolResult when done
   */
  callTool(name: string, args: Record<string, unknown> = {}): Signal<McpToolResult | null> {
    const result = signal<McpToolResult | null>(null);
    this.client
      .callTool(name, args)
      .pipe(catchError(() => of(null)))
      .subscribe((r) => result.set(r));
    return result.asReadonly();
  }
}
