import { getClient, formatSuccess, formatError, type Tool } from './shared.js';

export const gitlab_fork_project: Tool = {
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
      const projectId = args.projectId as string;
      const namespace = args.namespace as string | undefined;
      const name = args.name as string | undefined;
      const path = args.path as string | undefined;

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
    } catch (error) {
      return formatError(error);
    }
  },
};
