/**
 * Model Context Protocol (MCP) server configurations
 *
 * Required MCP Servers:
 * 1. GitHub - For PR/repo operations
 * 2. ESLint - For code linting and style analysis
 *
 * Documentation:
 * - MCP Protocol: https://modelcontextprotocol.io
 * - GitHub MCP: https://github.com/github/github-mcp-server
 * - ESLint MCP: https://eslint.org/docs/latest/use/mcp
 */
export const mcpServersConfig = {
    /**
     * GitHub MCP Server
     * Provides tools for GitHub API operations
     *
     * Configuration:
     * - type: 'stdio' - Uses standard input/output for process communication
     * - command: 'npx' - Runs npm packages without installation
     * - args: ['-y', '@modelcontextprotocol/server-github'] - Installs and runs the GitHub MCP server
     * - env: Maps GITHUB_TOKEN from .env to GITHUB_PERSONAL_ACCESS_TOKEN
     *
     * Note: GITHUB_TOKEN is optional (recommended for private repos and higher rate limits).
     * The GitHub MCP server expects GITHUB_PERSONAL_ACCESS_TOKEN as the env var name.
     * We map our GITHUB_TOKEN from .env to this expected name.
     */
    github: {
        type: 'stdio',
        command: 'npx',
        args: ['-y', '@modelcontextprotocol/server-github'],
        env: { GITHUB_PERSONAL_ACCESS_TOKEN: process.env.GITHUB_TOKEN || '' }
    },
    /**
     * ESLint MCP Server
     * Provides tools for linting and code quality analysis
     *
     * Configuration:
     * - type: 'stdio' - Uses standard input/output for process communication
     * - command: 'npx' - Runs npm packages without installation
     * - args: ['-y', '@eslint/mcp@latest'] - Installs and runs the latest ESLint MCP server
     * - env: {} - No authentication required
     */
    eslint: {
        type: 'stdio',
        command: 'npx',
        args: ['-y', '@eslint/mcp@latest'],
        env: {}
    }
};
//# sourceMappingURL=mcp.config.js.map