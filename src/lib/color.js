export function toAlphaColor(color, alpha) {
  const normalizedColor = color.trim();
  const normalizedAlpha = Number(alpha.toFixed(2));
  const shortHexMatch = normalizedColor.match(/^#([\da-fA-F]{3})$/);
  const longHexMatch = normalizedColor.match(/^#([\da-fA-F]{6})$/);

  if (shortHexMatch) {
    const [r, g, b] = shortHexMatch[1].split("").map((channel) =>
      Number.parseInt(channel.repeat(2), 16),
    );

    return `rgba(${r}, ${g}, ${b}, ${normalizedAlpha})`;
  }

  if (longHexMatch) {
    const hex = longHexMatch[1];
    const r = Number.parseInt(hex.slice(0, 2), 16);
    const g = Number.parseInt(hex.slice(2, 4), 16);
    const b = Number.parseInt(hex.slice(4, 6), 16);

    return `rgba(${r}, ${g}, ${b}, ${normalizedAlpha})`;
  }

  return normalizedColor;
}
