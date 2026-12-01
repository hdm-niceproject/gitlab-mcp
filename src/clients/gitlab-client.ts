import type {
  GitLabConfig,
  GitLabProject,
  GitLabPipeline,
  GitLabSchedule,
  GitLabPipelineDetail,
  GitLabJob,
  GitLabTestReport,
  GitLabMergeRequest,
  GitLabCommit,
  GitLabCommitDetail,
  GitLabBranch,
  GitLabDiff,
  GitLabSearchResult,
} from '../types/index.js';

// Regex to extract Jira ticket numbers from commit messages
const JIRA_TICKET_REGEX = /PD-\d+|PC-\d+/gi;

/**
 * Extract Jira ticket numbers from a commit message
 */
function extractJiraTickets(message: string): string[] {
  const matches = message.match(JIRA_TICKET_REGEX);
  if (!matches) return [];
  // Normalize to uppercase and deduplicate
  return [...new Set(matches.map(t => t.toUpperCase()))];
}

export class GitLabClient {
  private baseUrl: string;
  private headers: Record<string, string>;

  constructor(config: GitLabConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, '');
    this.headers = {
      'PRIVATE-TOKEN': config.apiToken,
      'Content-Type': 'application/json',
      'Accept': 'application/json',
    };
  }

  private async request<T>(
    method: string,
    endpoint: string,
    body?: unknown
  ): Promise<T> {
    const url = `${this.baseUrl}/api/v4${endpoint}`;
    const options: RequestInit = {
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
    if (!text) return {} as T;
    return JSON.parse(text) as T;
  }

  // ==================== PROJECTS ====================

  async searchProjects(
    search?: string,
    limit: number = 20
  ): Promise<GitLabProject[]> {
    const params = new URLSearchParams({
      per_page: String(Math.min(limit, 100)),
      order_by: 'last_activity_at',
      sort: 'desc',
    });
    if (search) {
      params.set('search', search);
    }
    return this.request<GitLabProject[]>('GET', `/projects?${params}`);
  }

  async getProject(projectId: string | number): Promise<GitLabProject> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabProject>('GET', `/projects/${encodedId}`);
  }

  async forkProject(
    projectId: string | number,
    options: {
      namespace?: string;
      name?: string;
      path?: string;
    } = {}
  ): Promise<GitLabProject> {
    const encodedId = encodeURIComponent(String(projectId));
    const body: Record<string, string> = {};

    if (options.namespace) body.namespace_path = options.namespace;
    if (options.name) body.name = options.name;
    if (options.path) body.path = options.path;

    return this.request<GitLabProject>('POST', `/projects/${encodedId}/fork`, body);
  }

  // ==================== PIPELINES ====================

  async listPipelines(
    projectId: string | number,
    options: {
      ref?: string;
      status?: string;
      limit?: number;
    } = {}
  ): Promise<GitLabPipeline[]> {
    const encodedId = encodeURIComponent(String(projectId));
    const params = new URLSearchParams({
      per_page: String(Math.min(options.limit || 20, 100)),
      order_by: 'updated_at',
      sort: 'desc',
    });
    if (options.ref) params.set('ref', options.ref);
    if (options.status) params.set('status', options.status);

    return this.request<GitLabPipeline[]>(
      'GET',
      `/projects/${encodedId}/pipelines?${params}`
    );
  }

  async getPipeline(
    projectId: string | number,
    pipelineId: number
  ): Promise<GitLabPipelineDetail> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabPipelineDetail>(
      'GET',
      `/projects/${encodedId}/pipelines/${pipelineId}`
    );
  }

  async getPipelineJobs(
    projectId: string | number,
    pipelineId: number,
    limit: number = 100
  ): Promise<GitLabJob[]> {
    const encodedId = encodeURIComponent(String(projectId));
    const params = new URLSearchParams({
      per_page: String(Math.min(limit, 100)),
    });
    return this.request<GitLabJob[]>(
      'GET',
      `/projects/${encodedId}/pipelines/${pipelineId}/jobs?${params}`
    );
  }

  // ==================== JOBS ====================

  async getJobLog(
    projectId: string | number,
    jobId: number
  ): Promise<string> {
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

  async cancelPipeline(projectId: string | number, pipelineId: number): Promise<GitLabPipeline> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabPipeline>('POST', `/projects/${encodedId}/pipelines/${pipelineId}/cancel`);
  }

  async retryPipeline(projectId: string | number, pipelineId: number): Promise<GitLabPipeline> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabPipeline>('POST', `/projects/${encodedId}/pipelines/${pipelineId}/retry`);
  }

  async createPipeline(
    projectId: string | number,
    ref: string,
    variables?: Record<string, string>
  ): Promise<GitLabPipeline> {
    const encodedId = encodeURIComponent(String(projectId));
    const body = {
      ref,
      variables: Object.entries(variables ?? {}).map(([key, value]) => ({ key, value, variable_type: 'env_var' })),
    };
    return this.request<GitLabPipeline>('POST', `/projects/${encodedId}/pipeline`, body);
  }

  async cancelJob(projectId: string | number, jobId: number): Promise<GitLabJob> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabJob>('POST', `/projects/${encodedId}/jobs/${jobId}/cancel`);
  }

  async retryJob(projectId: string | number, jobId: number): Promise<GitLabJob> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabJob>('POST', `/projects/${encodedId}/jobs/${jobId}/retry`);
  }

  async playJob(projectId: string | number, jobId: number): Promise<GitLabJob> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabJob>('POST', `/projects/${encodedId}/jobs/${jobId}/play`);
  }

  // ==================== PIPELINE SCHEDULES ====================

  async listSchedules(projectId: string | number): Promise<GitLabSchedule[]> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabSchedule[]>('GET', `/projects/${encodedId}/pipeline_schedules?per_page=100`);
  }

  async createSchedule(
    projectId: string | number,
    body: { description: string; ref: string; cron: string; cron_timezone?: string; active?: boolean }
  ): Promise<GitLabSchedule> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabSchedule>('POST', `/projects/${encodedId}/pipeline_schedules`, body);
  }

  async updateSchedule(
    projectId: string | number,
    scheduleId: number,
    body: { description?: string; ref?: string; cron?: string; cron_timezone?: string; active?: boolean }
  ): Promise<GitLabSchedule> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabSchedule>('PUT', `/projects/${encodedId}/pipeline_schedules/${scheduleId}`, body);
  }

  async deleteSchedule(projectId: string | number, scheduleId: number): Promise<void> {
    const encodedId = encodeURIComponent(String(projectId));
    await this.request<unknown>('DELETE', `/projects/${encodedId}/pipeline_schedules/${scheduleId}`);
  }

  /**
   * Downloads the artifacts archive of a job (or one file of it) and returns the bytes.
   * The token never leaves this process; callers get the file, not the credentials.
   */
  async downloadJobArtifacts(
    projectId: string | number,
    jobId: number,
    artifactPath?: string
  ): Promise<Buffer> {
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

  async getTestReport(
    projectId: string | number,
    pipelineId: number
  ): Promise<GitLabTestReport> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabTestReport>(
      'GET',
      `/projects/${encodedId}/pipelines/${pipelineId}/test_report`
    );
  }

  async getTestReportSummary(
    projectId: string | number,
    pipelineId: number
  ): Promise<{
    total: { time: number; count: number; success: number; failed: number; skipped: number; error: number };
  }> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<any>(
      'GET',
      `/projects/${encodedId}/pipelines/${pipelineId}/test_report_summary`
    );
  }

  // ==================== MERGE REQUESTS ====================

  async listMergeRequests(
    projectId: string | number,
    options: {
      state?: 'opened' | 'closed' | 'merged' | 'all';
      targetBranch?: string;
      sourceBranch?: string;
      limit?: number;
    } = {}
  ): Promise<GitLabMergeRequest[]> {
    const encodedId = encodeURIComponent(String(projectId));
    const params = new URLSearchParams({
      per_page: String(Math.min(options.limit || 20, 100)),
      order_by: 'updated_at',
      sort: 'desc',
    });
    if (options.state) params.set('state', options.state);
    if (options.targetBranch) params.set('target_branch', options.targetBranch);
    if (options.sourceBranch) params.set('source_branch', options.sourceBranch);

    return this.request<GitLabMergeRequest[]>(
      'GET',
      `/projects/${encodedId}/merge_requests?${params}`
    );
  }

  async getMergeRequest(
    projectId: string | number,
    mrIid: number
  ): Promise<GitLabMergeRequest> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabMergeRequest>(
      'GET',
      `/projects/${encodedId}/merge_requests/${mrIid}`
    );
  }

  async getMergeRequestChanges(
    projectId: string | number,
    mrIid: number
  ): Promise<GitLabDiff[]> {
    const encodedId = encodeURIComponent(String(projectId));
    const response = await this.request<{ changes: GitLabDiff[] }>(
      'GET',
      `/projects/${encodedId}/merge_requests/${mrIid}/changes`
    );
    return response.changes || [];
  }

  // ==================== COMMITS ====================

  async listCommits(
    projectId: string | number,
    options: {
      ref?: string;
      since?: string;
      until?: string;
      limit?: number;
    } = {}
  ): Promise<GitLabCommit[]> {
    const encodedId = encodeURIComponent(String(projectId));
    const params = new URLSearchParams({
      per_page: String(Math.min(options.limit || 20, 100)),
    });
    if (options.ref) params.set('ref_name', options.ref);
    if (options.since) params.set('since', options.since);
    if (options.until) params.set('until', options.until);

    const commits = await this.request<GitLabCommit[]>(
      'GET',
      `/projects/${encodedId}/repository/commits?${params}`
    );

    // Enrich commits with extracted Jira tickets
    return commits.map(commit => ({
      ...commit,
      jiraTickets: extractJiraTickets(commit.message),
    }));
  }

  async getCommit(
    projectId: string | number,
    sha: string
  ): Promise<GitLabCommitDetail> {
    const encodedId = encodeURIComponent(String(projectId));
    const commit = await this.request<GitLabCommitDetail>(
      'GET',
      `/projects/${encodedId}/repository/commits/${sha}`
    );

    // Enrich with extracted Jira tickets
    return {
      ...commit,
      jiraTickets: extractJiraTickets(commit.message),
    };
  }

  async getCommitDiff(
    projectId: string | number,
    sha: string
  ): Promise<GitLabDiff[]> {
    const encodedId = encodeURIComponent(String(projectId));
    return this.request<GitLabDiff[]>(
      'GET',
      `/projects/${encodedId}/repository/commits/${sha}/diff`
    );
  }

  // ==================== BRANCHES ====================

  async listBranches(
    projectId: string | number,
    options: {
      search?: string;
      limit?: number;
    } = {}
  ): Promise<GitLabBranch[]> {
    const encodedId = encodeURIComponent(String(projectId));
    const params = new URLSearchParams({
      per_page: String(Math.min(options.limit || 20, 100)),
    });
    if (options.search) params.set('search', options.search);

    return this.request<GitLabBranch[]>(
      'GET',
      `/projects/${encodedId}/repository/branches?${params}`
    );
  }

  // ==================== CODE SEARCH ====================

  async searchCode(
    projectId: string | number,
    search: string,
    ref?: string
  ): Promise<GitLabSearchResult[]> {
    const encodedId = encodeURIComponent(String(projectId));
    const params = new URLSearchParams({
      scope: 'blobs',
      search,
    });
    if (ref) params.set('ref', ref);

    // Project-level search
    return this.request<GitLabSearchResult[]>(
      'GET',
      `/projects/${encodedId}/search?${params}`
    );
  }

  async searchCodeGlobal(
    search: string,
    limit: number = 20
  ): Promise<GitLabSearchResult[]> {
    const params = new URLSearchParams({
      scope: 'blobs',
      search,
      per_page: String(Math.min(limit, 100)),
    });

    return this.request<GitLabSearchResult[]>('GET', `/search?${params}`);
  }
}
