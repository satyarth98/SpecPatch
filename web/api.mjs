import orders from "../demo-app/orders.json" with { type: "json" };
import specs from "../knowledge/reporting-spec.json" with { type: "json" };
import { executeRequest } from "../assistant/executor.mjs";
import { handleRpc } from "../assistant/tools.mjs";
import { generateFeature } from "../assistant/features.mjs";
import { selectOrders, paginate } from "../demo-app/orders-query.mjs";

export async function handleRequest(request, pageHtml, transport = handleRpc) {
  const url = new URL(request.url);
  if (url.pathname === "/" && request.method === "GET") {
    return new Response(pageHtml, { headers: { "Content-Type": "text/html; charset=utf-8" } });
  }
  if (url.pathname === "/api/runs" && request.method === "POST") {
    let input;
    try { input = await request.json(); }
    catch { return Response.json({error:"Enter a feature request."}, {status:400}); }
    const prompt = typeof input?.request === "string" ? input.request.trim() : "";
    if (!prompt || prompt.length > 500) {
      return Response.json({error:"Enter a feature request of 1–500 characters."}, {status:400});
    }
    return Response.json(await executeRequest(prompt, transport));
  }
  if (["/api/orders", "/api/orders.csv"].includes(url.pathname) && request.method === "GET") {
    const start = url.searchParams.get("start") || "";
    const end = url.searchParams.get("end") || "";
    const status = url.searchParams.get("status") || "";
    const validDate = value => !value || (/^\d{4}-\d{2}-\d{2}$/.test(value) &&
      Number.isFinite(Date.parse(value)) && new Date(value).toISOString().slice(0, 10) === value);
    if (!validDate(start) || !validDate(end) || (start && end && start > end)) {
      return Response.json({error:"Enter a valid date range."}, {status:400});
    }
    const dateFilter = generateFeature(specs.find(spec => spec.timeZone)).feature;
    const filtered = url.searchParams.get("dates") === "true" ? dateFilter(orders, {start,end}) : orders;
    if (url.pathname === "/api/orders.csv") {
      const csv = generateFeature(specs.find(spec => spec.columns)).feature(filtered,{status});
      return new Response(csv, {
        headers: {"Content-Type":"text/csv; charset=utf-8", "Content-Disposition":'attachment; filename="orders.csv"'}
      });
    }
    const matched = selectOrders(filtered,{status});
    const pageSize = 1;
    const pages = Math.max(1,Math.ceil(matched.length / pageSize));
    const page = Math.max(1,Math.min(pages,parseInt(url.searchParams.get("page"),10) || 1));
    return Response.json({rows:paginate(matched,page,pageSize),page,pages,total:matched.length});
  }
  return Response.json({error:"Not found."}, {status:404});
}
