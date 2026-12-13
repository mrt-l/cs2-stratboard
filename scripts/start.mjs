import { readFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname } from "node:path";

// The release manifest is generated at build time. HTTP requests only select
// entries in memory, never filesystem paths or arbitrary files beside the ZIP.
const read = file => readFileSync(new URL(file, import.meta.url));
const { files, headers } = JSON.parse(read("manifest.json"));
const types = {
  ".html": "text/html; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
};
const assets = new Map(files.map(file => {
  const type = types[extname(file)];
  if (!type) throw new Error("Unknown asset type: " + file);
  return ["/" + file, { type, body: read("site/" + file) }];
}));
assets.set("/", assets.get("/index.html"));

const address = "127.0.0.1:3100";
const server = createServer((request, response) => {
  response.setHeaders(new Headers({ ...headers, "Cache-Control": "no-store" }));
  if (request.headers.host !== address) return response.writeHead(400).end();
  if (request.method !== "GET" && request.method !== "HEAD") {
    return response.writeHead(405, { Allow: "GET, HEAD" }).end();
  }
  const asset = assets.get(request.url.split("?")[0]);
  if (!asset) return response.writeHead(404).end();
  response.writeHead(200, { "Content-Type": asset.type, "Content-Length": asset.body.length });
  response.end(request.method === "HEAD" ? undefined : asset.body);
});

server.on("error", error => {
  console.error(error.code === "EADDRINUSE" ? "Port 3100 is already in use. Close the other server and try again." : error.message);
  process.exitCode = 1;
});
server.listen(3100, "127.0.0.1", () => console.log("Open http://" + address + "/  (Ctrl+C to stop)"));
