import orders from "../demo-app/orders.json" with { type: "json" };
import { generateFeature } from "./features.mjs";
import { selectOrders, paginate } from "../demo-app/orders-query.mjs";
import { retrieveRequirements } from "./planner.mjs";

const demoExpectedCsv = "order_id,status,total\r\n101,shipped,49.00\r\n103,shipped,25.00\r\n";
const toolDefinitions = [
  ["retrieve_requirements", "Search the sample reporting specification", "request"],
  ["read_orders_query", "Read the demo app's order filtering and pagination"],
  ["build_feature", "Generate an Orders feature and verify it against sample data", "requirementId"]
];

function runTool(name, args) {
  if (name === "retrieve_requirements") return retrieveRequirements(args.request);
  if (name === "read_orders_query") return [selectOrders.toString(), paginate.toString()].join("\n\n");
  if (name !== "build_feature") throw new Error("Unknown MCP tool.");
  const spec = retrieveRequirements("CSV export date range").find(item => item.id === args.requirementId);
  if (!spec) throw new Error("Unknown requirement.");
  const { filename, code, feature } = generateFeature(spec);
  if (spec.columns) {
    const csv = feature(orders, { status: "shipped" });
    return { filename, code, csv, checks: [
      { label: "Both shipped orders are exported across pages, with only approved columns", pass: csv === demoExpectedCsv }
    ] };
  }
  const selected = feature(orders, { start: "2026-12-07", end: "2026-12-07" }).map(order => order.order_id);
  return { filename, code, selected, checks: [
    { label: "Last second on Dec 7 in Asia/Kolkata is included", pass: selected.includes(104) },
    { label: "Midnight on Dec 8 in Asia/Kolkata is excluded", pass: !selected.includes(105) },
    { label: "Blank inputs keep the full dataset", pass: feature(orders).length === orders.length }
  ] };
}

export function handleRpc({ id, method, params = {} }) {
  if (method === "notifications/initialized") return null;
  const response = { jsonrpc: "2.0", id };
  if (method === "initialize") return { ...response, result: {
    protocolVersion: "2025-11-25", capabilities: { tools: {} },
    serverInfo: { name: "specpatch-orders", version: "1.0.0" }
  } };
  if (method === "tools/list") return { ...response, result: { tools: toolDefinitions.map(([name, description, argument]) => ({
    name, description, inputSchema: { type: "object", properties: argument ? { [argument]: { type: "string" } } : {}, required: argument ? [argument] : [] }
  })) } };
  if (method === "tools/call") {
    try {
      const value = runTool(params.name, params.arguments ?? {});
      return { ...response, result: { content: [{ type: "text", text: JSON.stringify(value) }] } };
    } catch (error) {
      return { ...response, result: { isError: true, content: [{ type: "text", text: error.message }] } };
    }
  }
  return { ...response, error: { code: -32601, message: "Method not found" } };
}
