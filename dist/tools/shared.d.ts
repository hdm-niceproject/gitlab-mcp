import { GitLabClient } from '../clients/gitlab-client.js';
import type { GitLabConfig } from '../types/index.js';
export interface Tool {
    name: string;
    description: string;
    inputSchema: {
        type: 'object';
        properties: Record<string, unknown>;
        required: string[];
    };
    handler: (args: Record<string, unknown>) => Promise<{
        content: {
            type: string;
            text: string;
        }[];
        isError?: boolean;
    }>;
}
export declare function initGitLabClient(config: GitLabConfig): void;
export declare function getClient(): GitLabClient;
export declare function formatError(error: unknown): {
    content: {
        type: string;
        text: string;
    }[];
    isError: boolean;
};
export declare function formatSuccess(data: unknown): {
    content: {
        type: string;
        text: string;
    }[];
};
/**
 * Format duration in seconds to human-readable format
 */
export declare function formatDuration(seconds: number | null): string;
/**
 * Truncate text to a maximum length
 */
export declare function truncate(text: string, maxLength: number): string;
//# sourceMappingURL=shared.d.ts.map