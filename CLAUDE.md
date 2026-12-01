# GitLab MCP - CI/CD & Repository Assistant

## Project Overview

MCP server for GitLab integration. Provides access to pipelines, test reports, merge requests, and commits.

**Target**: GitLab Server (on-premise)
**Auth**: Personal Access Token (PAT)
**API**: GitLab REST API v4

## MCP Tools (24 total)

### Projects (3)
| Tool | Purpose |
|------|---------|
| `gitlab_search_projects` | Search projects by name |
| `gitlab_get_project` | Get project details |
| `gitlab_fork_project` | Fork project to different namespace |

### Pipelines & Jobs (9)
| Tool | Purpose |
|------|---------|
| `gitlab_list_pipelines` | List CI/CD pipelines |
| `gitlab_get_pipeline` | Get pipeline + jobs |
| `gitlab_get_job_log` | Get job output |
| `gitlab_cancel_pipeline` / `gitlab_retry_pipeline` | Cancel a running pipeline / retry its failed jobs (token needs `api` scope) |
| `gitlab_cancel_job` / `gitlab_retry_job` | Cancel or retry one job (token needs `api` scope) |
| `gitlab_create_pipeline` | Start a pipeline on a branch without a commit (token needs `api` scope) |
| `gitlab_play_job` | Start a manual job (token needs `api` scope) |
| `gitlab_download_job_artifacts` | Save a job's artifacts archive (or one file) to a local folder |

### Pipeline Schedules (4)
| Tool | Purpose |
|------|---------|
| `gitlab_list_schedules` | List the pipeline schedules of a project (cron, timezone, next run, owner, last pipeline) |
| `gitlab_create_schedule` / `gitlab_update_schedule` / `gitlab_delete_schedule` | Create, change (including pausing with `active: false`) or delete a schedule (token needs `api` scope) |

### Test Reports (2)
| Tool | Purpose |
|------|---------|
| `gitlab_list_test_reports` | Test summaries for recent pipelines |
| `gitlab_get_test_report` | Detailed test results |

### Merge Requests (2)
| Tool | Purpose |
|------|---------|
| `gitlab_list_merge_requests` | List MRs |
| `gitlab_get_merge_request` | MR details + changes |

### Commits (2)
| Tool | Purpose |
|------|---------|
| `gitlab_list_commits` | List commits (extracts Jira tickets) |
| `gitlab_get_commit` | Commit details + diff |

### Other (2)
| Tool | Purpose |
|------|---------|
| `gitlab_list_branches` | List branches |
| `gitlab_search_code` | Search code content |

## Jira Ticket Extraction

Commit messages are automatically parsed for Jira ticket patterns:
- `PD-XXXXX` - Project Defect tickets
- `PC-XXXXX` - Project Change tickets

Example commit: "PD-306464: Fix paper calculation"
→ `jiraTickets: ["PD-306464"]`

This enables:
- Tracking commits to Jira tickets
- Tempo time logging based on commit activity

## Project Structure

```
src/
├── index.ts              - MCP server entry point
├── clients/
│   └── gitlab-client.ts  - GitLab API client
├── storage/
│   └── config.ts         - Config loading
├── tools/
│   ├── index.ts          - Tool registry
│   ├── shared.ts         - Shared utilities
│   └── gitlab_*.ts       - Individual tools
└── types/
    └── index.ts          - TypeScript interfaces
```

## Authentication

```bash
export GITLAB_BASE_URL='https://gitlab.yourcompany.com'
export GITLAB_API_TOKEN='your-pat'
```

Or config file at `~/.gitlab-mcp/config.json`:
```json
{
  "gitlab": {
    "baseUrl": "https://gitlab.yourcompany.com",
    "apiToken": "your-pat"
  }
}
```

## Development

```bash
npm install
npm run build
node dist/index.js
```

## Common Use Cases

### Check Pipeline Status
```
gitlab_list_pipelines projectId="group/project"
gitlab_get_pipeline projectId="group/project" pipelineId=12345
```

### View Test Failures
```
gitlab_get_test_report projectId="group/project" pipelineId=12345 showFailedOnly=true
```

### Track Commits to Jira
```
gitlab_list_commits projectId="group/project" since="2024-01-01"
# Returns commits with extracted jiraTickets field
```

### Review MR Changes
```
gitlab_get_merge_request projectId="group/project" mrIid=42 includeChanges=true
```

### Fork Project
```
gitlab_fork_project projectId="source/group/project" namespace="NiceProjectQA" name="new-name"
```

## Tech Stack

- Node.js 20+
- TypeScript (ES modules)
- @modelcontextprotocol/sdk
