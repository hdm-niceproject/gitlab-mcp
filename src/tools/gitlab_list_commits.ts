import { getClient, formatSuccess, formatError, type Tool } from './shared.js';

export const gitlab_list_commits: Tool = {
  name: 'gitlab_list_commits',
  description: 'List recent commits for a GitLab project. Automatically extracts Jira ticket numbers (PD-XXXXX) from commit messages.',
  inputSchema: {
    type: 'object',
    properties: {
      projectId: {
        type: 'string',
        description: 'Project ID or full path',
      },
      ref: {
        type: 'string',
        description: 'Branch or tag name (default: default branch)',
      },
      since: {
        type: 'string',
        description: 'Only commits after this date (ISO format: 2024-01-01)',
      },
      until: {
        type: 'string',
        description: 'Only commits before this date (ISO format)',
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
      const projectId = args.projectId as string;
      const ref = args.ref as string | undefined;
      const since = args.since as string | undefined;
      const until = args.until as string | undefined;
      const maxResults = (args.maxResults as number) || 20;

      const commits = await client.listCommits(projectId, {
        ref,
        since,
        until,
        limit: maxResults,
      });

      // Collect all unique Jira tickets
      const allTickets = new Set<string>();
      for (const commit of commits) {
        if (commit.jiraTickets) {
          commit.jiraTickets.forEach(t => allTickets.add(t));
        }
      }

      return formatSuccess({
        resultsFound: commits.length,
        branch: ref || '(default)',
        jiraTicketsFound: [...allTickets].sort(),
        commits: commits.map(c => ({
          sha: c.short_id,
          title: c.title,
          author: c.author_name,
          authoredDate: c.authored_date,
          jiraTickets: c.jiraTickets || [],
          webUrl: c.web_url,
        })),
      });
    } catch (error) {
      return formatError(error);
    }
  },
};
