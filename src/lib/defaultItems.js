export const DEFAULT_ROWS = 2;
export const DEFAULT_COLS = 4;
export const DEFAULT_BG_COLOR = "#ffffff";
export const DEFAULT_FG_COLOR = "#000000";

const defaultItemDefinitions = [
  { name: "와이파이", icon: "ph-wifi-high", enabled: true },
  { name: "콘센트", icon: "ph-plug-charging", enabled: true },
  { name: "주차", icon: "ph-car", enabled: true },
  { name: "화장실", icon: "ph-toilet", enabled: true },
  { name: "디저트", icon: "ph-cookie", enabled: true },
  { name: "좌석 편의성", icon: "ph-armchair", enabled: true },
  { name: "작업 친화도", icon: "ph-laptop", enabled: false },
  { name: "테라스", icon: "ph-flower", enabled: false },
  { name: "조용한 분위기", icon: "ph-user-sound", enabled: false },
  { name: "단체석", icon: "ph-users-three", enabled: false },
  { name: "디카페인", icon: "ph-coffee", enabled: false },
  { name: "원두 선택", icon: "ph-coffee-bean", enabled: false },
  { name: "브루잉", icon: "ph-drop-half-bottom", enabled: false },
  { name: "식수대", icon: "ph-pint-glass", enabled: false },
];

function createId() {
  if (globalThis.crypto?.randomUUID) {
    return globalThis.crypto.randomUUID();
  }

  return `item-${Math.random().toString(36).slice(2, 10)}`;
}

export function createDefaultItems() {
  return defaultItemDefinitions.map((item) => ({
    id: createId(),
    name: item.name,
    icon: item.icon,
    enabled: item.enabled,
  }));
}

export function createDefaultState() {
  return {
    rows: DEFAULT_ROWS,
    cols: DEFAULT_COLS,
    bgColor: DEFAULT_BG_COLOR,
    fgColor: DEFAULT_FG_COLOR,
    items: createDefaultItems(),
  };
}

export function createItem({ name, icon, enabled = true }) {
  return {
    id: createId(),
    name,
    icon,
    enabled,
  };
}
