import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_fork_project = {
    name: 'gitlab_fork_project',
    description: 'Fork a GitLab project to a different namespace. Creates a copy of the repository.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: {
                type: 'string',
                description: 'Source project ID (numeric) or full path (e.g., "group/subgroup/project")',
            },
            namespace: {
                type: 'string',
                description: 'Target namespace path to fork into (e.g., "NiceProjectQA")',
            },
            name: {
                type: 'string',
                description: 'New project name (optional, defaults to source project name)',
            },
            path: {
                type: 'string',
                description: 'New project path/slug (optional, defaults to source project path)',
            },
        },
        required: ['projectId'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const projectId = args.projectId;
            const namespace = args.namespace;
            const name = args.name;
            const path = args.path;
            const forkedProject = await client.forkProject(projectId, {
                namespace,
                name,
                path,
            });
            return formatSuccess({
                message: 'Project forked successfully',
                forkedProject: {
                    id: forkedProject.id,
                    name: forkedProject.name,
                    fullPath: forkedProject.path_with_namespace,
                    webUrl: forkedProject.web_url,
                    defaultBranch: forkedProject.default_branch,
                    visibility: forkedProject.visibility,
                },
                sourceProject: projectId,
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_fork_project.js.map