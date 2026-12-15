# ngx-mcp

> Angular client for the [Model Context Protocol](https://modelcontextprotocol.io) — connect Angular apps to any MCP server with Observables and Signals.

[![npm](https://img.shields.io/npm/v/@niklascoding/ngx-mcp)](https://www.npmjs.com/package/@niklascoding/ngx-mcp)
[![CI](https://github.com/niklasmarderx/ngx-mcp/actions/workflows/ci.yml/badge.svg)](https://github.com/niklasmarderx/ngx-mcp/actions)

## Why

The official `@modelcontextprotocol/sdk` works in the browser, but it's Promise-based with no Angular DI, no Observables, and no Signals. `ngx-mcp` wraps it with Angular idioms so you can use MCP tools, resources and prompts as first-class Angular citizens.

## Install

```bash
npm install @niklascoding/ngx-mcp @modelcontextprotocol/sdk
```

## Quick Start

**1. Configure the client** (`main.ts`):

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { provideMcpClient } from '@niklascoding/ngx-mcp';

bootstrapApplication(AppComponent, {
  providers: [
    provideMcpClient({ serverUrl: 'http://localhost:8080/mcp' })
  ]
});
```

**2. Use `McpClientService`** (Observable API):

```typescript
import { Component, inject } from '@angular/core';
import { McpClientService } from '@niklascoding/ngx-mcp';

@Component({ ... })
export class MyComponent {
  private mcp = inject(McpClientService);

  tools$ = this.mcp.listTools();

  search(query: string) {
    return this.mcp.callTool('search', { query });
  }
}
```

**3. Or use `McpSignalClientService`** (Signals API, Angular 17+):

```typescript
import { Component, inject } from '@angular/core';
import { McpSignalClientService } from '@niklascoding/ngx-mcp';

@Component({
  template: `
    @for (tool of mcp.tools(); track tool.name) {
      <div>{{ tool.name }}</div>
    }
  `
})
export class MyComponent {
  mcp = inject(McpSignalClientService);
}
```

## Configuration

```typescript
provideMcpClient({
  serverUrl: 'http://localhost:8080/mcp',
  transport: 'http-sse',         // 'http-sse' (default) | 'streamable-http'
  autoConnect: false,             // connect lazily on first call (default: true)
  reconnectOnFailure: true,       // auto-reconnect on drop (default: true)
  headers: { Authorization: 'Bearer token' },
  timeoutMs: 30_000,
})
```

## Real-world example

[revscope](https://github.com/niklasmarderx/revscope) — a binary analysis tool — uses `ngx-mcp` to add an **AI Tools** tab to its analysis view. When an MCP server is running locally (e.g. on port 3001), users can invoke MCP tools directly in the UI with the current binary context pre-filled as arguments.

```typescript
// app.config.ts
import { provideMcpClient } from '@niklascoding/ngx-mcp';

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(routes),
    provideHttpClient(),
    provideMcpClient({
      serverUrl: 'http://localhost:3001/mcp',
      autoConnect: false,
    }),
  ],
};
```

## API

### `McpClientService`

| Method | Returns |
|--------|---------|
| `listTools()` | `Observable<McpTool[]>` |
| `callTool(name, args?)` | `Observable<McpToolResult>` |
| `listResources()` | `Observable<McpResource[]>` |
| `readResource(uri)` | `Observable<McpResourceContent>` |
| `listPrompts()` | `Observable<McpPrompt[]>` |
| `getPrompt(name, args?)` | `Observable<McpPromptResult>` |
| `connect()` | `Observable<void>` |
| `serverInfo` | `McpServerInfo \| null` |

### `McpSignalClientService`

| Property / Method | Type |
|---|---|
| `tools` | `Signal<McpTool[]>` |
| `resources` | `Signal<McpResource[]>` |
| `prompts` | `Signal<McpPrompt[]>` |
| `callTool(name, args?)` | `Signal<McpToolResult \| null>` |

## Compatibility

| Angular | Node |
|---------|------|
| 17+ | 18+ |

## License

MIT

## Why

The official `@modelcontextprotocol/sdk` works in the browser, but it's Promise-based with no Angular DI, no Observables, and no Signals. `ngx-mcp` wraps it with Angular idioms so you can use MCP tools, resources and prompts as first-class Angular citizens.

## Install

```bash
npm install ngx-mcp @modelcontextprotocol/sdk
```

## Quick Start

**1. Configure the client** (`main.ts`):

```typescript
import { bootstrapApplication } from '@angular/platform-browser';
import { provideMcpClient } from 'ngx-mcp';

bootstrapApplication(AppComponent, {
  providers: [
    provideMcpClient({ serverUrl: 'http://localhost:8080/mcp' })
  ]
});
```

**2. Use `McpClientService`** (Observable API):

```typescript
import { Component, inject } from '@angular/core';
import { McpClientService } from 'ngx-mcp';

@Component({ ... })
export class MyComponent {
  private mcp = inject(McpClientService);

  tools$ = this.mcp.listTools();

  search(query: string) {
    return this.mcp.callTool('search', { query });
  }
}
```

**3. Or use `McpSignalClientService`** (Signals API, Angular 17+):

```typescript
import { Component, inject } from '@angular/core';
import { McpSignalClientService } from 'ngx-mcp';

@Component({
  template: `
    @for (tool of mcp.tools(); track tool.name) {
      <div>{{ tool.name }}</div>
    }
  `
})
export class MyComponent {
  mcp = inject(McpSignalClientService);
}
```

## Configuration

```typescript
provideMcpClient({
  serverUrl: 'http://localhost:8080/mcp',
  transport: 'http-sse',         // 'http-sse' (default) | 'streamable-http'
  autoConnect: true,              // connect on first call (default: true)
  reconnectOnFailure: true,       // auto-reconnect on drop (default: true)
  headers: { Authorization: 'Bearer token' },
  timeoutMs: 30_000,
})
```

## API

### `McpClientService`

| Method | Returns |
|--------|---------|
| `listTools()` | `Observable<McpTool[]>` |
| `callTool(name, args?)` | `Observable<McpToolResult>` |
| `listResources()` | `Observable<McpResource[]>` |
| `readResource(uri)` | `Observable<McpResourceContent>` |
| `listPrompts()` | `Observable<McpPrompt[]>` |
| `getPrompt(name, args?)` | `Observable<McpPromptResult>` |
| `connect()` | `Observable<void>` |
| `serverInfo` | `McpServerInfo \| null` |

### `McpSignalClientService`

| Property / Method | Type |
|---|---|
| `tools` | `Signal<McpTool[]>` |
| `resources` | `Signal<McpResource[]>` |
| `prompts` | `Signal<McpPrompt[]>` |
| `callTool(name, args?)` | `Signal<McpToolResult \| null>` |

## Compatibility

| Angular | Node |
|---------|------|
| 17+ | 18+ |

## License

MIT
