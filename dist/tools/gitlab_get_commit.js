import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_get_commit = {
    name: 'gitlab_get_commit',
    description: 'Get full commit details including diff. Extracts Jira ticket numbers from commit message.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: {
                type: 'string',
                description: 'Project ID or full path',
            },
            sha: {
                type: 'string',
                description: 'Commit SHA (full or short)',
            },
            includeDiff: {
                type: 'boolean',
                description: 'Include file diffs (default: false)',
            },
        },
        required: ['projectId', 'sha'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const projectId = args.projectId;
            const sha = args.sha;
            const includeDiff = args.includeDiff || false;
            const commit = await client.getCommit(projectId, sha);
            const result = {
                sha: commit.id,
                shortSha: commit.short_id,
                title: commit.title,
                message: commit.message,
                author: {
                    name: commit.author_name,
                    email: commit.author_email,
                    date: commit.authored_date,
                },
                committer: {
                    name: commit.committer_name,
                    email: commit.committer_email,
                    date: commit.committed_date,
                },
                jiraTickets: commit.jiraTickets || [],
                parentIds: commit.parent_ids,
                webUrl: commit.web_url,
            };
            if (commit.stats) {
                result.stats = {
                    additions: commit.stats.additions,
                    deletions: commit.stats.deletions,
                    total: commit.stats.total,
                };
            }
            if (commit.last_pipeline) {
                result.lastPipeline = {
                    id: commit.last_pipeline.id,
                    status: commit.last_pipeline.status,
                    ref: commit.last_pipeline.ref,
                };
            }
            if (includeDiff) {
                const diffs = await client.getCommitDiff(projectId, sha);
                result.files = diffs.map(d => ({
                    oldPath: d.old_path,
                    newPath: d.new_path,
                    newFile: d.new_file,
                    renamedFile: d.renamed_file,
                    deletedFile: d.deleted_file,
                    diff: d.diff.slice(0, 3000) + (d.diff.length > 3000 ? '\n...(truncated)' : ''),
                }));
                result.filesChanged = diffs.length;
            }
            return formatSuccess(result);
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_get_commit.js.map