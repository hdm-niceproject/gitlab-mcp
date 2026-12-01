import type { GitLabConfig, GitLabProject, GitLabPipeline, GitLabSchedule, GitLabPipelineDetail, GitLabJob, GitLabTestReport, GitLabMergeRequest, GitLabCommit, GitLabCommitDetail, GitLabBranch, GitLabDiff, GitLabSearchResult } from '../types/index.js';
export declare class GitLabClient {
    private baseUrl;
    private headers;
    constructor(config: GitLabConfig);
    private request;
    searchProjects(search?: string, limit?: number): Promise<GitLabProject[]>;
    getProject(projectId: string | number): Promise<GitLabProject>;
    forkProject(projectId: string | number, options?: {
        namespace?: string;
        name?: string;
        path?: string;
    }): Promise<GitLabProject>;
    listPipelines(projectId: string | number, options?: {
        ref?: string;
        status?: string;
        limit?: number;
    }): Promise<GitLabPipeline[]>;
    getPipeline(projectId: string | number, pipelineId: number): Promise<GitLabPipelineDetail>;
    getPipelineJobs(projectId: string | number, pipelineId: number, limit?: number): Promise<GitLabJob[]>;
    getJobLog(projectId: string | number, jobId: number): Promise<string>;
    cancelPipeline(projectId: string | number, pipelineId: number): Promise<GitLabPipeline>;
    retryPipeline(projectId: string | number, pipelineId: number): Promise<GitLabPipeline>;
    createPipeline(projectId: string | number, ref: string, variables?: Record<string, string>): Promise<GitLabPipeline>;
    cancelJob(projectId: string | number, jobId: number): Promise<GitLabJob>;
    retryJob(projectId: string | number, jobId: number): Promise<GitLabJob>;
    playJob(projectId: string | number, jobId: number): Promise<GitLabJob>;
    listSchedules(projectId: string | number): Promise<GitLabSchedule[]>;
    createSchedule(projectId: string | number, body: {
        description: string;
        ref: string;
        cron: string;
        cron_timezone?: string;
        active?: boolean;
    }): Promise<GitLabSchedule>;
    updateSchedule(projectId: string | number, scheduleId: number, body: {
        description?: string;
        ref?: string;
        cron?: string;
        cron_timezone?: string;
        active?: boolean;
    }): Promise<GitLabSchedule>;
    deleteSchedule(projectId: string | number, scheduleId: number): Promise<void>;
    /**
     * Downloads the artifacts archive of a job (or one file of it) and returns the bytes.
     * The token never leaves this process; callers get the file, not the credentials.
     */
    downloadJobArtifacts(projectId: string | number, jobId: number, artifactPath?: string): Promise<Buffer>;
    getTestReport(projectId: string | number, pipelineId: number): Promise<GitLabTestReport>;
    getTestReportSummary(projectId: string | number, pipelineId: number): Promise<{
        total: {
            time: number;
            count: number;
            success: number;
            failed: number;
            skipped: number;
            error: number;
        };
    }>;
    listMergeRequests(projectId: string | number, options?: {
        state?: 'opened' | 'closed' | 'merged' | 'all';
        targetBranch?: string;
        sourceBranch?: string;
        limit?: number;
    }): Promise<GitLabMergeRequest[]>;
    getMergeRequest(projectId: string | number, mrIid: number): Promise<GitLabMergeRequest>;
    getMergeRequestChanges(projectId: string | number, mrIid: number): Promise<GitLabDiff[]>;
    listCommits(projectId: string | number, options?: {
        ref?: string;
        since?: string;
        until?: string;
        limit?: number;
    }): Promise<GitLabCommit[]>;
    getCommit(projectId: string | number, sha: string): Promise<GitLabCommitDetail>;
    getCommitDiff(projectId: string | number, sha: string): Promise<GitLabDiff[]>;
    listBranches(projectId: string | number, options?: {
        search?: string;
        limit?: number;
    }): Promise<GitLabBranch[]>;
    searchCode(projectId: string | number, search: string, ref?: string): Promise<GitLabSearchResult[]>;
    searchCodeGlobal(search: string, limit?: number): Promise<GitLabSearchResult[]>;
}
//# sourceMappingURL=gitlab-client.d.ts.map