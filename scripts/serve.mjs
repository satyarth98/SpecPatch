import { readFile } from "node:fs/promises";
import { createServer } from "node:http";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";
import { fileURLToPath } from "node:url";
import { handleRequest } from "../web/api.mjs";

const html = await readFile(new URL("../web/index.html", import.meta.url), "utf8");
const port = Number(process.env.PORT ?? 4173);

async function serve(request) {
  const child = spawn(process.execPath,[fileURLToPath(new URL("../assistant/mcp-stdio.mjs",import.meta.url))],{stdio:["pipe","pipe","inherit"]});
  const lines = createInterface({input:child.stdout})[Symbol.asyncIterator]();
  try {
    return await handleRequest(request, html, async message => {
      child.stdin.write(JSON.stringify(message) + "\n");
      if (!("id" in message)) return;
      const next = await lines.next();
      if (next.done) throw new Error("The MCP server exited.");
      return JSON.parse(next.value);
    });
  } finally {
    child.stdin.end();
  }
}

createServer(async (incoming,outgoing) => {
  try {
    const url = new URL(incoming.url, "http://127.0.0.1:" + port);
    const request = new Request(url,{
      method:incoming.method, headers:incoming.headers,
      ...(incoming.method === "POST" ? {body:incoming,duplex:"half"} : {})
    });
    const response = url.pathname === "/api/runs" ? await serve(request) : await handleRequest(request,html);
    outgoing.writeHead(response.status,Object.fromEntries(response.headers));
    outgoing.end(Buffer.from(await response.arrayBuffer()));
  } catch (error) {
    console.error(error.message);
    outgoing.writeHead(500,{"Content-Type":"application/json"});
    outgoing.end(JSON.stringify({error:"The workflow could not complete."}));
  }
}).listen(port,"127.0.0.1",() => console.log("SpecPatch at http://127.0.0.1:" + port));
