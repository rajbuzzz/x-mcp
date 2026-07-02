import "dotenv/config";

export type XAuthConfig =
  | {
      mode: "oauth1";
      consumerKey: string;
      consumerSecret: string;
      accessToken: string;
      accessTokenSecret: string;
    }
  | {
      mode: "bearer";
      bearerToken: string;
    };

export interface XConfig {
  apiBaseUrl: string;
  auth: XAuthConfig;
}

function readEnv(name: string): string | undefined {
  const value = process.env[name]?.trim();
  return value ? value : undefined;
}

export function loadConfig(): XConfig {
  const apiBaseUrl = readEnv("X_API_BASE_URL") ?? "https://api.x.com";
  const consumerKey = readEnv("X_CONSUMER_KEY");
  const consumerSecret = readEnv("X_CONSUMER_SECRET");
  const accessToken = readEnv("X_ACCESS_TOKEN");
  const accessTokenSecret = readEnv("X_ACCESS_TOKEN_SECRET");
  const bearerToken = readEnv("X_BEARER_TOKEN");

  if (consumerKey && consumerSecret && accessToken && accessTokenSecret) {
    return {
      apiBaseUrl,
      auth: {
        mode: "oauth1",
        consumerKey,
        consumerSecret,
        accessToken,
        accessTokenSecret
      }
    };
  }

  if (bearerToken) {
    return {
      apiBaseUrl,
      auth: {
        mode: "bearer",
        bearerToken
      }
    };
  }

  throw new Error(
    "Missing X API credentials. Set either X_BEARER_TOKEN or all OAuth 1.0a values: X_CONSUMER_KEY, X_CONSUMER_SECRET, X_ACCESS_TOKEN, X_ACCESS_TOKEN_SECRET."
  );
}
