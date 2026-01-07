#!/usr/bin/env npx tsx
/**
 * Viber Setup Wizard
 *
 * A one-time setup utility that serves a local web page to collect
 * configuration values and saves them to .dev.vars
 *
 * Usage: npx tsx scripts/setup-wizard.ts
 * Or:    npm run setup:wizard
 */

import * as http from 'node:http';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';

const PORT = 3333;
const DEV_VARS_PATH = path.join(process.cwd(), '.dev.vars');

// Generate secure random strings
function generateSecret(length: number = 32): string {
    return crypto.randomBytes(length).toString('base64url').slice(0, length);
}

// HTML template for the setup wizard
const HTML_PAGE = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Viber Setup Wizard</title>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #1a1a2e 0%, #16213e 100%);
            min-height: 100vh;
            padding: 40px 20px;
            color: #e4e4e7;
        }
        .container {
            max-width: 700px;
            margin: 0 auto;
        }
        h1 {
            font-size: 2rem;
            margin-bottom: 8px;
            color: #fff;
        }
        .subtitle {
            color: #a1a1aa;
            margin-bottom: 32px;
            font-size: 1.1rem;
        }
        .badge {
            display: inline-block;
            background: #7c3aed;
            color: white;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 0.75rem;
            font-weight: 600;
            margin-bottom: 24px;
        }
        .card {
            background: rgba(255, 255, 255, 0.05);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 16px;
            padding: 32px;
            margin-bottom: 24px;
        }
        .section-title {
            font-size: 1.1rem;
            font-weight: 600;
            margin-bottom: 20px;
            color: #fff;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        .section-title::before {
            content: '';
            width: 4px;
            height: 20px;
            background: #7c3aed;
            border-radius: 2px;
        }
        .form-group {
            margin-bottom: 20px;
        }
        label {
            display: block;
            font-size: 0.875rem;
            font-weight: 500;
            margin-bottom: 6px;
            color: #d4d4d8;
        }
        .required::after {
            content: ' *';
            color: #ef4444;
        }
        input[type="text"],
        input[type="password"] {
            width: 100%;
            padding: 12px 16px;
            background: rgba(0, 0, 0, 0.3);
            border: 1px solid rgba(255, 255, 255, 0.1);
            border-radius: 8px;
            color: #fff;
            font-size: 0.95rem;
            font-family: 'Monaco', 'Menlo', monospace;
            transition: border-color 0.2s, box-shadow 0.2s;
        }
        input:focus {
            outline: none;
            border-color: #7c3aed;
            box-shadow: 0 0 0 3px rgba(124, 58, 237, 0.2);
        }
        input::placeholder {
            color: #52525b;
        }
        .hint {
            font-size: 0.8rem;
            color: #71717a;
            margin-top: 4px;
        }
        .auto-generated {
            display: flex;
            gap: 8px;
            align-items: center;
        }
        .auto-generated input {
            flex: 1;
        }
        .btn-generate {
            padding: 12px 16px;
            background: rgba(124, 58, 237, 0.2);
            border: 1px solid #7c3aed;
            border-radius: 8px;
            color: #a78bfa;
            cursor: pointer;
            font-size: 0.875rem;
            white-space: nowrap;
            transition: background 0.2s;
        }
        .btn-generate:hover {
            background: rgba(124, 58, 237, 0.3);
        }
        .btn-submit {
            width: 100%;
            padding: 16px 24px;
            background: linear-gradient(135deg, #7c3aed 0%, #6d28d9 100%);
            border: none;
            border-radius: 12px;
            color: white;
            font-size: 1.1rem;
            font-weight: 600;
            cursor: pointer;
            transition: transform 0.2s, box-shadow 0.2s;
        }
        .btn-submit:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 30px rgba(124, 58, 237, 0.4);
        }
        .btn-submit:disabled {
            opacity: 0.5;
            cursor: not-allowed;
            transform: none;
        }
        .success-overlay {
            display: none;
            position: fixed;
            inset: 0;
            background: rgba(0, 0, 0, 0.9);
            z-index: 1000;
            justify-content: center;
            align-items: center;
        }
        .success-box {
            background: #1a1a2e;
            border: 1px solid #22c55e;
            border-radius: 16px;
            padding: 48px;
            text-align: center;
            max-width: 500px;
        }
        .success-icon {
            width: 80px;
            height: 80px;
            background: rgba(34, 197, 94, 0.2);
            border-radius: 50%;
            display: flex;
            align-items: center;
            justify-content: center;
            margin: 0 auto 24px;
            font-size: 40px;
        }
        .success-title {
            font-size: 1.5rem;
            font-weight: 600;
            margin-bottom: 12px;
            color: #22c55e;
        }
        .success-message {
            color: #a1a1aa;
            margin-bottom: 24px;
            line-height: 1.6;
        }
        .code-block {
            background: rgba(0, 0, 0, 0.3);
            padding: 16px;
            border-radius: 8px;
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 0.9rem;
            color: #a78bfa;
        }
        .warning {
            background: rgba(234, 179, 8, 0.1);
            border: 1px solid rgba(234, 179, 8, 0.3);
            border-radius: 8px;
            padding: 12px 16px;
            margin-bottom: 24px;
            font-size: 0.875rem;
            color: #fbbf24;
        }
        .toggle-visibility {
            position: absolute;
            right: 12px;
            top: 50%;
            transform: translateY(-50%);
            background: none;
            border: none;
            color: #71717a;
            cursor: pointer;
            padding: 4px;
        }
        .input-wrapper {
            position: relative;
        }
        .input-wrapper input {
            padding-right: 44px;
        }
    </style>
