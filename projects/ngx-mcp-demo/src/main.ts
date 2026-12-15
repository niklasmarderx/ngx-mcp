import { bootstrapApplication } from '@angular/platform-browser';
import { provideMcpClient } from '@niklasmarder/ngx-mcp';
import { AppComponent } from './app/app.component';

bootstrapApplication(AppComponent, {
  providers: [
    provideMcpClient({
      serverUrl: 'http://localhost:3000/mcp',
    }),
  ],
}).catch(console.error);
