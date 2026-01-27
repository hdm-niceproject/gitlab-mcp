import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_search_code = {
    name: 'gitlab_search_code',
    description: 'Search for code in a GitLab project or globally.',
    inputSchema: {
        type: 'object',
        properties: {
            search: {
                type: 'string',
                description: 'Search query for code content',
            },
            projectId: {
                type: 'string',
                description: 'Project ID or full path (optional - omit for global search)',
            },
            ref: {
                type: 'string',
                description: 'Branch or tag to search in (for project search only)',
            },
            maxResults: {
                type: 'number',
                description: 'Maximum results (default: 20)',
            },
        },
        required: ['search'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const search = args.search;
            const projectId = args.projectId;
            const ref = args.ref;
            const maxResults = args.maxResults || 20;
            let results;
            if (projectId) {
                results = await client.searchCode(projectId, search, ref);
            }
            else {
                results = await client.searchCodeGlobal(search, maxResults);
            }
            return formatSuccess({
                resultsFound: results.length,
                searchScope: projectId ? `project: ${projectId}` : 'global',
                results: results.slice(0, maxResults).map(r => ({
                    projectId: r.project_id,
                    filename: r.filename,
                    path: r.path,
                    ref: r.ref,
                    startLine: r.startline,
                    data: r.data.slice(0, 500) + (r.data.length > 500 ? '...' : ''),
                })),
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_search_code.js.map