// Leave room for lead times and date differences between the browser and worker.
export function futureShipDate(days = 30) {
  return new Date(Date.now() + days * 86_400_000).toISOString().slice(0, 10);
}

export function orderDetails(
  customerPoNumber: string,
  shippingRegion = 'Great Lakes District',
) {
  return {
    customerPoNumber,
    requestedShipDate: futureShipDate(),
    shippingRegion,
  };
}
