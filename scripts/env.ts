import { execFileSync } from "node:child_process";
import { existsSync } from "node:fs";

/** Uses .env, or the GitHub CLI session when there is no token in it. */
export function loadToken(): "GITHUB_TOKEN" | "gh CLI" {
  if (existsSync(".env")) process.loadEnvFile(".env");
  if (process.env.GITHUB_TOKEN) return "GITHUB_TOKEN";
  process.env.GITHUB_TOKEN = execFileSync("gh", ["auth", "token"], { encoding: "utf8" }).trim();
  return "gh CLI";
}
