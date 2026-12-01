export interface GitLabConfig {
    baseUrl: string;
    apiToken: string;
}
export interface Config {
    gitlab: GitLabConfig;
    defaults?: {
        project?: string;
    };
}
export interface GitLabProject {
    id: number;
    name: string;
    name_with_namespace: string;
    path: string;
    path_with_namespace: string;
    description: string | null;
    web_url: string;
    default_branch: string;
    visibility: string;
    created_at: string;
    last_activity_at: string;
}
export interface GitLabPipeline {
    id: number;
    iid: number;
    project_id: number;
    sha: string;
    ref: string;
    status: string;
    source: string;
    created_at: string;
    updated_at: string;
    web_url: string;
    user?: {
        name: string;
        username: string;
    };
}
export interface GitLabPipelineDetail extends GitLabPipeline {
    before_sha: string;
    tag: boolean;
    yaml_errors: string | null;
    started_at: string | null;
    finished_at: string | null;
    duration: number | null;
    queued_duration: number | null;
    coverage: string | null;
}
export interface GitLabJob {
    id: number;
    name: string;
    stage: string;
    status: string;
    ref: string;
    tag: boolean;
    coverage: number | null;
    allow_failure: boolean;
    created_at: string;
    started_at: string | null;
    finished_at: string | null;
    duration: number | null;
    queued_duration: number | null;
    web_url: string;
    failure_reason?: string;
    user?: {
        name: string;
        username: string;
    };
    pipeline?: {
        id: number;
        status: string;
        ref: string;
    };
}
export interface GitLabTestReport {
    total_time: number;
    total_count: number;
    success_count: number;
    failed_count: number;
    skipped_count: number;
    error_count: number;
    test_suites: GitLabTestSuite[];
}
export interface GitLabTestSuite {
    name: string;
    total_time: number;
    total_count: number;
    success_count: number;
    failed_count: number;
    skipped_count: number;
    error_count: number;
    test_cases: GitLabTestCase[];
}
export interface GitLabTestCase {
    status: string;
    name: string;
    classname: string;
    file: string | null;
    execution_time: number | null;
    system_output: string | null;
    stack_trace: string | null;
}
export interface GitLabMergeRequest {
    id: number;
    iid: number;
    project_id: number;
    title: string;
    description: string | null;
    state: string;
    source_branch: string;
    target_branch: string;
    web_url: string;
    created_at: string;
    updated_at: string;
    merged_at: string | null;
    closed_at: string | null;
    author?: {
        name: string;
        username: string;
    };
    merge_status: string;
    has_conflicts: boolean;
    draft: boolean;
    labels: string[];
}
export interface GitLabCommit {
    id: string;
    short_id: string;
    title: string;
    message: string;
    author_name: string;
    author_email: string;
    authored_date: string;
    committer_name: string;
    committer_email: string;
    committed_date: string;
    web_url: string;
    parent_ids: string[];
    jiraTickets?: string[];
}
export interface GitLabCommitDetail extends GitLabCommit {
    stats?: {
        additions: number;
        deletions: number;
        total: number;
    };
    status?: string;
    last_pipeline?: {
        id: number;
        status: string;
        ref: string;
    };
}
export interface GitLabBranch {
    name: string;
    merged: boolean;
    protected: boolean;
    default: boolean;
    web_url: string;
    commit: {
        id: string;
        short_id: string;
        title: string;
        author_name: string;
        authored_date: string;
    };
}
export interface GitLabDiff {
    old_path: string;
    new_path: string;
    a_mode: string;
    b_mode: string;
    diff: string;
    new_file: boolean;
    renamed_file: boolean;
    deleted_file: boolean;
}
export interface GitLabSearchResult {
    basename: string;
    data: string;
    path: string;
    filename: string;
    id: string | null;
    ref: string;
    startline: number;
    project_id: number;
}
export interface GitLabSchedule {
    id: number;
    description: string;
    ref: string;
    cron: string;
    cron_timezone: string;
    next_run_at: string;
    active: boolean;
    created_at: string;
    updated_at: string;
    owner?: {
        name: string;
        username: string;
    };
    last_pipeline?: {
        id: number;
        status: string;
        web_url: string;
    } | null;
}
//# sourceMappingURL=index.d.ts.map