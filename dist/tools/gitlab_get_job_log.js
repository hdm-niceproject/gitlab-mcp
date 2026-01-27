import { getClient, formatError } from './shared.js';
export const gitlab_get_job_log = {
    name: 'gitlab_get_job_log',
    description: 'Get the log output from a CI/CD job.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: {
                type: 'string',
                description: 'Project ID or full path',
            },
            jobId: {
                type: 'number',
                description: 'Job ID',
            },
            tail: {
                type: 'number',
                description: 'Return only last N lines (default: all)',
            },
            maxLength: {
                type: 'number',
                description: 'Maximum characters to return (default: 50000)',
            },
        },
        required: ['projectId', 'jobId'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const projectId = args.projectId;
            const jobId = args.jobId;
            const tail = args.tail;
            const maxLength = args.maxLength || 50000;
            let log = await client.getJobLog(projectId, jobId);
            // Apply tail if specified
            if (tail && tail > 0) {
                const lines = log.split('\n');
                log = lines.slice(-tail).join('\n');
            }
            // Truncate if too long
            const isTruncated = log.length > maxLength;
            if (isTruncated) {
                log = log.slice(-maxLength);
            }
            return {
                content: [{
                        type: 'text',
                        text: JSON.stringify({
                            jobId,
                            logLength: log.length,
                            truncated: isTruncated,
                            log,
                        }, null, 2),
                    }],
            };
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_get_job_log.js.map