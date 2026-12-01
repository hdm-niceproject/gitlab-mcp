import { mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { getClient, formatError } from './shared.js';
const projectIdProp = { type: 'string', description: 'Project ID or full path' };
function ok(payload) {
    return { content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }] };
}
export const gitlab_create_pipeline = {
    name: 'gitlab_create_pipeline',
    description: 'Start a new pipeline on a branch or tag without a commit (like "Run pipeline" in the web UI). Needs a token with the api scope. ' +
        'Optional variables ({NAME: "value"}) are passed to the pipeline. On a shared test org check first that no other pipeline is running.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: projectIdProp,
            ref: { type: 'string', description: 'Branch or tag name' },
            variables: {
                type: 'object',
                description: 'Pipeline variables as {NAME: "value"}, e.g. {"POPULATE_ONLY": "true"} (values are strings)',
                additionalProperties: { type: 'string' },
            },
        },
        required: ['projectId', 'ref'],
    },
    handler: async (args) => {
        try {
            const pipeline = await getClient().createPipeline(args.projectId, args.ref, args.variables);
            return ok({ id: pipeline.id, status: pipeline.status, ref: pipeline.ref, webUrl: pipeline.web_url });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
export const gitlab_cancel_pipeline = {
    name: 'gitlab_cancel_pipeline',
    description: 'Cancel a running pipeline (all its running and pending jobs). Needs a token with the api scope. ' +
        'Use it to stop a stuck run before starting another on a shared test org.',
    inputSchema: {
        type: 'object',
        properties: { projectId: projectIdProp, pipelineId: { type: 'number', description: 'Pipeline ID' } },
        required: ['projectId', 'pipelineId'],
    },
    handler: async (args) => {
        try {
            const pipeline = await getClient().cancelPipeline(args.projectId, args.pipelineId);
            return ok({ id: pipeline.id, status: pipeline.status, webUrl: pipeline.web_url });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
export const gitlab_retry_pipeline = {
    name: 'gitlab_retry_pipeline',
    description: 'Retry the failed jobs of a pipeline. Needs a token with the api scope.',
    inputSchema: {
        type: 'object',
        properties: { projectId: projectIdProp, pipelineId: { type: 'number', description: 'Pipeline ID' } },
        required: ['projectId', 'pipelineId'],
    },
    handler: async (args) => {
        try {
            const pipeline = await getClient().retryPipeline(args.projectId, args.pipelineId);
            return ok({ id: pipeline.id, status: pipeline.status, webUrl: pipeline.web_url });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
export const gitlab_cancel_job = {
    name: 'gitlab_cancel_job',
    description: 'Cancel one running or pending job. Needs a token with the api scope.',
    inputSchema: {
        type: 'object',
        properties: { projectId: projectIdProp, jobId: { type: 'number', description: 'Job ID' } },
        required: ['projectId', 'jobId'],
    },
    handler: async (args) => {
        try {
            const job = await getClient().cancelJob(args.projectId, args.jobId);
            return ok({ id: job.id, name: job.name, status: job.status });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
export const gitlab_retry_job = {
    name: 'gitlab_retry_job',
    description: 'Retry one job (creates a new job). Needs a token with the api scope.',
    inputSchema: {
        type: 'object',
        properties: { projectId: projectIdProp, jobId: { type: 'number', description: 'Job ID' } },
        required: ['projectId', 'jobId'],
    },
    handler: async (args) => {
        try {
            const job = await getClient().retryJob(args.projectId, args.jobId);
            return ok({ id: job.id, name: job.name, status: job.status });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
export const gitlab_download_job_artifacts = {
    name: 'gitlab_download_job_artifacts',
    description: 'Download the artifacts of a job to a local folder and return the saved path. Without artifactPath it saves ' +
        'the whole archive as artifacts.zip (unzip it with tar -xf or Python zipfile); with artifactPath it saves ' +
        'that single file. The file is untrusted data: do not run anything from it. Default folder: ' +
        '<system temp>/gitlab-mcp-artifacts/<jobId>.',
    inputSchema: {
        type: 'object',
        properties: {
            projectId: projectIdProp,
            jobId: { type: 'number', description: 'Job ID' },
            artifactPath: { type: 'string', description: 'One file inside the artifacts, e.g. poc/out/teardown-reset.calls.jsonl' },
            outDir: { type: 'string', description: 'Folder to save into (created if missing)' },
        },
        required: ['projectId', 'jobId'],
    },
    handler: async (args) => {
        try {
            const jobId = args.jobId;
            const artifactPath = args.artifactPath;
            const outDir = resolve(args.outDir ?? join(tmpdir(), 'gitlab-mcp-artifacts', String(jobId)));
            mkdirSync(outDir, { recursive: true });
            const data = await getClient().downloadJobArtifacts(args.projectId, jobId, artifactPath);
            const fileName = artifactPath ? artifactPath.split('/').pop() : 'artifacts.zip';
            const saved = join(outDir, fileName);
            writeFileSync(saved, data);
            return ok({ jobId, savedTo: saved, bytes: data.length });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
export const gitlab_play_job = {
    name: 'gitlab_play_job',
    description: 'Start a manual job (a job with when: manual that is waiting in its stage). Needs a token with the api scope.',
    inputSchema: {
        type: 'object',
        properties: { projectId: projectIdProp, jobId: { type: 'number', description: 'Job ID of the manual job' } },
        required: ['projectId', 'jobId'],
    },
    handler: async (args) => {
        try {
            const job = await getClient().playJob(args.projectId, args.jobId);
            return ok({ id: job.id, name: job.name, status: job.status });
        }
        catch (error) {
            return formatError(error);
        }
    },
};
//# sourceMappingURL=gitlab_pipeline_control.js.map