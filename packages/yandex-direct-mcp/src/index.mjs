#!/usr/bin/env node

import { createRequire } from 'node:module';
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createClient } from './client.mjs';
import { registerAccountTools } from './tools/account.mjs';
import { registerAdGroupTools } from './tools/adgroups.mjs';
import { registerAdTools } from './tools/ads.mjs';
import { registerCampaignTools } from './tools/campaigns.mjs';
import { registerImageTools } from './tools/images.mjs';
import { registerKeywordTools } from './tools/keywords.mjs';
import { registerReportTools } from './tools/reports.mjs';

// Reported to MCP clients; read from package.json so it can't drift from releases.
const { version } = createRequire(import.meta.url)('../package.json');

// Handle CLI commands
const command = process.argv[2];
if (command === 'auth') {
  const { runAuth } = await import('./auth.mjs');
  await runAuth();
} else {
  await runServer();
}

async function runServer() {
  const client = createClient();

  function createServer() {
    const server = new McpServer({ name: 'yandex-direct', version });
    registerCampaignTools(server, client);
    registerAdGroupTools(server, client);
    registerAdTools(server, client);
    registerImageTools(server, client);
    registerKeywordTools(server, client);
    registerReportTools(server, client);
    registerAccountTools(server, client);
    return server;
  }

  // serveStdio picks the protocol era per connection: it answers the 2026-07-28
  // `server/discover` probe (needed by clients that share one server process
  // between directories, e.g. OpenCode `pool: true`) and still serves 2025-era clients.
  serveStdio(createServer);

  const env = client.live ? 'LIVE (real money)' : 'SANDBOX';
  console.error(`yandex-direct-mcp running on stdio — ${env}`);
}
