export function toDateOnly(input = new Date()) {
  const date = new Date(input);
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addDays(input, days) {
  const date = toDateOnly(input);
  date.setUTCDate(date.getUTCDate() + Number(days));
  return date;
}

export function dateKey(input = new Date()) {
  return toDateOnly(input).toISOString().slice(0, 10);
}
