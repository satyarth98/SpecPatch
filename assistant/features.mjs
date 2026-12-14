import { selectOrders } from "../demo-app/orders-query.mjs";

export function dateFeature(timeZone) {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone, year: "numeric", month: "2-digit", day: "2-digit"
  });
  return function filterOrdersByDate(orders, { start = "", end = "" } = {}) {
    if (start && end && start > end) throw new RangeError("Start date must precede end date.");
    return orders.filter(order => {
      const parts = Object.fromEntries(formatter.formatToParts(new Date(order.created_at)).map(part => [part.type, part.value]));
      const localDate = [parts.year, parts.month, parts.day].join("-");
      return (!start || localDate >= start) && (!end || localDate <= end);
    });
  };
}

export function csvFeature(columns) {
  function encodeCell(value) {
    const cell = String(value ?? "");
    return /[",\r\n]/.test(cell) ? '"' + cell.replaceAll('"', '""') + '"' : cell;
  }
  return function exportOrders(orders, filters) {
    const filtered = selectOrders(orders, filters);
    const body = filtered.map(order => columns.map(column => encodeCell(
      column === "total" ? Number(order.total).toFixed(2) : order[column]
    )).join(","));
    return [columns.join(","), ...body].join("\r\n") + "\r\n";
  };
}

export function generateFeature(spec) {
  if (spec.columns) {
    return {
      filename: "orders-export.mjs",
      code: 'import { selectOrders } from "./orders-query.mjs";\n\n' + csvFeature.toString() +
        "\n\nexport const exportOrders = csvFeature(" + JSON.stringify(spec.columns) + ");\n",
      feature: csvFeature(spec.columns)
    };
  }
  return {
    filename: "orders-date-filter.mjs",
    code: dateFeature.toString() +
      "\n\nexport const filterOrdersByDate = dateFeature(" + JSON.stringify(spec.timeZone) + ");\n",
    feature: dateFeature(spec.timeZone)
  };
}
