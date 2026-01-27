import { getClient, formatSuccess, formatError } from './shared.js';
export const gitlab_get_test_report = {
    name: 'gitlab_get_test_report',
    description: 'Get detailed test report for a specific pipeline.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: {
                type: 'string',
                description: 'Project ID or full path',
            },
            pipelineId: {
                type: 'number',
                description: 'Pipeline ID',
            },
            showFailedOnly: {
                type: 'boolean',
                description: 'Only show failed test cases (default: false)',
            },
            maxTestCases: {
                type: 'number',
                description: 'Maximum test cases to return per suite (default: 50)',
            },
        },
        required: ['projectId', 'pipelineId'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const projectId = args.projectId;
            const pipelineId = args.pipelineId;
            const showFailedOnly = args.showFailedOnly || false;
            const maxTestCases = args.maxTestCases || 50;
            const report = await client.getTestReport(projectId, pipelineId);
            return formatSuccess({
                summary: {
                    totalTime: `${report.total_time.toFixed(2)}s`,
                    totalTests: report.total_count,
                    passed: report.success_count,
                    failed: report.failed_count,
                    skipped: report.skipped_count,
                    errors: report.error_count,
                    passRate: report.total_count > 0
                        ? `${((report.success_count / report.total_count) * 100).toFixed(1)}%`
                        : 'N/A',
                },
                testSuites: report.test_suites.map(suite => {
                    let testCases = suite.test_cases;
                    // Filter to failed only if requested
                    if (showFailedOnly) {
                        testCases = testCases.filter(tc => tc.status === 'failed' || tc.status === 'error');
                    }
                    // Limit test cases
                    const truncated = testCases.length > maxTestCases;
                    testCases = testCases.slice(0, maxTestCases);
                    return {
                        name: suite.name,
                        totalTime: `${suite.total_time.toFixed(2)}s`,
                        total: suite.total_count,
                        passed: suite.success_count,
                        failed: suite.failed_count,
                        skipped: suite.skipped_count,
                        errors: suite.error_count,
                        testCases: testCases.map(tc => ({
                            name: tc.name,
                            classname: tc.classname,
                            status: tc.status,
                            executionTime: tc.execution_time ? `${tc.execution_time.toFixed(2)}s` : null,
                            file: tc.file,
                            stackTrace: tc.stack_trace ? tc.stack_trace.slice(0, 500) + (tc.stack_trace.length > 500 ? '...' : '') : null,
                            systemOutput: tc.system_output ? tc.system_output.slice(0, 500) + (tc.system_output.length > 500 ? '...' : '') : null,
                        })),
                        truncated,
                    };
                }),
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_get_test_report.js.map