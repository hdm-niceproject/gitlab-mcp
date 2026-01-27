import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_search_projects = {
    name: 'gitlab_search_projects',
    description: 'Search for GitLab projects by name or description.',
    inputSchema: {
        type: 'object',
        properties: {
            search: {
                type: 'string',
                description: 'Search query for project name/description',
            },
            maxResults: {
                type: 'number',
                description: 'Maximum results (default: 20, max: 100)',
            },
        },
        required: [],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const search = args.search;
            const maxResults = args.maxResults || 20;
            const projects = await client.searchProjects(search, maxResults);
            return formatSuccess({
                resultsFound: projects.length,
                projects: projects.map(p => ({
                    id: p.id,
                    name: p.name,
                    fullPath: p.path_with_namespace,
                    description: p.description,
                    defaultBranch: p.default_branch,
                    webUrl: p.web_url,
                    lastActivity: p.last_activity_at,
                })),
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_search_projects.js.map