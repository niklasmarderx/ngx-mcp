import { Component, inject } from '@angular/core';
import { AsyncPipe, JsonPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { McpClientService, McpTool } from '@niklascoding/ngx-mcp';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [AsyncPipe, JsonPipe, FormsModule],
  template: `
    <div class="shell">
      <header>
        <h1>ngx-mcp demo</h1>
        <span class="badge">{{ (tools$ | async)?.length ?? 0 }} tools</span>
      </header>

      <section>
        <h2>Available Tools</h2>
        <ul class="tool-list">
          @for (tool of tools$ | async; track tool.name) {
            <li class="tool-card" [class.selected]="selectedTool?.name === tool.name"
                (click)="selectTool(tool)">
              <span class="tool-name">{{ tool.name }}</span>
              <span class="tool-desc">{{ tool.description }}</span>
            </li>
          }
        </ul>
      </section>

      @if (selectedTool) {
        <section>
          <h2>Call: {{ selectedTool.name }}</h2>
          <textarea [(ngModel)]="argsJson" rows="4" placeholder='{ "key": "value" }'></textarea>
          <button (click)="callTool()">Run tool</button>
        </section>
      }

      @if (result !== null) {
        <section>
          <h2>Result</h2>
          <pre>{{ result | json }}</pre>
        </section>
      }
    </div>
  `,
  styles: [`
    .shell { max-width: 760px; margin: 2rem auto; padding: 0 1rem; }
    header { display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem; }
    h1 { margin: 0; font-size: 1.4rem; }
    .badge { background: #2563eb; color: #fff; border-radius: 100px; padding: .2rem .7rem; font-size: .8rem; }
    .tool-list { list-style: none; padding: 0; display: flex; flex-direction: column; gap: .5rem; }
    .tool-card { padding: .75rem 1rem; border: 1px solid #2d3748; border-radius: 8px; cursor: pointer; transition: border-color .15s; }
    .tool-card:hover, .tool-card.selected { border-color: #2563eb; }
    .tool-name { display: block; font-weight: 600; margin-bottom: .2rem; }
    .tool-desc { font-size: .85rem; color: #94a3b8; }
    textarea { width: 100%; background: #1a1f2e; border: 1px solid #2d3748; color: #e2e8f0; border-radius: 6px; padding: .5rem; font-family: monospace; box-sizing: border-box; }
    button { margin-top: .5rem; padding: .5rem 1.25rem; background: #2563eb; color: #fff; border: none; border-radius: 6px; cursor: pointer; }
    pre { background: #1a1f2e; padding: 1rem; border-radius: 8px; overflow: auto; font-size: .85rem; }
    h2 { font-size: 1rem; color: #94a3b8; text-transform: uppercase; letter-spacing: .05em; margin-bottom: 1rem; }
    section { margin-bottom: 2rem; }
  `],
})
export class AppComponent {
  private mcp = inject(McpClientService);

  tools$ = this.mcp.listTools();
  selectedTool: McpTool | null = null;
  argsJson = '{}';
  result: unknown = null;

  selectTool(tool: McpTool): void {
    this.selectedTool = tool;
    this.argsJson = '{}';
    this.result = null;
  }

  callTool(): void {
    if (!this.selectedTool) return;
    let args: Record<string, unknown> = {};
    try { args = JSON.parse(this.argsJson); } catch { return; }
    this.mcp.callTool(this.selectedTool.name, args).subscribe((r) => (this.result = r));
  }
}
