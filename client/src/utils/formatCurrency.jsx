export function formatINR(value, alwaysShowDecimals = true) {
  const safeNum = Math.max(0, Number(value || 0));
  return safeNum.toLocaleString('en-IN', {
    minimumFractionDigits: alwaysShowDecimals ? 2 : safeNum % 1 !== 0 ? 2 : 0,
    maximumFractionDigits: 2,
  });
}