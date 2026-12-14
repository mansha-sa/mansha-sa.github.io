export function normalizeBarcode(value) {
  return String(value).replace(/[٠-٩۰-۹]/g, c => String(c.charCodeAt(0) - (c.charCodeAt(0) >= 1776 ? 1776 : 1632))).replace(/[\s-]/g, "");
}

export function validateBarcode(value) {
  const code = normalizeBarcode(value);

  if (!/^\d+$/.test(code)) return false;
  if (![8, 12, 13, 14].includes(code.length)) return false;

  let sum = 0;
  let weight = 3;

  for (let i = code.length - 2; i >= 0; i--) {
    sum += Number(code[i]) * weight;
    weight = weight === 3 ? 1 : 3;
  }

  return (10 - sum % 10) % 10 === Number(code.at(-1));
}

export function lookupPrefix(value, prefixes) {
  const code = normalizeBarcode(value);

  if (!validateBarcode(code)) return null;

  if (![12, 13].includes(code.length)) return null;

  const normalized = code.length === 12 ? "0" + code : code;
  const prefix = Number(normalized.slice(0, 3));

  return prefixes.find(
    item => prefix >= item.start && prefix <= item.end
  ) || null;
}

export function evaluateOrigin(country, preferences) {
  if (!country) return "unverified";

  if (preferences.avoid.includes(country)) {
    return "avoid";
  }

  if (preferences.preferred.includes(country)) {
    return "preferred";
  }

  return "neutral";
}
