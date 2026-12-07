export function formatINR(value, alwaysShowDecimals = true) {
  const num = Number(value || 0);
  return num.toLocaleString('en-IN', {
    minimumFractionDigits: alwaysShowDecimals ? 2 : num % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  });
}