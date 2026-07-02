#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { loadConfig } from "./config.js";
import { createXClient, XApiError, type QueryParams, type XClient } from "./xClient.js";

const server = new McpServer({
  name: "xcom-mcp",
  version: "0.1.0"
});

let xClient: XClient | undefined;

const fieldList = z.array(z.string().min(1)).optional();
const id = z.string().min(1);

function textResult(data: unknown) {
  return {
    content: [
      {
        type: "text" as const,
        text: typeof data === "string" ? data : JSON.stringify(data, null, 2)
      }
    ]
  };
}

function errorResult(error: unknown) {
  if (error instanceof XApiError) {
    return textResult({
      error: error.message,
      status: error.status,
      body: safeJson(error.body)
    });
  }

  if (error instanceof Error) {
    return textResult({ error: error.message });
  }

  return textResult({ error: String(error) });
}

function safeJson(value: string): unknown {
  try {
    return JSON.parse(value);
  } catch {
    return value;
  }
}

function optionalParams(params: QueryParams): QueryParams {
  return Object.fromEntries(
    Object.entries(params).filter(([, value]) => {
      if (value === undefined || value === null) {
        return false;
      }
      if (Array.isArray(value)) {
        return value.length > 0;
      }
      return String(value).length > 0;
    })
  );
}

function getXClient(): XClient {
  xClient ??= createXClient(loadConfig());
  return xClient;
}

server.tool(
  "x_get_me",
  "Read the X profile for the authenticated user.",
  {
    expansions: fieldList,
    user_fields: fieldList,
    tweet_fields: fieldList
  },
  async (args) => {
    try {
      return textResult(
        await getXClient().get(
          "/2/users/me",
          optionalParams({
            expansions: args.expansions,
            "user.fields": args.user_fields,
            "tweet.fields": args.tweet_fields
          })
        )
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);

server.tool(
  "x_get_user",
  "Read an X user by username or user id.",
  {
    username: z.string().min(1).optional(),
    user_id: id.optional(),
    expansions: fieldList,
    user_fields: fieldList,
    tweet_fields: fieldList
  },
  async (args) => {
    try {
      if (!args.username && !args.user_id) {
        throw new Error("Provide either username or user_id.");
      }

      const path = args.username
        ? `/2/users/by/username/${encodeURIComponent(args.username)}`
        : `/2/users/${encodeURIComponent(args.user_id ?? "")}`;

      return textResult(
        await getXClient().get(
          path,
          optionalParams({
            expansions: args.expansions,
            "user.fields": args.user_fields,
            "tweet.fields": args.tweet_fields
          })
        )
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);

server.tool(
  "x_get_tweet",
  "Read a tweet by id.",
  {
    tweet_id: id,
    expansions: fieldList,
    tweet_fields: fieldList,
    user_fields: fieldList,
    media_fields: fieldList,
    poll_fields: fieldList,
    place_fields: fieldList
  },
  async (args) => {
    try {
      return textResult(
        await getXClient().get(
          `/2/tweets/${encodeURIComponent(args.tweet_id)}`,
          optionalParams({
            expansions: args.expansions,
            "tweet.fields": args.tweet_fields,
            "user.fields": args.user_fields,
            "media.fields": args.media_fields,
            "poll.fields": args.poll_fields,
            "place.fields": args.place_fields
          })
        )
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);

server.tool(
  "x_get_user_tweets",
  "Read recent tweets posted by a user.",
  {
    user_id: id,
    max_results: z.number().int().min(5).max(100).default(10),
    exclude: z.array(z.enum(["retweets", "replies"])).optional(),
    since_id: id.optional(),
    until_id: id.optional(),
    expansions: fieldList,
    tweet_fields: fieldList,
    user_fields: fieldList,
    media_fields: fieldList
  },
  async (args) => {
    try {
      return textResult(
        await getXClient().get(
          `/2/users/${encodeURIComponent(args.user_id)}/tweets`,
          optionalParams({
            max_results: args.max_results,
            exclude: args.exclude,
            since_id: args.since_id,
            until_id: args.until_id,
            expansions: args.expansions,
            "tweet.fields": args.tweet_fields,
            "user.fields": args.user_fields,
            "media.fields": args.media_fields
          })
        )
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);

server.tool(
  "x_search_recent",
  "Search recent public tweets. Availability depends on the X app's plan.",
  {
    query: z.string().min(1),
    max_results: z.number().int().min(10).max(100).default(10),
    start_time: z.string().datetime().optional(),
    end_time: z.string().datetime().optional(),
    since_id: id.optional(),
    until_id: id.optional(),
    sort_order: z.enum(["recency", "relevancy"]).optional(),
    expansions: fieldList,
    tweet_fields: fieldList,
    user_fields: fieldList,
    media_fields: fieldList
  },
  async (args) => {
    try {
      return textResult(
        await getXClient().get(
          "/2/tweets/search/recent",
          optionalParams({
            query: args.query,
            max_results: args.max_results,
            start_time: args.start_time,
            end_time: args.end_time,
            since_id: args.since_id,
            until_id: args.until_id,
            sort_order: args.sort_order,
            expansions: args.expansions,
            "tweet.fields": args.tweet_fields,
            "user.fields": args.user_fields,
            "media.fields": args.media_fields
          })
        )
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);

server.tool(
  "x_get_followers",
  "Read followers for an X user.",
  {
    user_id: id,
    max_results: z.number().int().min(1).max(1000).default(100),
    pagination_token: z.string().min(1).optional(),
    expansions: fieldList,
    user_fields: fieldList,
    tweet_fields: fieldList
  },
  async (args) => {
    try {
      return textResult(
        await getXClient().get(
          `/2/users/${encodeURIComponent(args.user_id)}/followers`,
          optionalParams({
            max_results: args.max_results,
            pagination_token: args.pagination_token,
            expansions: args.expansions,
            "user.fields": args.user_fields,
            "tweet.fields": args.tweet_fields
          })
        )
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);

server.tool(
  "x_get_following",
  "Read accounts followed by an X user.",
  {
    user_id: id,
    max_results: z.number().int().min(1).max(1000).default(100),
    pagination_token: z.string().min(1).optional(),
    expansions: fieldList,
    user_fields: fieldList,
    tweet_fields: fieldList
  },
  async (args) => {
    try {
      return textResult(
        await getXClient().get(
          `/2/users/${encodeURIComponent(args.user_id)}/following`,
          optionalParams({
            max_results: args.max_results,
            pagination_token: args.pagination_token,
            expansions: args.expansions,
            "user.fields": args.user_fields,
            "tweet.fields": args.tweet_fields
          })
        )
      );
    } catch (error) {
      return errorResult(error);
    }
  }
);

server.tool(
  "x_api_get",
  "Make a constrained read-only GET request to an X API v2 path.",
  {
    path: z.string().regex(/^\/2\/[A-Za-z0-9_./:-]+$/),
    params: z.record(z.union([z.string(), z.number(), z.boolean(), z.array(z.string())])).optional()
  },
  async (args) => {
    try {
      return textResult(await getXClient().get(args.path, args.params));
    } catch (error) {
      return errorResult(error);
    }
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
