import { getClient, formatSuccess, formatError, formatDuration } from './shared.js';
export const gitlab_get_pipeline = {
    name: 'gitlab_get_pipeline',
    description: 'Get detailed pipeline information including jobs.',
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
        },
        required: ['projectId', 'pipelineId'],
    },
    handler: async (args) => {
        try {
            const client = getClient();
            const projectId = args.projectId;
            const pipelineId = args.pipelineId;
            const [pipeline, jobs] = await Promise.all([
                client.getPipeline(projectId, pipelineId),
                client.getPipelineJobs(projectId, pipelineId),
            ]);
            // Group jobs by stage
            const jobsByStage = {};
            for (const job of jobs) {
                if (!jobsByStage[job.stage]) {
                    jobsByStage[job.stage] = [];
                }
                jobsByStage[job.stage].push(job);
            }
            return formatSuccess({
                pipeline: {
                    id: pipeline.id,
                    iid: pipeline.iid,
                    status: pipeline.status,
                    ref: pipeline.ref,
                    sha: pipeline.sha.slice(0, 8),
                    tag: pipeline.tag,
                    source: pipeline.source,
                    createdAt: pipeline.created_at,
                    startedAt: pipeline.started_at,
                    finishedAt: pipeline.finished_at,
                    duration: formatDuration(pipeline.duration),
                    queuedDuration: formatDuration(pipeline.queued_duration),
                    coverage: pipeline.coverage,
                    webUrl: pipeline.web_url,
                    yamlErrors: pipeline.yaml_errors,
                },
                stages: Object.entries(jobsByStage).map(([stage, stageJobs]) => ({
                    name: stage,
                    jobs: stageJobs.map(j => ({
                        id: j.id,
                        name: j.name,
                        status: j.status,
                        duration: formatDuration(j.duration),
                        failureReason: j.failure_reason,
                        allowFailure: j.allow_failure,
                        webUrl: j.web_url,
                    })),
                })),
            });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_get_pipeline.js.map