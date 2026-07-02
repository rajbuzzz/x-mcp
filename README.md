# X MCP

X MCP is a Codex plugin and Model Context Protocol server for read-only X API access.

It lets Codex use X API credentials that each user stores locally on their own machine. This repository does not include API keys, OAuth tokens, bearer tokens, or personal account data.

## What It Can Do

- Read the authenticated X profile
- Resolve users by username or id
- Fetch public tweets by id
- Fetch a user's recent tweets
- Fetch followers and following
- Search recent public posts where the user's X API plan allows it
- Make constrained read-only GET requests against X API v2 paths

## Install In Codex

Add this repository as a Codex plugin marketplace:

```bash
codex plugin marketplace add rajbuzzz/x-mcp --ref main
```

Install the plugin:

```bash
codex plugin add xcom-mcp@x-mcp
```

Restart Codex after installation so the MCP server is loaded.

## Configure Your Own X API Credentials

Create a private credential file on your own machine:

```bash
cp plugins/xcom-mcp/.env.example ~/.xcom-mcp.env
chmod 600 ~/.xcom-mcp.env
```

Edit `~/.xcom-mcp.env` and fill in one authentication path.

For OAuth 1.0a user context:

```bash
X_CONSUMER_KEY=your-consumer-key
X_CONSUMER_SECRET=your-consumer-secret
X_ACCESS_TOKEN=your-access-token
X_ACCESS_TOKEN_SECRET=your-access-token-secret
```

For app-only reads:

```bash
X_BEARER_TOKEN=your-bearer-token
```

Keep `~/.xcom-mcp.env` out of Git. The repository `.gitignore` excludes `.env`, `.env.*`, `*.env`, and `.xcom-mcp.env`.

## Manual Local Development

```bash
git clone https://github.com/rajbuzzz/x-mcp.git
cd x-mcp/plugins/xcom-mcp
npm install
npm run build
npm run typecheck
```

You can run the MCP server locally with:

```bash
npm start
```

## Included Files

- `.agents/plugins/marketplace.json` - Codex marketplace manifest
- `plugins/xcom-mcp/.codex-plugin/plugin.json` - plugin manifest
- `plugins/xcom-mcp/.mcp.json` - MCP server registration
- `plugins/xcom-mcp/src/` - TypeScript MCP server source
- `plugins/xcom-mcp/.env.example` - credential template with placeholders only
