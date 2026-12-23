const sekFormatter = new Intl.NumberFormat("en-GB", {
  maximumFractionDigits: 0,
  signDisplay: "negative", // never show "-0"
});

/** Formats an amount in Swedish kronor for display, e.g. 17550 -> "17,550 kr". */
export function formatSek(amount: number): string {
  return `${sekFormatter.format(amount)} kr`;
}
