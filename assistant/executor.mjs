import { planRequest } from "./planner.mjs";

export async function executeRequest(request, transport) {
  let nextId = 0;
  async function send(method, params) {
    const response = await transport({ jsonrpc: "2.0", id: ++nextId, method, params });
    if (response.error) throw new Error(response.error.message);
    return response.result;
  }

  await send("initialize", {
    protocolVersion: "2025-11-25",
    capabilities: {},
    clientInfo: { name: "specpatch", version: "1.0.0" }
  });
  await transport({ jsonrpc: "2.0", method: "notifications/initialized" });
  const { tools } = await send("tools/list");
  const trace = [];
  async function call(name, args = {}) {
    if (!tools.some(tool => tool.name === name)) throw new Error("Missing MCP tool: " + name);
    const result = await send("tools/call", { name, arguments: args });
    if (result.isError) throw new Error(result.content[0].text);
    trace.push({ name, args });
    return JSON.parse(result.content[0].text);
  }

  const plan = planRequest(request, await call("retrieve_requirements", { request }));
  if (!plan.steps.length) return { plan, trace, supported: false, features: [] };
  const source = await call("read_orders_query");
  const features = [];
  for (const spec of plan.requirements) {
    features.push(await call("build_feature", { requirementId: spec.id }));
  }
  return { plan, trace, source, features, supported: true };
}
