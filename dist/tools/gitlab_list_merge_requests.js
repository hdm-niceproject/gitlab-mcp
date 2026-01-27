import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_list_merge_requests = {
    name: 'gitlab_list_merge_requests',
    description: 'List merge requests for a GitLab project.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: {
                type: 'string',
                description: 'Project ID or full path',
            },
            state: {
                type: 'string',
                description: 'Filter by state: opened, closed, merged, all (default: opened)',
            },
            targetBranch: {
                type: 'string',
                description: 'Filter by target branch',
            },
            sourceBranch: {
                type: 'string',
                description: 'Filter by source branch',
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
            const state = args.state || 'opened';
            const targetBranch = args.targetBranch;
            const sourceBranch = args.sourceBranch;
            const maxResults = args.maxResults || 20;
            const mergeRequests = await client.listMergeRequests(projectId, {
                state,
                targetBranch,
                sourceBranch,
                limit: maxResults,
            });
            return formatSuccess({
                resultsFound: mergeRequests.length,
                state,
                mergeRequests: mergeRequests.map(mr => ({
                    iid: mr.iid,
                    title: mr.title,
                    state: mr.state,
                    draft: mr.draft,
                    sourceBranch: mr.source_branch,
                    targetBranch: mr.target_branch,
                    author: mr.author?.name || mr.author?.username,
                    mergeStatus: mr.merge_status,
                    hasConflicts: mr.has_conflicts,
                    labels: mr.labels,
                    createdAt: mr.created_at,
                    updatedAt: mr.updated_at,
                    mergedAt: mr.merged_at,
                    webUrl: mr.web_url,
                })),
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_list_merge_requests.js.map