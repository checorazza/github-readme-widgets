import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { GET as languages } from "../api/languages.js";
import { GET as streak } from "../api/streak.js";
import { loadToken } from "./env.js";

const port = 4321;
const routes: Record<string, (request: Request) => Promise<Response>> = {
  "/api/streak": streak,
  "/api/languages": languages,
};

console.log(`Using token from ${loadToken()}`);
createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${port}`);
  if (url.pathname === "/") {
    res.setHeader("Content-Type", "text/html; charset=utf-8");
    res.end(await readFile("public/index.html"));
    return;
  }
  const handler = routes[url.pathname];
  if (!handler) {
    res.writeHead(404).end();
    return;
  }
  const response = await handler(new Request(url));
  res.writeHead(response.status, Object.fromEntries(response.headers));
  res.end(await response.text());
}).listen(port, "127.0.0.1", () => console.log(`http://localhost:${port}`));
