import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_get_project = {
    name: 'gitlab_get_project',
    description: 'Get detailed information about a GitLab project.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: {
                type: 'string',
                description: 'Project ID (numeric) or full path (e.g., "group/project")',
            },
        },
        required: ['projectId'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const projectId = args.projectId;
            const project = await client.getProject(projectId);
            return formatSuccess({
                id: project.id,
                name: project.name,
                fullPath: project.path_with_namespace,
                description: project.description,
                webUrl: project.web_url,
                defaultBranch: project.default_branch,
                visibility: project.visibility,
                createdAt: project.created_at,
                lastActivity: project.last_activity_at,
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_get_project.js.map