import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_get_merge_request = {
    name: 'gitlab_get_merge_request',
    description: 'Get detailed information about a merge request including changes.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: {
                type: 'string',
                description: 'Project ID or full path',
            },
            mrIid: {
                type: 'number',
                description: 'Merge request IID (internal ID)',
            },
            includeChanges: {
                type: 'boolean',
                description: 'Include file changes/diffs (default: false)',
            },
        },
        required: ['projectId', 'mrIid'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const projectId = args.projectId;
            const mrIid = args.mrIid;
            const includeChanges = args.includeChanges || false;
            const mr = await client.getMergeRequest(projectId, mrIid);
            const result = {
                iid: mr.iid,
                id: mr.id,
                title: mr.title,
                description: mr.description,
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
                closedAt: mr.closed_at,
                webUrl: mr.web_url,
            };
            if (includeChanges) {
                const changes = await client.getMergeRequestChanges(projectId, mrIid);
                result.changes = changes.map(c => ({
                    oldPath: c.old_path,
                    newPath: c.new_path,
                    newFile: c.new_file,
                    renamedFile: c.renamed_file,
                    deletedFile: c.deleted_file,
                    diff: c.diff.slice(0, 2000) + (c.diff.length > 2000 ? '\n...(truncated)' : ''),
                }));
                result.changesCount = changes.length;
            }
            return formatSuccess(result);
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_get_merge_request.js.map