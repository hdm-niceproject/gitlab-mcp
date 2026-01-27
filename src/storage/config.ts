import * as fs from 'fs';
import * as path from 'path';
import * as os from 'os';
import type { Config } from '../types/index.js';

const CONFIG_DIR = path.join(os.homedir(), '.gitlab-mcp');
const CONFIG_FILE = 'config.json';

export function getConfigDir(): string {
  return CONFIG_DIR;
}

export function getConfigPath(): string {
  const envPath = process.env.GITLAB_MCP_CONFIG;
  if (envPath) {
    return envPath.replace('~', os.homedir());
  }
  return path.join(CONFIG_DIR, CONFIG_FILE);
}

export function ensureConfigDir(): void {
  if (!fs.existsSync(CONFIG_DIR)) {
    fs.mkdirSync(CONFIG_DIR, { recursive: true });
  }
}

function loadConfigFromEnv(): Config | null {
  const baseUrl = process.env.GITLAB_BASE_URL;
  const apiToken = process.env.GITLAB_API_TOKEN;

  if (baseUrl && apiToken) {
    return {
      gitlab: {
        baseUrl,
        apiToken,
      },
      defaults: {
        project: process.env.GITLAB_DEFAULT_PROJECT,
      },
    };
  }

  return null;
}

export function loadConfig(): Config {
  // Try environment variables first (more secure)
  const envConfig = loadConfigFromEnv();
  if (envConfig) {
    return envConfig;
  }

  // Fall back to config file
  const configPath = getConfigPath();

  if (!fs.existsSync(configPath)) {
    throw new Error(
      'No configuration found.\n\n' +
      'Option 1 - Environment variables (recommended):\n' +
      '  GITLAB_BASE_URL=https://gitlab.yourcompany.com\n' +
      '  GITLAB_API_TOKEN=your-personal-access-token\n\n' +
      'Option 2 - Config file at: ' + configPath + '\n' +
      '  {\n' +
      '    "gitlab": {\n' +
      '      "baseUrl": "https://gitlab.yourcompany.com",\n' +
      '      "apiToken": "your-pat"\n' +
      '    }\n' +
      '  }\n\n' +
      'To get a PAT: GitLab -> User Settings -> Access Tokens -> Create'
    );
  }

  try {
    const content = fs.readFileSync(configPath, 'utf-8');
    const config = JSON.parse(content) as Config;
    validateConfig(config);
    return config;
  } catch (error) {
    if (error instanceof SyntaxError) {
      throw new Error('Invalid JSON in config file: ' + configPath);
    }
    throw error;
  }
}

function validateConfig(config: Config): void {
  if (!config.gitlab) {
    throw new Error('Missing "gitlab" section in config');
  }
  if (!config.gitlab.baseUrl) {
    throw new Error('Missing "gitlab.baseUrl" in config');
  }
  if (!config.gitlab.apiToken) {
    throw new Error('Missing "gitlab.apiToken" in config');
  }
}

export function configExists(): boolean {
  if (process.env.GITLAB_BASE_URL && process.env.GITLAB_API_TOKEN) {
    return true;
  }
  return fs.existsSync(getConfigPath());
}

export function getConfigSource(): 'env' | 'file' | 'none' {
  if (process.env.GITLAB_BASE_URL && process.env.GITLAB_API_TOKEN) {
    return 'env';
  }
  if (fs.existsSync(getConfigPath())) {
    return 'file';
  }
  return 'none';
}