</head>
<body>
    <div class="container">
        <span class="badge">Claude-Powered</span>
        <h1>Viber Setup Wizard</h1>
        <p class="subtitle">Configure your environment to run Viber locally with Claude AI</p>

        <form id="setupForm">
            <!-- Required: Anthropic API Key -->
            <div class="card">
                <h2 class="section-title">AI Configuration</h2>
                <div class="warning">
                    Your API key is stored locally in .dev.vars and never transmitted elsewhere.
                </div>
                <div class="form-group">
                    <label class="required" for="anthropic_api_key">Anthropic API Key</label>
                    <div class="input-wrapper">
                        <input type="password" id="anthropic_api_key" name="ANTHROPIC_API_KEY"
                               placeholder="sk-ant-api03-..." required>
                        <button type="button" class="toggle-visibility" onclick="toggleVisibility('anthropic_api_key')">
                            Show
                        </button>
                    </div>
                    <p class="hint">Get your key from <a href="https://console.anthropic.com/settings/keys" target="_blank" style="color: #a78bfa;">console.anthropic.com</a></p>
                </div>
            </div>

            <!-- Cloudflare Configuration -->
            <div class="card">
                <h2 class="section-title">Cloudflare Configuration</h2>
                <div class="form-group">
                    <label class="required" for="cloudflare_account_id">Cloudflare Account ID</label>
                    <input type="text" id="cloudflare_account_id" name="CLOUDFLARE_ACCOUNT_ID"
                           placeholder="Your Cloudflare account ID" required>
                    <p class="hint">Found in Cloudflare dashboard URL or account settings</p>
                </div>
                <div class="form-group">
                    <label class="required" for="cloudflare_api_token">Cloudflare API Token</label>
                    <div class="input-wrapper">
                        <input type="password" id="cloudflare_api_token" name="CLOUDFLARE_API_TOKEN"
                               placeholder="Your API token with Workers permissions" required>
                        <button type="button" class="toggle-visibility" onclick="toggleVisibility('cloudflare_api_token')">
                            Show
                        </button>
                    </div>
                </div>
                <div class="form-group">
                    <label class="required" for="custom_domain">Custom Domain</label>
                    <input type="text" id="custom_domain" name="CUSTOM_DOMAIN"
                           placeholder="e.g., viber.example.com" required>
                    <p class="hint">The domain where Viber will be accessible</p>
                </div>
            </div>

            <!-- Security Secrets (Auto-generated) -->
            <div class="card">
                <h2 class="section-title">Security Secrets</h2>
                <p class="hint" style="margin-bottom: 16px;">These are auto-generated secure random strings. Click "Generate" to create new ones.</p>

                <div class="form-group">
                    <label class="required" for="jwt_secret">JWT Secret</label>
                    <div class="auto-generated">
                        <input type="text" id="jwt_secret" name="JWT_SECRET"
                               placeholder="Click Generate" required>
                        <button type="button" class="btn-generate" onclick="generateField('jwt_secret')">Generate</button>
                    </div>
                </div>
                <div class="form-group">
                    <label class="required" for="webhook_secret">Webhook Secret</label>
                    <div class="auto-generated">
                        <input type="text" id="webhook_secret" name="WEBHOOK_SECRET"
                               placeholder="Click Generate" required>
                        <button type="button" class="btn-generate" onclick="generateField('webhook_secret')">Generate</button>
                    </div>
                </div>
                <div class="form-group">
                    <label class="required" for="secrets_encryption_key">Secrets Encryption Key</label>
                    <div class="auto-generated">
                        <input type="text" id="secrets_encryption_key" name="SECRETS_ENCRYPTION_KEY"
                               placeholder="Click Generate" required>
                        <button type="button" class="btn-generate" onclick="generateField('secrets_encryption_key')">Generate</button>
                    </div>
                </div>
                <button type="button" class="btn-generate" style="width: 100%; margin-top: 8px;" onclick="generateAllSecrets()">
                    Generate All Secrets
                </button>
            </div>

            <!-- Optional: OAuth Configuration -->
            <div class="card">
                <h2 class="section-title">OAuth (Optional)</h2>
                <p class="hint" style="margin-bottom: 16px;">Configure OAuth providers for user authentication. Leave empty to skip.</p>

                <div class="form-group">
                    <label for="github_client_id">GitHub Client ID</label>
                    <input type="text" id="github_client_id" name="GITHUB_CLIENT_ID" placeholder="Optional">
                </div>
                <div class="form-group">
                    <label for="github_client_secret">GitHub Client Secret</label>
                    <div class="input-wrapper">
                        <input type="password" id="github_client_secret" name="GITHUB_CLIENT_SECRET" placeholder="Optional">
                        <button type="button" class="toggle-visibility" onclick="toggleVisibility('github_client_secret')">Show</button>
                    </div>
                </div>
                <div class="form-group">
                    <label for="google_client_id">Google Client ID</label>
                    <input type="text" id="google_client_id" name="GOOGLE_CLIENT_ID" placeholder="Optional">
                </div>
                <div class="form-group">
                    <label for="google_client_secret">Google Client Secret</label>
                    <div class="input-wrapper">
                        <input type="password" id="google_client_secret" name="GOOGLE_CLIENT_SECRET" placeholder="Optional">
                        <button type="button" class="toggle-visibility" onclick="toggleVisibility('google_client_secret')">Show</button>
                    </div>
                </div>
            </div>

            <!-- Optional: AI Gateway -->
            <div class="card">
                <h2 class="section-title">Cloudflare AI Gateway (Optional)</h2>
                <p class="hint" style="margin-bottom: 16px;">Configure AI Gateway for request logging, caching, and rate limiting.</p>

                <div class="form-group">
                    <label for="cloudflare_ai_gateway_url">AI Gateway URL</label>
                    <input type="text" id="cloudflare_ai_gateway_url" name="CLOUDFLARE_AI_GATEWAY_URL"
                           placeholder="https://gateway.ai.cloudflare.com/v1/...">
                </div>
                <div class="form-group">
                    <label for="cloudflare_ai_gateway_token">AI Gateway Token</label>
                    <div class="input-wrapper">
                        <input type="password" id="cloudflare_ai_gateway_token" name="CLOUDFLARE_AI_GATEWAY_TOKEN" placeholder="Optional">
                        <button type="button" class="toggle-visibility" onclick="toggleVisibility('cloudflare_ai_gateway_token')">Show</button>
                    </div>
                </div>
            </div>

            <button type="submit" class="btn-submit" id="submitBtn">
                Save Configuration & Start Viber
            </button>
        </form>
    </div>

    <!-- Success Overlay -->
    <div class="success-overlay" id="successOverlay">
        <div class="success-box">
            <div class="success-icon">&#10003;</div>
            <h2 class="success-title">Setup Complete!</h2>
            <p class="success-message">
                Your configuration has been saved to <strong>.dev.vars</strong>.<br>
                This setup wizard will now terminate.
            </p>
            <p class="success-message">Start Viber with:</p>
            <div class="code-block">npm run dev</div>
        </div>
    </div>

    <script>
        // Generate a random base64url string
        function generateRandomString(length = 32) {
            const array = new Uint8Array(length);
            crypto.getRandomValues(array);
            return btoa(String.fromCharCode(...array))
                .replace(/\+/g, '-')
                .replace(/\//g, '_')
                .replace(/=/g, '')
                .slice(0, length);
        }

        function generateField(fieldId) {
            document.getElementById(fieldId).value = generateRandomString(32);
        }

        function generateAllSecrets() {
            generateField('jwt_secret');
            generateField('webhook_secret');
            generateField('secrets_encryption_key');
        }

        function toggleVisibility(fieldId) {
            const input = document.getElementById(fieldId);
            const btn = input.nextElementSibling;
            if (input.type === 'password') {
                input.type = 'text';
                btn.textContent = 'Hide';
            } else {
                input.type = 'password';
                btn.textContent = 'Show';
            }
        }

        // Auto-generate secrets on page load
        window.addEventListener('load', generateAllSecrets);

        // Form submission
        document.getElementById('setupForm').addEventListener('submit', async (e) => {
            e.preventDefault();

            const btn = document.getElementById('submitBtn');
            btn.disabled = true;
            btn.textContent = 'Saving...';

            const formData = new FormData(e.target);
            const config = {};

            for (const [key, value] of formData.entries()) {
                if (value.trim()) {
                    config[key] = value.trim();
                }
            }

            try {
                const response = await fetch('/save', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(config)
                });

                if (response.ok) {
                    document.getElementById('successOverlay').style.display = 'flex';
                    // Server will terminate after this
                } else {
                    const error = await response.text();
                    alert('Error saving configuration: ' + error);
                    btn.disabled = false;
                    btn.textContent = 'Save Configuration & Start Viber';
                }
            } catch (error) {
                alert('Error: ' + error.message);
                btn.disabled = false;
                btn.textContent = 'Save Configuration & Start Viber';
            }
        });
    </script>
