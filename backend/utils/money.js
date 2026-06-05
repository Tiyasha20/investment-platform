export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

export function addMoney(a, b) {
  return roundMoney(Number(a || 0) + Number(b || 0));
}

export function percentOf(amount, percent) {
  return roundMoney(Number(amount || 0) * (Number(percent || 0) / 100));
}
