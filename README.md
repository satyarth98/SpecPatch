# SpecPatch

SpecPatch turns two supported Orders dashboard requests into generated code with cited reporting requirements, an MCP tool trace, and checks against fictional orders.

## Run locally

Use Node.js 22 or later. No dependencies or credentials are required.

```sh
npm test
npm start
```

Open http://127.0.0.1:4173. Choose CSV export, Date range, or Both features, then select **Run workflow**. After a successful run the preview enables the corresponding feature, and the results provide downloadable JavaScript modules.

## Sample orders

Edit `demo-app/orders.json` to view different orders. Each row has numeric `order_id`, a `status` of `shipped`, `pending`, or `delivered`, numeric `total`, and an ISO 8601 `created_at` timestamp with an explicit timezone. Keep the shipped and date boundary fixtures if you want the built-in checks to keep using their original expected values. Replace production rows with anonymized or fictional samples.

## Architecture and scope

The demo uses keyword retrieval from `knowledge/reporting-spec.json`, a rules-based planner, and a constrained executor. Feature modules are generated from the retrieved rules using reviewed code templates. The local server opens a real MCP stdio subprocess. The hosted Worker uses the same JSON-RPC handlers in-process. The demo reads the bundled Orders query and generates downloadable source. Live GitHub, external repositories, and model-driven code editing are outside this version.

Run `npm run build` to create the dependency-free Worker entry point at `dist/server/index.js`.
