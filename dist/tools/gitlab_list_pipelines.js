import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_list_pipelines = {
    name: 'gitlab_list_pipelines',
    description: 'List CI/CD pipelines for a GitLab project.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: {
                type: 'string',
                description: 'Project ID or full path',
            },
            ref: {
                type: 'string',
                description: 'Filter by branch/tag name',
            },
            status: {
                type: 'string',
                description: 'Filter by status: running, pending, success, failed, canceled, skipped, manual',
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
            const ref = args.ref;
            const status = args.status;
            const maxResults = args.maxResults || 20;
            const pipelines = await client.listPipelines(projectId, { ref, status, limit: maxResults });
            return formatSuccess({
                resultsFound: pipelines.length,
                pipelines: pipelines.map(p => ({
                    id: p.id,
                    iid: p.iid,
                    status: p.status,
                    ref: p.ref,
                    sha: p.sha.slice(0, 8),
                    source: p.source,
                    createdAt: p.created_at,
                    webUrl: p.web_url,
                    user: p.user?.name || p.user?.username,
                })),
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_list_pipelines.js.map