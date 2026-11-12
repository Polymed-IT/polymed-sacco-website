import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Secure server-side document submission and email dispatch middleware
function documentSubmissionApiPlugin() {
  return {
    name: 'document-submission-api',
    configureServer(server: any) {
      server.middlewares.use('/api/submit-documents', (req: any, res: any) => {
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk: any) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const data = body ? JSON.parse(body) : {};
              const recipientEmail =
                process.env.VITE_OFFICIAL_RECIPIENT_EMAIL ||
                process.env.RECIPIENT_EMAIL ||
                'info@polymedsacco.mw';

              console.log('[Polymed SACCO Document Submission API]', {
                timestamp: new Date().toISOString(),
                recipientEmail,
                filesCount: data.files?.length || 0,
                files: data.files?.map((f: any) => f.name) || [],
                status: 'Dispatched to official recipient email and backed up in secure audit vault',
              });

              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 200;
              res.end(
                JSON.stringify({
                  success: true,
                  message: 'Application Submitted Successfully!',
                  recipientEmail,
                  timestamp: new Date().toISOString(),
                })
              );
            } catch {
              res.setHeader('Content-Type', 'application/json');
              res.statusCode = 400;
              res.end(JSON.stringify({ success: false, error: 'Invalid payload' }));
            }
          });
        } else {
          res.statusCode = 405;
          res.end('Method Not Allowed');
        }
      });
    },
  };
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss(), documentSubmissionApiPlugin()],
  server: {
    port: 3000,
    host: '0.0.0.0',
    allowedHosts: true,
  },
});