</body>
</html>
`;

// Create the HTTP server
const server = http.createServer((req, res) => {
    // CORS headers for local development
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        res.end();
        return;
    }

    // Serve the HTML page
    if (req.method === 'GET' && (req.url === '/' || req.url === '/index.html')) {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(HTML_PAGE);
        return;
    }

    // Handle configuration save
    if (req.method === 'POST' && req.url === '/save') {
        let body = '';

        req.on('data', chunk => {
            body += chunk.toString();
        });

        req.on('end', () => {
            try {
                const config = JSON.parse(body);

                // Build .dev.vars content
                let devVarsContent = `# Viber Development Configuration\n`;
                devVarsContent += `# Generated by setup wizard on ${new Date().toISOString()}\n`;
                devVarsContent += `# WARNING: Do not commit this file to version control!\n\n`;

                // Required fields
                devVarsContent += `# === AI Configuration (Claude-only) ===\n`;
                devVarsContent += `ANTHROPIC_API_KEY="${config.ANTHROPIC_API_KEY || ''}"\n\n`;

                devVarsContent += `# === Cloudflare Configuration ===\n`;
                devVarsContent += `CLOUDFLARE_ACCOUNT_ID="${config.CLOUDFLARE_ACCOUNT_ID || ''}"\n`;
                devVarsContent += `CLOUDFLARE_API_TOKEN="${config.CLOUDFLARE_API_TOKEN || ''}"\n`;
                devVarsContent += `CUSTOM_DOMAIN="${config.CUSTOM_DOMAIN || ''}"\n\n`;

                devVarsContent += `# === Security Secrets ===\n`;
                devVarsContent += `JWT_SECRET="${config.JWT_SECRET || ''}"\n`;
                devVarsContent += `WEBHOOK_SECRET="${config.WEBHOOK_SECRET || ''}"\n`;
                devVarsContent += `SECRETS_ENCRYPTION_KEY="${config.SECRETS_ENCRYPTION_KEY || ''}"\n\n`;

                // Optional OAuth
                if (config.GITHUB_CLIENT_ID || config.GITHUB_CLIENT_SECRET) {
                    devVarsContent += `# === GitHub OAuth ===\n`;
                    devVarsContent += `GITHUB_CLIENT_ID="${config.GITHUB_CLIENT_ID || ''}"\n`;
                    devVarsContent += `GITHUB_CLIENT_SECRET="${config.GITHUB_CLIENT_SECRET || ''}"\n\n`;
                }

                if (config.GOOGLE_CLIENT_ID || config.GOOGLE_CLIENT_SECRET) {
                    devVarsContent += `# === Google OAuth ===\n`;
                    devVarsContent += `GOOGLE_CLIENT_ID="${config.GOOGLE_CLIENT_ID || ''}"\n`;
                    devVarsContent += `GOOGLE_CLIENT_SECRET="${config.GOOGLE_CLIENT_SECRET || ''}"\n\n`;
                }

                // Optional AI Gateway
                if (config.CLOUDFLARE_AI_GATEWAY_URL || config.CLOUDFLARE_AI_GATEWAY_TOKEN) {
                    devVarsContent += `# === Cloudflare AI Gateway ===\n`;
                    devVarsContent += `CLOUDFLARE_AI_GATEWAY_URL="${config.CLOUDFLARE_AI_GATEWAY_URL || ''}"\n`;
                    devVarsContent += `CLOUDFLARE_AI_GATEWAY_TOKEN="${config.CLOUDFLARE_AI_GATEWAY_TOKEN || ''}"\n\n`;
                }

                // Default values
                devVarsContent += `# === Default Values ===\n`;
                devVarsContent += `ENVIRONMENT="development"\n`;
                devVarsContent += `MAX_SANDBOX_INSTANCES="10"\n`;
                devVarsContent += `SANDBOX_INSTANCE_TYPE="standard-3"\n`;

                // Write to .dev.vars
                fs.writeFileSync(DEV_VARS_PATH, devVarsContent, 'utf-8');

                console.log('\n[Setup Wizard] Configuration saved to .dev.vars');
                console.log('[Setup Wizard] Terminating setup wizard...\n');

                res.writeHead(200, { 'Content-Type': 'application/json' });
                res.end(JSON.stringify({ success: true }));

                // Terminate the server after a short delay
                setTimeout(() => {
                    console.log('========================================');
                    console.log('  Setup complete! Run: npm run dev');
                    console.log('========================================\n');
                    server.close();
                    process.exit(0);
                }, 1000);

            } catch (error) {
                console.error('[Setup Wizard] Error:', error);
                res.writeHead(500, { 'Content-Type': 'text/plain' });
                res.end('Error saving configuration: ' + (error as Error).message);
            }
        });
        return;
    }

    // 404 for other routes
    res.writeHead(404, { 'Content-Type': 'text/plain' });
    res.end('Not Found');
});

// Check if .dev.vars already exists
if (fs.existsSync(DEV_VARS_PATH)) {
    console.log('\n[Setup Wizard] .dev.vars already exists!');
    console.log('[Setup Wizard] Delete it first if you want to reconfigure.\n');
    console.log('  rm .dev.vars && npm run setup:wizard\n');
    process.exit(1);
}

// Start the server
server.listen(PORT, () => {
    console.log('\n========================================');
    console.log('       Viber Setup Wizard');
    console.log('========================================');
    console.log(`\n  Open in your browser:`);
    console.log(`  http://localhost:${PORT}\n`);
    console.log('  This wizard will terminate after');
    console.log('  you save your configuration.\n');
    console.log('========================================\n');

    // Try to open browser automatically
    const url = `http://localhost:${PORT}`;
    const { exec } = require('child_process');

    const platform = process.platform;
    let command: string;

    if (platform === 'darwin') {
        command = `open "${url}"`;
    } else if (platform === 'win32') {
        command = `start "${url}"`;
    } else {
        command = `xdg-open "${url}"`;
    }

    exec(command, (error: Error | null) => {
        if (error) {
            console.log('  Could not open browser automatically.');
            console.log(`  Please open ${url} manually.\n`);
        }
    });
});
