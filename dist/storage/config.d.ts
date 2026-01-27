import type { Config } from '../types/index.js';
export declare function getConfigDir(): string;
export declare function getConfigPath(): string;
export declare function ensureConfigDir(): void;
export declare function loadConfig(): Config;
export declare function configExists(): boolean;
export declare function getConfigSource(): 'env' | 'file' | 'none';
//# sourceMappingURL=config.d.ts.map