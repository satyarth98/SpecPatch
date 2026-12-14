import { test } from "node:test";
import assert from "node:assert/strict";
import { handleRequest } from "../web/api.mjs";

test("plans both features, cites the requirements, and verifies generated code", async () => {
  const response = await handleRequest(new Request("https://specpatch.example/api/runs",{
    method:"POST", body:JSON.stringify({request:"Add CSV export and a date range filter."})
  }),"");
  const report = await response.json();
  assert.equal(report.supported,true);
  assert.deepEqual(report.features.map(feature=>feature.filename),["orders-export.mjs","orders-date-filter.mjs"]);
  assert.equal(report.plan.requirements.length,2);
  assert.ok(report.features.every(feature=>feature.checks.every(check=>check.pass)));
  assert.deepEqual(report.trace.map(step=>step.name),["retrieve_requirements","read_orders_query","build_feature","build_feature"]);
});

test("returns the matching page and exports all matching orders", async () => {
  const query = "?status=shipped&page=1&dates=true&start=2026-12-01&end=2026-12-05";
  const rows = await (await handleRequest(new Request("https://specpatch.example/api/orders"+query),"")).json();
  assert.equal(rows.total,2);
  assert.equal(rows.pages,2);
  assert.deepEqual(rows.rows.map(order => order.order_id),[101]);
  const csv = await handleRequest(new Request("https://specpatch.example/api/orders.csv"+query),"");
  assert.equal(await csv.text(),"order_id,status,total\r\n101,shipped,49.00\r\n103,shipped,25.00\r\n");
});

test("rejects invalid input and identifies an unsupported workflow",async () => {
  const invalid = await handleRequest(new Request("https://specpatch.example/api/orders?start=2026-02-30"),"");
  assert.equal(invalid.status,400);
  const response = await handleRequest(new Request("https://specpatch.example/api/runs",{
    method:"POST",body:JSON.stringify({request:"Create a packing slip"})
  }),"");
  assert.equal((await response.json()).supported,false);
});
