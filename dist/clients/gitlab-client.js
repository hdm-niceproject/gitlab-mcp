// Regex to extract Jira ticket numbers from commit messages
const JIRA_TICKET_REGEX = /PD-\d+|PC-\d+/gi;
/**
 * Extract Jira ticket numbers from a commit message
 */
function extractJiraTickets(message) {
    const matches = message.match(JIRA_TICKET_REGEX);
    if (!matches)
        return [];
    // Normalize to uppercase and deduplicate
    return [...new Set(matches.map(t => t.toUpperCase()))];
}
export class GitLabClient {
    baseUrl;
    headers;
    constructor(config) {
        this.baseUrl = config.baseUrl.replace(/\/$/, '');
        this.headers = {
            'PRIVATE-TOKEN': config.apiToken,
            'Content-Type': 'application/json',
            'Accept': 'application/json',
        };
    }
    async request(method, endpoint, body) {
        const url = `${this.baseUrl}/api/v4${endpoint}`;
        const options = {
            method,
            headers: this.headers,
        };
        if (body && method !== 'GET') {
            options.body = JSON.stringify(body);
        }
        const response = await fetch(url, options);
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`GitLab API error ${response.status}: ${errorText}`);
        }
        const text = await response.text();
        if (!text)
            return {};
        return JSON.parse(text);
    }
    // ==================== PROJECTS ====================
    async searchProjects(search, limit = 20) {
        const params = new URLSearchParams({
            per_page: String(Math.min(limit, 100)),
            order_by: 'last_activity_at',
            sort: 'desc',
        });
        if (search) {
            params.set('search', search);
        }
        return this.request('GET', `/projects?${params}`);
    }
    async getProject(projectId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('GET', `/projects/${encodedId}`);
    }
    async forkProject(projectId, options = {}) {
        const encodedId = encodeURIComponent(String(projectId));
        const body = {};
        if (options.namespace)
            body.namespace_path = options.namespace;
        if (options.name)
            body.name = options.name;
        if (options.path)
            body.path = options.path;
        return this.request('POST', `/projects/${encodedId}/fork`, body);
    }
    // ==================== PIPELINES ====================
    async listPipelines(projectId, options = {}) {
        const encodedId = encodeURIComponent(String(projectId));
        const params = new URLSearchParams({
            per_page: String(Math.min(options.limit || 20, 100)),
            order_by: 'updated_at',
            sort: 'desc',
        });
        if (options.ref)
            params.set('ref', options.ref);
        if (options.status)
            params.set('status', options.status);
        return this.request('GET', `/projects/${encodedId}/pipelines?${params}`);
    }
    async getPipeline(projectId, pipelineId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('GET', `/projects/${encodedId}/pipelines/${pipelineId}`);
    }
    async getPipelineJobs(projectId, pipelineId, limit = 100) {
        const encodedId = encodeURIComponent(String(projectId));
        const params = new URLSearchParams({
            per_page: String(Math.min(limit, 100)),
        });
        return this.request('GET', `/projects/${encodedId}/pipelines/${pipelineId}/jobs?${params}`);
    }
    // ==================== JOBS ====================
    async getJobLog(projectId, jobId) {
        const encodedId = encodeURIComponent(String(projectId));
        const url = `${this.baseUrl}/api/v4/projects/${encodedId}/jobs/${jobId}/trace`;
        const response = await fetch(url, {
            method: 'GET',
            headers: {
                'PRIVATE-TOKEN': this.headers['PRIVATE-TOKEN'],
            },
        });
        if (!response.ok) {
            const errorText = await response.text();
            throw new Error(`GitLab API error ${response.status}: ${errorText}`);
        }
        return response.text();
    }
    // ==================== PIPELINE / JOB CONTROL ====================
    async cancelPipeline(projectId, pipelineId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('POST', `/projects/${encodedId}/pipelines/${pipelineId}/cancel`);
    }
    async retryPipeline(projectId, pipelineId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('POST', `/projects/${encodedId}/pipelines/${pipelineId}/retry`);
    }
    async createPipeline(projectId, ref, variables) {
        const encodedId = encodeURIComponent(String(projectId));
        const body = {
            ref,
            variables: Object.entries(variables ?? {}).map(([key, value]) => ({ key, value, variable_type: 'env_var' })),
        };
        return this.request('POST', `/projects/${encodedId}/pipeline`, body);
    }
    async cancelJob(projectId, jobId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('POST', `/projects/${encodedId}/jobs/${jobId}/cancel`);
    }
    async retryJob(projectId, jobId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('POST', `/projects/${encodedId}/jobs/${jobId}/retry`);
    }
    async playJob(projectId, jobId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('POST', `/projects/${encodedId}/jobs/${jobId}/play`);
    }
    // ==================== PIPELINE SCHEDULES ====================
    async listSchedules(projectId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('GET', `/projects/${encodedId}/pipeline_schedules?per_page=100`);
    }
    async createSchedule(projectId, body) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('POST', `/projects/${encodedId}/pipeline_schedules`, body);
    }
    async updateSchedule(projectId, scheduleId, body) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('PUT', `/projects/${encodedId}/pipeline_schedules/${scheduleId}`, body);
    }
    async deleteSchedule(projectId, scheduleId) {
        const encodedId = encodeURIComponent(String(projectId));
        await this.request('DELETE', `/projects/${encodedId}/pipeline_schedules/${scheduleId}`);
    }
    /**
     * Downloads the artifacts archive of a job (or one file of it) and returns the bytes.
     * The token never leaves this process; callers get the file, not the credentials.
     */
    async downloadJobArtifacts(projectId, jobId, artifactPath) {
        const encodedId = encodeURIComponent(String(projectId));
        const suffix = artifactPath
            ? `/artifacts/${artifactPath.split('/').map(encodeURIComponent).join('/')}`
            : '/artifacts';
        const url = `${this.baseUrl}/api/v4/projects/${encodedId}/jobs/${jobId}${suffix}`;
        const response = await fetch(url, {
            method: 'GET',
            headers: { 'PRIVATE-TOKEN': this.headers['PRIVATE-TOKEN'] },
        });
        if (!response.ok) {
            throw new Error(`GitLab API error ${response.status}: ${await response.text()}`);
        }
        return Buffer.from(await response.arrayBuffer());
    }
    // ==================== TEST REPORTS ====================
    async getTestReport(projectId, pipelineId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('GET', `/projects/${encodedId}/pipelines/${pipelineId}/test_report`);
    }
    async getTestReportSummary(projectId, pipelineId) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('GET', `/projects/${encodedId}/pipelines/${pipelineId}/test_report_summary`);
    }
    // ==================== MERGE REQUESTS ====================
    async listMergeRequests(projectId, options = {}) {
        const encodedId = encodeURIComponent(String(projectId));
        const params = new URLSearchParams({
            per_page: String(Math.min(options.limit || 20, 100)),
            order_by: 'updated_at',
            sort: 'desc',
        });
        if (options.state)
            params.set('state', options.state);
        if (options.targetBranch)
            params.set('target_branch', options.targetBranch);
        if (options.sourceBranch)
            params.set('source_branch', options.sourceBranch);
        return this.request('GET', `/projects/${encodedId}/merge_requests?${params}`);
    }
    async getMergeRequest(projectId, mrIid) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('GET', `/projects/${encodedId}/merge_requests/${mrIid}`);
    }
    async getMergeRequestChanges(projectId, mrIid) {
        const encodedId = encodeURIComponent(String(projectId));
        const response = await this.request('GET', `/projects/${encodedId}/merge_requests/${mrIid}/changes`);
        return response.changes || [];
    }
    // ==================== COMMITS ====================
    async listCommits(projectId, options = {}) {
        const encodedId = encodeURIComponent(String(projectId));
        const params = new URLSearchParams({
            per_page: String(Math.min(options.limit || 20, 100)),
        });
        if (options.ref)
            params.set('ref_name', options.ref);
        if (options.since)
            params.set('since', options.since);
        if (options.until)
            params.set('until', options.until);
        const commits = await this.request('GET', `/projects/${encodedId}/repository/commits?${params}`);
        // Enrich commits with extracted Jira tickets
        return commits.map(commit => ({
            ...commit,
            jiraTickets: extractJiraTickets(commit.message),
        }));
    }
    async getCommit(projectId, sha) {
        const encodedId = encodeURIComponent(String(projectId));
        const commit = await this.request('GET', `/projects/${encodedId}/repository/commits/${sha}`);
        // Enrich with extracted Jira tickets
        return {
            ...commit,
            jiraTickets: extractJiraTickets(commit.message),
        };
    }
    async getCommitDiff(projectId, sha) {
        const encodedId = encodeURIComponent(String(projectId));
        return this.request('GET', `/projects/${encodedId}/repository/commits/${sha}/diff`);
    }
    // ==================== BRANCHES ====================
    async listBranches(projectId, options = {}) {
        const encodedId = encodeURIComponent(String(projectId));
        const params = new URLSearchParams({
            per_page: String(Math.min(options.limit || 20, 100)),
        });
        if (options.search)
            params.set('search', options.search);
        return this.request('GET', `/projects/${encodedId}/repository/branches?${params}`);
    }
    // ==================== CODE SEARCH ====================
    async searchCode(projectId, search, ref) {
        const encodedId = encodeURIComponent(String(projectId));
        const params = new URLSearchParams({
            scope: 'blobs',
            search,
        });
        if (ref)
            params.set('ref', ref);
        // Project-level search
        return this.request('GET', `/projects/${encodedId}/search?${params}`);
    }
    async searchCodeGlobal(search, limit = 20) {
        const params = new URLSearchParams({
            scope: 'blobs',
            search,
            per_page: String(Math.min(limit, 100)),
        });
        return this.request('GET', `/search?${params}`);
    }
}
//# sourceMappingURL=gitlab-client.js.map