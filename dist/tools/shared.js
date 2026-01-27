import { GitLabClient } from '../clients/gitlab-client.js';
let client = null;
export function initGitLabClient(config) {
    client = new GitLabClient(config);
}
export function getClient() {
    if (!client) {
        throw new Error('GitLab client not initialized. Call initGitLabClient first.');
    }
    return client;
}
export function formatError(error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
        content: [{ type: 'text', text: `Error: ${message}` }],
        isError: true,
    };
}
export function formatSuccess(data) {
    return {
        content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
    };
}
/**
 * Format duration in seconds to human-readable format
 */
export function formatDuration(seconds) {
    if (seconds === null || seconds === undefined)
        return 'N/A';
    if (seconds < 60)
        return `${Math.round(seconds)}s`;
    if (seconds < 3600)
        return `${Math.floor(seconds / 60)}m ${Math.round(seconds % 60)}s`;
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
}
/**
 * Truncate text to a maximum length
 */
export function truncate(text, maxLength) {
    if (text.length <= maxLength)
        return text;
    return text.slice(0, maxLength - 3) + '...';
}
//# sourceMappingURL=shared.js.map