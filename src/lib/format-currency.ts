export function formatPlanPrice(priceCents: number, currency: string): string {
  const amount = priceCents / 100;
  const formatted = Number.isInteger(amount)
    ? amount.toLocaleString("en-PH")
    : amount.toFixed(2);
  if (currency.toUpperCase() === "PHP") {
    return `₱${formatted}`;
  }
  return `$${formatted}`;
}
