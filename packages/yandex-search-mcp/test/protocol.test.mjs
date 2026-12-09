import { afterAll, describe, expect, test } from 'bun:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const SERVER = fileURLToPath(new URL('../src/index.mjs', import.meta.url));

function inheritedEnv(extra = {}) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([, value]) => typeof value === 'string'));
  return { ...env, ...extra };
}

function spawnClient(clientOptions, env) {
  const client = new Client({ name: 'protocol-test', version: '1.0.0' }, clientOptions);
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [SERVER],
    env: inheritedEnv(env),
  });
  return { client, transport };
}

const clients = [];

async function connect(clientOptions, env = {}) {
  const { client, transport } = spawnClient(clientOptions, env);
  clients.push(client);
  await client.connect(transport);
  return client;
}

afterAll(async () => {
  await Promise.all(clients.map((client) => client.close().catch(() => {})));
});

describe('protocol eras', () => {
  test('serves the 2026-07-28 era when the client pins it', async () => {
    // OpenCode only shares one server process between directories (`pool: true`)
    // when the connection lands on this revision.
    const client = await connect({ versionNegotiation: { mode: { pin: '2026-07-28' } } });

    expect(client.getProtocolEra()).toBe('modern');
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual(['search']);
  }, 20000);

  test('still serves 2025-era clients through the same entry point', async () => {
    const client = await connect({});

    expect(client.getProtocolEra()).toBe('legacy');
    const { tools } = await client.listTools();
    expect(tools.map((tool) => tool.name)).toEqual(['search']);
  }, 20000);
});

describe('tool surface', () => {
  test('search takes the documented arguments', async () => {
    const client = await connect({ versionNegotiation: { mode: { pin: '2026-07-28' } } });
    const { tools } = await client.listTools();
    const [search] = tools;

    expect(search.inputSchema.required).toEqual(['query']);
    expect(Object.keys(search.inputSchema.properties).sort()).toEqual([
      'familyMode',
      'includeImages',
      'maxResults',
      'page',
      'query',
      'region',
    ]);
  }, 20000);

  test('reports missing credentials as a tool error', async () => {
    const client = await connect(
      { versionNegotiation: { mode: { pin: '2026-07-28' } } },
      { YANDEX_SEARCH_API_KEY: '', YANDEX_FOLDER_ID: '' },
    );

    const result = await client.callTool({ name: 'search', arguments: { query: 'test' } });

    expect(result.isError).toBe(true);
    expect(result.content[0].text).toContain('YANDEX_SEARCH_API_KEY');
  }, 20000);
});
