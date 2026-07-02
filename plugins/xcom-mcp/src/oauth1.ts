import { createHmac, randomBytes } from "node:crypto";
import type { XAuthConfig } from "./config.js";

type OAuth1Config = Extract<XAuthConfig, { mode: "oauth1" }>;

function percentEncode(value: string): string {
  return encodeURIComponent(value).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`
  );
}

function collectQueryParams(url: URL): Array<[string, string]> {
  const params: Array<[string, string]> = [];
  for (const [key, value] of url.searchParams.entries()) {
    params.push([key, value]);
  }
  return params;
}

function normalizeParams(params: Array<[string, string]>): string {
  return params
    .map(([key, value]) => [percentEncode(key), percentEncode(value)] as const)
    .sort(([leftKey, leftValue], [rightKey, rightValue]) => {
      if (leftKey === rightKey) {
        return leftValue.localeCompare(rightValue);
      }
      return leftKey.localeCompare(rightKey);
    })
    .map(([key, value]) => `${key}=${value}`)
    .join("&");
}

function signatureBaseUrl(url: URL): string {
  return `${url.protocol}//${url.host}${url.pathname}`;
}

export function createOAuth1AuthorizationHeader(
  method: string,
  url: URL,
  config: OAuth1Config
): string {
  const oauthParams: Array<[string, string]> = [
    ["oauth_consumer_key", config.consumerKey],
    ["oauth_nonce", randomBytes(16).toString("hex")],
    ["oauth_signature_method", "HMAC-SHA1"],
    ["oauth_timestamp", Math.floor(Date.now() / 1000).toString()],
    ["oauth_token", config.accessToken],
    ["oauth_version", "1.0"]
  ];

  const allParams = [...collectQueryParams(url), ...oauthParams];
  const normalizedParams = normalizeParams(allParams);
  const baseString = [
    method.toUpperCase(),
    percentEncode(signatureBaseUrl(url)),
    percentEncode(normalizedParams)
  ].join("&");

  const signingKey = `${percentEncode(config.consumerSecret)}&${percentEncode(
    config.accessTokenSecret
  )}`;
  const signature = createHmac("sha1", signingKey)
    .update(baseString)
    .digest("base64");

  const headerParams = [...oauthParams, ["oauth_signature", signature] as [string, string]]
    .map(([key, value]) => `${percentEncode(key)}="${percentEncode(value)}"`)
    .join(", ");

  return `OAuth ${headerParams}`;
}
