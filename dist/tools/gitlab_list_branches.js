import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_list_branches = {
    name: 'gitlab_list_branches',
    description: 'List branches for a GitLab project.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: {
                type: 'string',
                description: 'Project ID or full path',
            },
            search: {
                type: 'string',
                description: 'Search for branches containing this string',
            },
            maxResults: {
                type: 'number',
                description: 'Maximum results (default: 20)',
            },
        },
        required: ['projectId'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const projectId = args.projectId;
            const search = args.search;
            const maxResults = args.maxResults || 20;
            const branches = await client.listBranches(projectId, { search, limit: maxResults });
            return formatSuccess({
                resultsFound: branches.length,
                branches: branches.map(b => ({
                    name: b.name,
                    default: b.default,
                    merged: b.merged,
                    protected: b.protected,
                    lastCommit: {
                        sha: b.commit.short_id,
                        title: b.commit.title,
                        author: b.commit.author_name,
                        date: b.commit.authored_date,
                    },
                    webUrl: b.web_url,
                })),
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_list_branches.js.map