import phosphorIconSlugs from "./phosphorIconSlugs.json";

const ICON_KEYWORD_OVERRIDES = {
  "wifi-high": ["wifi", "internet", "wireless", "와이파이"],
  "plug-charging": ["plug", "socket", "charging", "콘센트", "전원"],
  car: ["car", "parking", "주차"],
  toilet: ["toilet", "restroom", "bathroom", "화장실"],
  cookie: ["cookie", "dessert", "snack", "디저트"],
  armchair: ["chair", "seat", "comfort", "좌석"],
  laptop: ["laptop", "work", "desk", "작업"],
  flower: ["flower", "terrace", "garden", "테라스"],
  coffee: ["coffee", "cafe", "drink", "커피"],
  dog: ["dog", "pet", "animal", "애견"],
  "book-open": ["book", "reading", "study", "책"],
  "music-notes": ["music", "audio", "sound", "음악"],
  utensils: ["food", "meal", "dining", "식사"],
  lightning: ["fast", "power", "energy", "번개"],
  question: ["question", "default", "help", "기본"],
};

function formatIconLabel(slug) {
  return slug
    .split("-")
    .map((token) => {
      if (token.length <= 2) {
        return token.toUpperCase();
      }

      return token.charAt(0).toUpperCase() + token.slice(1);
    })
    .join(" ");
}

function buildKeywords(slug) {
  const tokens = slug.split("-");

  return Array.from(
    new Set([
      slug,
      ...tokens,
      tokens.join(" "),
      tokens.join(""),
      ...(ICON_KEYWORD_OVERRIDES[slug] || []),
    ]),
  );
}

function buildSearchText({ icon, label, keywords }) {
  return [icon, label, ...keywords].join(" ").toLowerCase();
}

export const ICON_CATALOG = phosphorIconSlugs.map((slug) => {
  const entry = {
    icon: `ph-${slug}`,
    label: formatIconLabel(slug),
    keywords: buildKeywords(slug),
  };

  return {
    ...entry,
    searchText: buildSearchText(entry),
  };
});

export function searchIcons(query) {
  const normalizedQuery = query.trim().toLowerCase();

  if (!normalizedQuery) {
    return ICON_CATALOG;
  }

  const queryTokens = normalizedQuery.split(/\s+/).filter(Boolean);

  return ICON_CATALOG.filter(({ searchText }) =>
    queryTokens.every((token) => searchText.includes(token)),
  );
}
