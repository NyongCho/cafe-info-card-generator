export function normalizeIconClass(rawClass) {
  const cleaned = (rawClass || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .find((token) => token.startsWith("ph-"));

  return cleaned || "ph-question";
}

export function buildPhosphorClass(iconClass, extraClassName = "") {
  return ["ph", normalizeIconClass(iconClass), extraClassName]
    .filter(Boolean)
    .join(" ");
}
