import type { XConfig } from "./config.js";
import { createOAuth1AuthorizationHeader } from "./oauth1.js";

export type QueryValue = string | number | boolean | undefined | null;
export type QueryParams = Record<string, QueryValue | QueryValue[]>;

export interface XClient {
  get(path: string, params?: QueryParams): Promise<unknown>;
}

export class XApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: string
  ) {
    super(message);
    this.name = "XApiError";
  }
}

function appendParams(url: URL, params: QueryParams = {}) {
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null) {
      continue;
    }

    if (Array.isArray(value)) {
      const filteredValues = value.filter(
        (entry): entry is string | number | boolean =>
          entry !== undefined && entry !== null && String(entry).length > 0
      );
      if (filteredValues.length > 0) {
        url.searchParams.set(key, filteredValues.map(String).join(","));
      }
      continue;
    }

    url.searchParams.set(key, String(value));
  }
}

function buildUrl(baseUrl: string, path: string, params?: QueryParams): URL {
  if (!path.startsWith("/2/")) {
    throw new Error("Only X API v2 paths are allowed. Example: /2/users/me");
  }

  const url = new URL(path, baseUrl.endsWith("/") ? baseUrl : `${baseUrl}/`);
  appendParams(url, params);
  return url;
}

export function createXClient(config: XConfig): XClient {
  return {
    async get(path: string, params?: QueryParams): Promise<unknown> {
      const url = buildUrl(config.apiBaseUrl, path, params);
      const headers = new Headers({
        Accept: "application/json",
        "User-Agent": "xcom-mcp/0.1.0"
      });

      if (config.auth.mode === "oauth1") {
        headers.set("Authorization", createOAuth1AuthorizationHeader("GET", url, config.auth));
      } else {
        headers.set("Authorization", `Bearer ${config.auth.bearerToken}`);
      }

      const response = await fetch(url, {
        method: "GET",
        headers
      });
      const responseBody = await response.text();

      if (!response.ok) {
        throw new XApiError(
          `X API request failed with ${response.status} ${response.statusText}`,
          response.status,
          responseBody
        );
      }

      if (!responseBody) {
        return {};
      }

      try {
        return JSON.parse(responseBody);
      } catch {
        return responseBody;
      }
    }
  };
}
