export function formatEtb(amount: number) {
  return `ETB ${amount.toLocaleString('en-ET', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}
