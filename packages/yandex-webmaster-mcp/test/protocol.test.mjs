import { afterAll, describe, expect, test } from 'bun:test';
import { fileURLToPath } from 'node:url';
import { Client } from '@modelcontextprotocol/client';
import { StdioClientTransport } from '@modelcontextprotocol/client/stdio';

const SERVER = fileURLToPath(new URL('../src/index.mjs', import.meta.url));
const TOOL_COUNT = 34;

const clients = [];

async function connect(clientOptions) {
  const env = Object.fromEntries(Object.entries(process.env).filter(([, value]) => typeof value === 'string'));
  const client = new Client({ name: 'protocol-test', version: '1.0.0' }, clientOptions);
  const transport = new StdioClientTransport({
    command: process.execPath,
    args: [SERVER],
    env: { ...env, ...{ YANDEX_WEBMASTER_TOKEN: 'test-token' } },
  });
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
    expect(tools).toHaveLength(TOOL_COUNT);
  }, 20000);

  test('still serves 2025-era clients with the same tools', async () => {
    const modern = await connect({ versionNegotiation: { mode: { pin: '2026-07-28' } } });
    const legacy = await connect({});

    expect(legacy.getProtocolEra()).toBe('legacy');
    const names = async (client) => (await client.listTools()).tools.map((tool) => tool.name).sort();
    expect(await names(legacy)).toEqual(await names(modern));
  }, 20000);
});
