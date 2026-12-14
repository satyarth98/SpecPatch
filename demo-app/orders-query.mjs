export function selectOrders(orders, { status = "" } = {}) {
  return orders.filter(order => !status || order.status === status);
}

export function paginate(orders, page, pageSize = 2) {
  return orders.slice((page - 1) * pageSize, page * pageSize);
}
