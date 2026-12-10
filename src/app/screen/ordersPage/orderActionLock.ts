// The same order can appear in more than one tab while requests are in flight.
const pending = new Set<string>();

export function acquireOrderAction(memberId: string, orderId: string): boolean {
  const key = `${memberId}:${orderId}`;
  if (pending.has(key)) return false;
  pending.add(key);
  return true;
}

export function releaseOrderAction(memberId: string, orderId: string): void {
  pending.delete(`${memberId}:${orderId}`);
}
