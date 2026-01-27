import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_list_test_reports = {
    name: 'gitlab_list_test_reports',
    description: 'Get test report summary for recent pipelines.',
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
            maxResults: {
                type: 'number',
                description: 'Maximum pipelines to check (default: 10)',
            },
        },
        required: ['projectId'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const projectId = args.projectId;
            const ref = args.ref;
            const maxResults = args.maxResults || 10;
            // Get recent pipelines
            const pipelines = await client.listPipelines(projectId, { ref, limit: maxResults });
            // Fetch test report summaries for each pipeline
            const reports = await Promise.all(pipelines.map(async (pipeline) => {
                try {
                    const report = await client.getTestReport(projectId, pipeline.id);
                    return {
                        pipelineId: pipeline.id,
                        ref: pipeline.ref,
                        status: pipeline.status,
                        sha: pipeline.sha.slice(0, 8),
                        createdAt: pipeline.created_at,
                        totalTests: report.total_count,
                        passed: report.success_count,
                        failed: report.failed_count,
                        skipped: report.skipped_count,
                        errors: report.error_count,
                        totalTime: `${report.total_time.toFixed(2)}s`,
                        suiteCount: report.test_suites.length,
                    };
                }
                catch {
                    // Pipeline may not have test reports
                    return {
                        pipelineId: pipeline.id,
                        ref: pipeline.ref,
                        status: pipeline.status,
                        sha: pipeline.sha.slice(0, 8),
                        createdAt: pipeline.created_at,
                        testReport: 'not available',
                    };
                }
            }));
            return formatSuccess({
                pipelinesChecked: pipelines.length,
                reports,
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_list_test_reports.js.map