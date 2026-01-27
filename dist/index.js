import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { CallToolRequestSchema, ListToolsRequestSchema, ListResourcesRequestSchema, ReadResourceRequestSchema, } from '@modelcontextprotocol/sdk/types.js';
import { loadConfig, getConfigSource } from './storage/config.js';
import { gitlabTools, initGitLabClient } from './tools/index.js';
const GITLAB_GUIDE = `# GitLab MCP Usage Guide

## Project Search
- Use \`gitlab_search_projects\` to find projects by name
- Use \`gitlab_get_project\` to get detailed project info

## CI/CD Pipelines
1. List recent pipelines: \`gitlab_list_pipelines\`
2. Get pipeline details + jobs: \`gitlab_get_pipeline\`
3. View job logs: \`gitlab_get_job_log\`

## Test Reports
- List test results: \`gitlab_list_test_reports\`
- Get detailed report: \`gitlab_get_test_report\`
  - Use \`showFailedOnly: true\` to focus on failures

## Merge Requests
- List MRs: \`gitlab_list_merge_requests\`
  - Filter by state: opened, closed, merged, all
- Get MR details: \`gitlab_get_merge_request\`
  - Use \`includeChanges: true\` to see diffs

## Commits
- List commits: \`gitlab_list_commits\`
  - Automatically extracts Jira tickets (PD-XXXXX)
- Get commit details: \`gitlab_get_commit\`
  - Use \`includeDiff: true\` to see changes

## Branches
- List branches: \`gitlab_list_branches\`

## Code Search
- Search code: \`gitlab_search_code\`
  - Project-specific or global search

## Jira Integration
Commit messages containing PD-XXXXX or PC-XXXXX patterns are automatically
parsed and the ticket numbers are extracted. Use this to:
- Track which commits relate to which Jira tickets
- Log time in Tempo based on commit activity
`;
async function main() {
    const server = new Server({
        name: 'gitlab-mcp',
        version: '1.0.0',
    }, {
        capabilities: {
            tools: {},
            resources: {},
        },
    });
    // Load configuration
    const configSource = getConfigSource();
    if (configSource === 'none') {
        console.error('GitLab MCP: No config found. Set environment variables:');
        console.error('  GITLAB_BASE_URL, GITLAB_API_TOKEN');
        // Don't exit - let MCP server start but tools will fail with helpful error
    }
    else {
        try {
            const config = loadConfig();
            initGitLabClient(config.gitlab);
            console.error('GitLab MCP: Client initialized from ' + configSource + ' variables');
            console.error('GitLab MCP: Connected to ' + config.gitlab.baseUrl);
        }
        catch (error) {
            console.error('GitLab MCP: Failed to initialize client:', error);
        }
    }
    // Register tool handlers
    server.setRequestHandler(ListToolsRequestSchema, async () => {
        const tools = Object.values(gitlabTools).map((tool) => ({
            name: tool.name,
            description: tool.description,
            inputSchema: tool.inputSchema,
        }));
        return { tools };
    });
    server.setRequestHandler(CallToolRequestSchema, async (request) => {
        const { name, arguments: args } = request.params;
        const tool = gitlabTools[name];
        if (!tool) {
            return {
                content: [{ type: 'text', text: `Unknown tool: ${name}` }],
                isError: true,
            };
        }
        return tool.handler(args || {});
    });
    // Register resource handlers
    server.setRequestHandler(ListResourcesRequestSchema, async () => {
        return {
            resources: [
                {
                    uri: 'gitlab://guide',
                    name: 'GitLab MCP Usage Guide',
                    description: 'Guide for working with GitLab pipelines, MRs, and commits',
                    mimeType: 'text/markdown',
                },
            ],
        };
    });
    server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
        const { uri } = request.params;
        if (uri === 'gitlab://guide') {
            return {
                contents: [
                    {
                        uri,
                        mimeType: 'text/markdown',
                        text: GITLAB_GUIDE,
                    },
                ],
            };
        }
        throw new Error(`Unknown resource: ${uri}`);
    });
    // Start server
    const transport = new StdioServerTransport();
    await server.connect(transport);
    console.error('GitLab MCP server started');
}
main().catch((error) => {
    console.error('Fatal error:', error);
    process.exit(1);
});
//# sourceMappingURL=index.js.map