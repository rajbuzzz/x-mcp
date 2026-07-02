# X.com MCP Codex Plugin

This Codex plugin registers the `xcom` MCP server and runs the bundled read-only X API server.

Credentials are not stored in the plugin manifest or in this repository. Each user supplies their own X API credentials in a private local file.

## Credentials

The launcher reads credentials from:

```bash
~/.xcom-mcp.env
```

OAuth 1.0a user-context requests need all four values:

```bash
X_CONSUMER_KEY=your-consumer-key
X_CONSUMER_SECRET=your-consumer-secret
X_ACCESS_TOKEN=your-access-token
X_ACCESS_TOKEN_SECRET=your-access-token-secret
```

For app-only reads, use `X_BEARER_TOKEN` instead.

## Setup

From this directory:

```bash
npm install
npm run build
cp .env.example ~/.xcom-mcp.env
chmod 600 ~/.xcom-mcp.env
```

Then edit `~/.xcom-mcp.env` with your own credentials.

The Codex launcher also tries to run `npm install` and `npm run build` automatically the first time it starts if `dist/index.js` is missing.
