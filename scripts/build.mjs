import { readFile, mkdir, writeFile } from "node:fs/promises";
const root = new URL("../", import.meta.url);
const read = path => readFile(new URL(path,root),"utf8");
const html = await read("web/index.html");
const specs = await read("knowledge/reporting-spec.json");
const orders = await read("demo-app/orders.json");
const modules = [
  "demo-app/orders-query.mjs", "assistant/planner.mjs", "assistant/features.mjs",
  "assistant/tools.mjs", "assistant/executor.mjs", "web/api.mjs"
];
const bundled = await Promise.all(modules.map(async path =>
  (await read(path)).replace(/^import .*;\r?\n/gm,"")));
const dir = new URL("dist/server/",root);
await mkdir(dir,{recursive:true});
await writeFile(new URL("index.js",dir),[
  "const specs = " + specs + ";",
  "const orders = " + orders + ";",
  ...bundled,
  "const pageHtml = " + JSON.stringify(html) + ";",
  "export default { fetch(request) { return handleRequest(request,pageHtml); } };"
].join("\n"));
