import { createInterface } from "node:readline";
import { handleRpc } from "./tools.mjs";

for await (const line of createInterface({ input: process.stdin })) {
  try {
    const response = handleRpc(JSON.parse(line));
    if (response) process.stdout.write(JSON.stringify(response) + "\n");
  } catch {
    process.stdout.write(JSON.stringify({
      jsonrpc: "2.0", id: null, error: { code: -32700, message: "Parse error" }
    }) + "\n");
  }
}
