export { initGitLabClient, getClient } from './shared.js';
// Import all tools
import { gitlab_search_projects } from './gitlab_search_projects.js';
import { gitlab_get_project } from './gitlab_get_project.js';
import { gitlab_fork_project } from './gitlab_fork_project.js';
import { gitlab_list_pipelines } from './gitlab_list_pipelines.js';
import { gitlab_get_pipeline } from './gitlab_get_pipeline.js';
import { gitlab_get_job_log } from './gitlab_get_job_log.js';
import { gitlab_create_pipeline, gitlab_cancel_pipeline, gitlab_retry_pipeline, gitlab_cancel_job, gitlab_retry_job, gitlab_play_job, gitlab_download_job_artifacts, } from './gitlab_pipeline_control.js';
import { gitlab_list_schedules, gitlab_create_schedule, gitlab_update_schedule, gitlab_delete_schedule, } from './gitlab_schedules.js';
import { gitlab_list_test_reports } from './gitlab_list_test_reports.js';
import { gitlab_get_test_report } from './gitlab_get_test_report.js';
import { gitlab_list_merge_requests } from './gitlab_list_merge_requests.js';
import { gitlab_get_merge_request } from './gitlab_get_merge_request.js';
import { gitlab_list_commits } from './gitlab_list_commits.js';
import { gitlab_get_commit } from './gitlab_get_commit.js';
import { gitlab_list_branches } from './gitlab_list_branches.js';
import { gitlab_search_code } from './gitlab_search_code.js';
// Export all tools as a single object
export const gitlabTools = {
    // Projects
    gitlab_search_projects,
    gitlab_get_project,
    gitlab_fork_project,
    // Pipelines
    gitlab_list_pipelines,
    gitlab_get_pipeline,
    gitlab_get_job_log,
    gitlab_create_pipeline,
    gitlab_cancel_pipeline,
    gitlab_retry_pipeline,
    gitlab_cancel_job,
    gitlab_retry_job,
    gitlab_play_job,
    gitlab_download_job_artifacts,
    // Pipeline schedules
    gitlab_list_schedules,
    gitlab_create_schedule,
    gitlab_update_schedule,
    gitlab_delete_schedule,
    // Test Reports
    gitlab_list_test_reports,
    gitlab_get_test_report,
    // Merge Requests
    gitlab_list_merge_requests,
    gitlab_get_merge_request,
    // Commits
    gitlab_list_commits,
    gitlab_get_commit,
    // Branches
    gitlab_list_branches,
    // Code Search
    gitlab_search_code,
};
//# sourceMappingURL=index.js.map