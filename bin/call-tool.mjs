#!/usr/bin/env node
// Calls one tool of this MCP server from the command line, without a running Claude session.
// The server is started through ~/.claude/mcp/launch.ps1, so the token is read from Windows
// Credential Manager inside the child process and never reaches this script or its output.
//
//   node bin/call-tool.mjs <tool_name> '<json arguments>'
//   node bin/call-tool.mjs gitlab_cancel_pipeline '{"projectId":"group/project","pipelineId":123}'
import { spawn } from 'node:child_process';
import { homedir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const [tool, rawArgs = '{}'] = process.argv.slice(2);
if (!tool) {
    console.error('usage: node bin/call-tool.mjs <tool_name> \'<json arguments>\'');
    process.exit(2);
}

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const launcher = join(homedir(), '.claude', 'mcp', 'launch.ps1');
const server = spawn(
    'powershell',
    [
        '-NoProfile',
        '-ExecutionPolicy',
        'Bypass',
        '-File',
        launcher,
        '-Creds',
        'GITLAB_API_TOKEN=claude-mcp/gitlab',
        'node',
        join(root, 'dist', 'index.js'),
    ],
    { stdio: ['pipe', 'pipe', 'pipe'], env: { ...process.env, GITLAB_BASE_URL: process.env.GITLAB_BASE_URL ?? 'https://gitlab.prinect-lounge.com' } },
);

let out = '';
let err = '';
server.stdout.on('data', (d) => (out += d));
server.stderr.on('data', (d) => (err += d));
const send = (message) => server.stdin.write(JSON.stringify(message) + '\n');

const waitFor = (id, ms) =>
    new Promise((resolveWait, rejectWait) => {
        const started = Date.now();
        const timer = setInterval(() => {
            const hit = out
                .split('\n')
                .filter(Boolean)
                .map((l) => {
                    try {
                        return JSON.parse(l);
                    } catch {
                        return undefined;
                    }
                })
                .find((m) => m?.id === id);
            if (hit) {
                clearInterval(timer);
                resolveWait(hit);
            } else if (Date.now() - started > ms) {
                clearInterval(timer);
                rejectWait(new Error(`no answer to request ${id} within ${ms} ms. stderr: ${err.slice(0, 300)}`));
            }
        }, 100);
    });

try {
    send({ jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'call-tool', version: '1' } } });
    await waitFor(1, 20000);
    send({ jsonrpc: '2.0', method: 'notifications/initialized' });
    send({ jsonrpc: '2.0', id: 2, method: 'tools/call', params: { name: tool, arguments: JSON.parse(rawArgs) } });
    const answer = await waitFor(2, 120000);
    const text = answer.result?.content?.map((c) => c.text).join('\n') ?? JSON.stringify(answer);
    console.log(text);
    process.exitCode = answer.result?.isError || answer.error ? 1 : 0;
} catch (error) {
    console.error(String(error));
    process.exitCode = 1;
} finally {
    server.kill();
}
