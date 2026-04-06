import { readFileSync } from "node:fs";
import { join } from "node:path";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, test, expect, vi } from "vitest";
import App from "../App";
import { toAlphaColor } from "../lib/color";
import { createDefaultItems } from "../lib/defaultItems";
import * as previewDragModule from "../lib/previewDrag";
import * as reorderModule from "../lib/reorderItems";

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

test("renders the cafe info card title", () => {
  render(<App />);

  expect(
    screen.getByRole("heading", { name: "카페 요약 이미지 생성기" }),
  ).toBeInTheDocument();
  expect(screen.getByText("Cafe Summary Generator")).toBeInTheDocument();
  expect(
    screen.getByText(
      "카페 정보를 골라서 보기 좋게 정리하고, 이미지로 바로 저장해보세요.",
    ),
  ).toBeInTheDocument();
});

test("renders a simple footer with github and coffee links", () => {
  render(<App />);

  expect(screen.getByRole("link", { name: "nyongcho" })).toHaveAttribute(
    "href",
    "https://github.com/nyongcho",
  );
  expect(
    screen.getByRole("link", { name: "Buy me a coffee" }),
  ).toHaveAttribute("href", "https://buymeacoffee.com/nyongcho");
});

test("uses a more compact footer font size", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");

  expect(css).toMatch(
    /\.footer-link\s*\{[\s\S]*?font-size:\s*clamp\(14px,\s*1\.45vw,\s*16px\);/,
  );
});

test("includes the extended cafe defaults as disabled optional items", () => {
  const items = createDefaultItems();

  expect(items).toEqual(
    expect.arrayContaining([
      expect.objectContaining({
        name: "조용한 분위기",
        icon: "ph-user-sound",
        enabled: false,
      }),
      expect.objectContaining({
        name: "단체석",
        icon: "ph-users-three",
        enabled: false,
      }),
      expect.objectContaining({
        name: "디카페인",
        icon: "ph-coffee",
        enabled: false,
      }),
      expect.objectContaining({
        name: "원두 선택",
        icon: "ph-coffee-bean",
        enabled: false,
      }),
      expect.objectContaining({
        name: "브루잉",
        icon: "ph-drop-half-bottom",
        enabled: false,
      }),
      expect.objectContaining({
        name: "식수대",
        icon: "ph-pint-glass",
        enabled: false,
      }),
    ]),
  );
});

test("keeps preview-first stacking enabled for coarse touch screens up to tablet widths", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");

  expect(css).toContain(
    "@media (max-width: 1120px) and (hover: none) and (pointer: coarse)",
  );
  expect(css).toContain(".preview-stage");
  expect(css).toContain("order: -1");
});

test("keeps preview-first stacking enabled when desktop layouts collapse to one column", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");

  expect(css).toContain(
    `@media (max-width: 720px) {
  .workspace-grid {
    grid-template-columns: 1fr;
  }

  .preview-stage {
    order: -1;
  }

  .control-rail {
    order: 1;
  }
}`,
  );
});

test("keeps workspace-grid as a layout-only wrapper", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");

  expect(css).toMatch(
    /\.workspace-grid\s*\{[\s\S]*?border:\s*0;[\s\S]*?background:\s*transparent;[\s\S]*?box-shadow:\s*none;[\s\S]*?backdrop-filter:\s*none;/,
  );
  expect(css).toMatch(
    /\.workspace-grid\s*\{[\s\S]*?max-width:\s*1080px;[\s\S]*?margin:\s*0 auto;/,
  );
});

test("keeps the preview capture grid corners square", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");

  expect(css).toMatch(
    /\.capture-grid\s*\{[\s\S]*?border-radius:\s*0;/,
  );
});

test("uses a slightly tighter item tile height", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");

  expect(css).toMatch(
    /\.item-tile\s*\{[\s\S]*?min-height:\s*64px;[\s\S]*?padding:\s*8px 12px;/,
  );
});

test("removes the faux capture frame around the exported image", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");

  expect(css).toMatch(
    /#capture-shell\s*\{[\s\S]*?padding:\s*0;[\s\S]*?background:\s*transparent;[\s\S]*?box-shadow:\s*none;/,
  );
  expect(css).toMatch(
    /\.capture-grid\s*\{[\s\S]*?border:\s*0;/,
  );
});

test("uses foreground color for the capture grid lines", () => {
  render(<App />);

  const previewGrid = document.getElementById("preview-grid");

  expect(previewGrid?.style.getPropertyValue("--capture-line-color")).toBe(
    "rgba(0, 0, 0, 0.22)",
  );
});

test("converts hex colors into alpha rgba strings for capture lines", () => {
  expect(toAlphaColor("#000000", 0.22)).toBe("rgba(0, 0, 0, 0.22)");
  expect(toAlphaColor("#abc", 0.18)).toBe("rgba(170, 187, 204, 0.18)");
});

test("centers the workspace title block", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");

  expect(css).toMatch(
    /\.workspace-topbar\s*\{[\s\S]*?justify-content:\s*center;/,
  );
  expect(css).toMatch(
    /\.workspace-brand\s*\{[\s\S]*?margin:\s*0 auto;[\s\S]*?text-align:\s*center;/,
  );
});

test("uses a slightly looser letter spacing for the main title", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");

  expect(css).toMatch(
    /\.workspace-brand h1\s*\{[\s\S]*?letter-spacing:\s*-0\.05em;/,
  );
});

test("loads Pretendard as the global UI font", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");
  const html = readFileSync(join(process.cwd(), "index.html"), "utf8");

  expect(css).toContain('"Pretendard Variable"');
  expect(html).toContain("pretendardvariable-dynamic-subset.min.css");
});

test("loads Sora and applies it to the workspace kicker", () => {
  const css = readFileSync(join(process.cwd(), "styles.css"), "utf8");
  const html = readFileSync(join(process.cwd(), "index.html"), "utf8");

  expect(html).toContain("family=Sora:wght@600;700");
  expect(css).toMatch(
    /\.workspace-kicker\s*\{[\s\S]*?font-family:\s*"Sora",[\s\S]*?"Pretendard Variable"/,
  );
});

test("renders the split workbench control rail and preview stage", () => {
  render(<App />);

  expect(screen.getByRole("heading", { name: "Grid" })).toBeInTheDocument();
  expect(
    screen.getByRole("heading", { name: "색상" }),
  ).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "크기" })).toBeInTheDocument();
  expect(screen.getByRole("heading", { name: "아이템" })).toBeInTheDocument();
  expect(screen.getByText("Preview")).toBeInTheDocument();
  expect(document.getElementById("preview-grid")).toBeInTheDocument();
  expect(document.querySelector(".stage-canvas")).toBeNull();
  expect(document.getElementById("capture-shell")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "PNG 저장" })).toBeInTheDocument();
});

test("allows clearing and retyping the row count input", () => {
  render(<App />);

  const rowsInput = screen.getByLabelText("Rows");

  fireEvent.input(rowsInput, { target: { value: "" } });
  expect(rowsInput).toHaveDisplayValue("");

  fireEvent.input(rowsInput, { target: { value: "3" } });
  expect(rowsInput).toHaveValue(3);
});

test("removes the old palette preview block and uses an item list", () => {
  render(<App />);

  expect(screen.queryByText("현재 팔레트")).not.toBeInTheDocument();

  const itemsList = document.getElementById("items-list");
  expect(itemsList).toHaveClass("items-grid");
  expect(itemsList?.querySelectorAll(".item-tile").length).toBeGreaterThan(0);
});

test("shows active items immediately and collapses disabled items by default", () => {
  render(<App />);

  const activeItemsList = document.getElementById("items-list");
  const disabledToggle = screen.getByRole("button", {
    name: /비활성 항목 \d+개 보기/,
  });

  expect(screen.getByRole("heading", { name: "활성 항목" })).toBeInTheDocument();
  expect(disabledToggle).toBeInTheDocument();
  expect(within(activeItemsList).getByText("와이파이")).toBeInTheDocument();
  expect(screen.queryByText("작업 친화도")).not.toBeInTheDocument();
});

test("hides the disabled section when every item is enabled", () => {
  render(<App />);

  fireEvent.click(screen.getByRole("button", { name: "전체 켜기" }));

  expect(
    screen.queryByRole("button", { name: /비활성 항목 \d+개 보기/ }),
  ).toBeNull();
});

test("expands and collapses the disabled item section on demand", () => {
  render(<App />);

  const toggleButton = screen.getByRole("button", {
    name: /비활성 항목 \d+개 보기/,
  });

  fireEvent.click(toggleButton);

  const disabledItemsList = document.getElementById("disabled-items-list");

  expect(
    within(disabledItemsList).getByText("작업 친화도"),
  ).toBeInTheDocument();
  expect(
    screen.getByRole("button", { name: /비활성 항목 \d+개 숨기기/ }),
  ).toBeInTheDocument();

  fireEvent.click(
    screen.getByRole("button", { name: /비활성 항목 \d+개 숨기기/ }),
  );

  expect(screen.queryByText("작업 친화도")).not.toBeInTheDocument();
});

test("resets the disabled section to collapsed after turning everything off", () => {
  render(<App />);

  fireEvent.click(
    screen.getByRole("button", { name: /비활성 항목 \d+개 보기/ }),
  );
  expect(screen.getByText("작업 친화도")).toBeVisible();

  fireEvent.click(screen.getByRole("button", { name: "전체 끄기" }));

  expect(
    screen.getByRole("button", { name: /비활성 항목 14개 보기/ }),
  ).toBeInTheDocument();
  expect(screen.queryByText("작업 친화도")).not.toBeInTheDocument();
});

test("shows the empty active helper when every item is disabled", () => {
  render(<App />);

  fireEvent.click(screen.getByRole("button", { name: "전체 끄기" }));

  expect(screen.getByText("활성 항목이 아직 없어요.")).toBeInTheDocument();
});

test("ignores cross-section drag targets and only reorders within the same group", () => {
  render(<App />);

  fireEvent.click(
    screen.getByRole("button", { name: /비활성 항목 \d+개 보기/ }),
  );

  const itemsList = document.getElementById("items-list");
  const disabledItemsList = document.getElementById("disabled-items-list");
  const wifiTile = within(itemsList)
    .getByText("와이파이")
    .closest(".item-tile");
  const workTile = within(disabledItemsList)
    .getByText("작업 친화도")
    .closest(".item-tile");

  expect(wifiTile).toBeTruthy();
  expect(workTile).toBeTruthy();

  Object.defineProperty(document, "elementFromPoint", {
    configurable: true,
    value: vi.fn(() => workTile),
  });
  workTile.getBoundingClientRect = () => ({
    x: 0,
    y: 80,
    top: 80,
    left: 0,
    right: 160,
    bottom: 160,
    width: 160,
    height: 80,
    toJSON: () => ({}),
  });

  const initialActiveOrder = Array.from(
    itemsList.querySelectorAll(".item-name"),
  ).map((node) => node.textContent);
  const initialDisabledOrder = Array.from(
    disabledItemsList.querySelectorAll(".item-name"),
  ).map((node) => node.textContent);

  fireEvent.pointerDown(wifiTile, {
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
  });
  fireEvent.pointerMove(itemsList, {
    pointerId: 1,
    pointerType: "mouse",
    clientX: 60,
    clientY: 120,
  });
  fireEvent.pointerUp(window, { pointerId: 1, pointerType: "mouse" });

  expect(
    Array.from(itemsList.querySelectorAll(".item-name")).map((node) => node.textContent),
  ).toEqual(initialActiveOrder);
  expect(
    Array.from(disabledItemsList.querySelectorAll(".item-name")).map(
      (node) => node.textContent,
    ),
  ).toEqual(initialDisabledOrder);
});

test("lets the user tune icon and label size from the rail", () => {
  render(<App />);

  const iconSizeSlider = screen.getByLabelText("아이콘 크기");
  const labelSizeSlider = screen.getByLabelText("글자 크기");
  const iconSizeInput = screen.getByLabelText("아이콘 크기 직접 입력");
  const labelSizeInput = screen.getByLabelText("글자 크기 직접 입력");
  const previewGrid = document.getElementById("preview-grid");

  expect(iconSizeSlider).toHaveValue("100");
  expect(labelSizeSlider).toHaveValue("100");
  expect(iconSizeInput).toHaveValue(100);
  expect(labelSizeInput).toHaveValue(100);

  fireEvent.input(iconSizeSlider, { target: { value: "120" } });
  fireEvent.input(labelSizeSlider, { target: { value: "88" } });

  expect(iconSizeInput).toHaveValue(120);
  expect(labelSizeInput).toHaveValue(88);
  expect(previewGrid?.style.getPropertyValue("--tile-icon-scale")).toBe("1.2");
  expect(previewGrid?.style.getPropertyValue("--tile-label-scale")).toBe("0.88");
});

test("clamps out-of-range size input values on blur", () => {
  render(<App />);

  const iconSizeInput = screen.getByLabelText("아이콘 크기 직접 입력");
  const labelSizeInput = screen.getByLabelText("글자 크기 직접 입력");
  const previewGrid = document.getElementById("preview-grid");

  fireEvent.input(iconSizeInput, { target: { value: "200" } });
  fireEvent.blur(iconSizeInput);
  fireEvent.input(labelSizeInput, { target: { value: "20" } });
  fireEvent.blur(labelSizeInput);

  expect(iconSizeInput).toHaveValue(150);
  expect(labelSizeInput).toHaveValue(70);
  expect(previewGrid?.style.getPropertyValue("--tile-icon-scale")).toBe("1.5");
  expect(previewGrid?.style.getPropertyValue("--tile-label-scale")).toBe("0.7");
});

test("shows a bottom-center toast message and hides it after a short delay", async () => {
  vi.useFakeTimers();
  render(<App />);

  fireEvent.click(screen.getByRole("button", { name: "기본값 복원" }));

  const toast = screen.getByRole("status");
  expect(toast).toHaveTextContent("기본 설정으로 돌아왔어요.");

  await act(async () => {
    vi.advanceTimersByTime(2600);
  });

  expect(screen.queryByRole("status")).not.toBeInTheDocument();
});

test("opens an add-item popover from the add button", () => {
  render(<App />);

  fireEvent.click(screen.getByRole("button", { name: "항목 추가" }));

  expect(screen.getByRole("dialog", { name: "새 항목 추가" })).toBeInTheDocument();
  expect(screen.getByLabelText("항목 이름")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "아이콘 선택" })).toBeInTheDocument();
});

test("adds a new item from the add-item popover and closes it", () => {
  render(<App />);

  fireEvent.click(screen.getByRole("button", { name: "항목 추가" }));
  fireEvent.input(screen.getByLabelText("항목 이름"), {
    target: { value: "애견 동반" },
  });
  fireEvent.click(screen.getByRole("button", { name: "아이콘 선택" }));
  fireEvent.input(screen.getByLabelText("아이콘 검색"), {
    target: { value: "dog" },
  });
  const dogButton = screen.getByRole("button", { name: "Dog" });
  expect(dogButton).toHaveAttribute("title", "Dog");
  expect(screen.queryByText("Dog 선택")).not.toBeInTheDocument();
  fireEvent.click(dogButton);
  fireEvent.click(screen.getByRole("button", { name: "항목 추가하기" }));

  expect(screen.getAllByText("애견 동반").length).toBeGreaterThan(0);
  expect(
    screen.queryByRole("dialog", { name: "새 항목 추가" }),
  ).not.toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent(
    '"애견 동반" 항목을 목록에 추가했어요.',
  );
});

test("changes an existing item icon from the shared icon picker", () => {
  render(<App />);

  fireEvent.click(screen.getByRole("button", { name: "와이파이 아이콘 변경" }));
  fireEvent.input(screen.getByLabelText("아이콘 검색"), {
    target: { value: "coffee" },
  });
  const coffeeButton = screen.getByRole("button", { name: "Coffee" });
  expect(coffeeButton).toHaveAttribute("title", "Coffee");
  fireEvent.click(coffeeButton);

  const wifiIconButton = screen.getByRole("button", { name: "와이파이 아이콘 변경" });
  expect(wifiIconButton.querySelector(".ph-coffee")).not.toBeNull();
  expect(screen.getByRole("status")).toHaveTextContent(
    '"와이파이" 아이콘을 바꿨어요.',
  );
});

test("deletes an item from the tile list", () => {
  render(<App />);

  expect(
    screen.getByRole("button", { name: "와이파이 항목 삭제하기" }),
  ).toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "와이파이 항목 삭제하기" }));

  expect(screen.queryByText("와이파이")).not.toBeInTheDocument();
  expect(screen.getByRole("status")).toHaveTextContent(
    '"와이파이" 항목을 삭제했어요.',
  );
});

test("moves toggled items between enabled and disabled sections in the content list", () => {
  render(<App />);

  fireEvent.click(
    screen.getByRole("button", { name: /비활성 항목 \d+개 보기/ }),
  );
  fireEvent.click(screen.getByRole("button", { name: "작업 친화도 항목 표시하기" }));

  const activeItemsList = document.getElementById("items-list");
  const disabledItemsList = document.getElementById("disabled-items-list");

  expect(within(activeItemsList).getByText("작업 친화도")).toBeInTheDocument();
  expect(
    within(disabledItemsList).queryByText("작업 친화도"),
  ).not.toBeInTheDocument();

  fireEvent.click(screen.getByRole("button", { name: "주차 항목 숨기기" }));

  expect(within(activeItemsList).queryByText("주차")).not.toBeInTheDocument();
  expect(within(disabledItemsList).getByText("주차")).toBeInTheDocument();
  expect(within(activeItemsList).getByText("작업 친화도")).toBeInTheDocument();
  expect(
    within(disabledItemsList).queryByText("작업 친화도"),
  ).not.toBeInTheDocument();
});

test("reorders items with the shared helper", () => {
  const items = [
    { id: "wifi", name: "와이파이" },
    { id: "plug", name: "콘센트" },
    { id: "parking", name: "주차" },
  ];

  const nextItems = reorderModule.reorderItems(items, "wifi", "plug", "after");

  expect(nextItems.map((item) => item.name)).toEqual([
    "콘센트",
    "와이파이",
    "주차",
  ]);
});

test("groups enabled items above disabled items when toggled", () => {
  const items = [
    { id: "wifi", name: "와이파이", enabled: true },
    { id: "plug", name: "콘센트", enabled: true },
    { id: "work", name: "작업 친화도", enabled: false },
    { id: "terrace", name: "테라스", enabled: false },
  ];

  expect(reorderModule.toggleItemEnabled).toBeTypeOf("function");

  const afterEnable = reorderModule.toggleItemEnabled(items, "work");
  expect(afterEnable.map((item) => `${item.name}:${item.enabled}`)).toEqual([
    "와이파이:true",
    "콘센트:true",
    "작업 친화도:true",
    "테라스:false",
  ]);

  const afterDisable = reorderModule.toggleItemEnabled(afterEnable, "plug");
  expect(afterDisable.map((item) => `${item.name}:${item.enabled}`)).toEqual([
    "와이파이:true",
    "작업 친화도:true",
    "콘센트:false",
    "테라스:false",
  ]);
});

test("reorders only visible preview items while keeping hidden items in place", () => {
  const items = [
    { id: "wifi", name: "와이파이", enabled: true },
    { id: "work", name: "작업 친화도", enabled: false },
    { id: "plug", name: "콘센트", enabled: true },
    { id: "terrace", name: "테라스", enabled: false },
    { id: "parking", name: "주차", enabled: true },
  ];

  expect(reorderModule.reorderEnabledItems).toBeTypeOf("function");

  const nextItems = reorderModule.reorderEnabledItems(items, "wifi", "parking");

  expect(nextItems.map((item) => `${item.name}:${item.enabled}`)).toEqual([
    "콘센트:true",
    "작업 친화도:false",
    "주차:true",
    "테라스:false",
    "와이파이:true",
  ]);
});

test("reorders visible preview tiles and syncs the content list order", () => {
  render(<App />);

  const previewGrid = document.getElementById("preview-grid");
  const previewTiles = Array.from(
    previewGrid?.querySelectorAll(".capture-tile") ?? [],
  );
  const wifiPreviewTile = previewTiles.find((tile) =>
    tile.textContent?.includes("와이파이"),
  );
  const parkingPreviewTile = previewTiles.find((tile) =>
    tile.textContent?.includes("주차"),
  );

  expect(wifiPreviewTile).toBeTruthy();
  expect(parkingPreviewTile).toBeTruthy();

  Object.defineProperty(document, "elementFromPoint", {
    configurable: true,
    value: vi.fn(() => parkingPreviewTile),
  });
  parkingPreviewTile.getBoundingClientRect = () => ({
    x: 0,
    y: 80,
    top: 80,
    left: 0,
    right: 120,
    bottom: 160,
    width: 120,
    height: 80,
    toJSON: () => ({}),
  });

  fireEvent.pointerDown(wifiPreviewTile, {
    pointerId: 1,
    pointerType: "mouse",
    button: 0,
  });
  fireEvent.pointerMove(previewGrid, {
    pointerId: 1,
    pointerType: "mouse",
    clientX: 60,
    clientY: 120,
  });
  fireEvent.pointerUp(window, { pointerId: 1, pointerType: "mouse" });

  const nextPreviewOrder = Array.from(
    previewGrid?.querySelectorAll(".capture-tile .tile-label") ?? [],
  )
    .map((label) => label.textContent)
    .filter(Boolean)
    .slice(0, 3);
  const nextListOrder = Array.from(
    document.querySelectorAll("#items-list .item-name"),
  )
    .map((label) => label.textContent)
    .slice(0, 3);

  expect(nextPreviewOrder).toEqual(["콘센트", "주차", "와이파이"]);
  expect(nextListOrder).toEqual(["콘센트", "주차", "와이파이"]);
});

test("reorders preview tiles on touch by resolving the tile under the finger", () => {
  render(<App />);

  const previewGrid = document.getElementById("preview-grid");
  const previewTiles = Array.from(
    previewGrid?.querySelectorAll(".capture-tile") ?? [],
  );
  const wifiPreviewTile = previewTiles.find((tile) =>
    tile.textContent?.includes("와이파이"),
  );
  const parkingPreviewTile = previewTiles.find((tile) =>
    tile.textContent?.includes("주차"),
  );

  expect(wifiPreviewTile).toBeTruthy();
  expect(parkingPreviewTile).toBeTruthy();

  Object.defineProperty(document, "elementFromPoint", {
    configurable: true,
    value: vi.fn(() => parkingPreviewTile),
  });

  fireEvent.pointerDown(wifiPreviewTile, {
    pointerId: 11,
    pointerType: "touch",
  });
  fireEvent.pointerMove(wifiPreviewTile, {
    pointerId: 11,
    pointerType: "touch",
    clientX: 60,
    clientY: 120,
  });
  fireEvent.pointerUp(window, { pointerId: 11, pointerType: "touch" });

  const nextPreviewOrder = Array.from(
    previewGrid?.querySelectorAll(".capture-tile .tile-label") ?? [],
  )
    .map((label) => label.textContent)
    .filter(Boolean)
    .slice(0, 3);

  expect(nextPreviewOrder).toEqual(["콘센트", "주차", "와이파이"]);
});

test("centers the preview drag overlay under the pointer", () => {
  expect(previewDragModule.getPreviewDragMetrics).toBeTypeOf("function");

  const dragMetrics = previewDragModule.getPreviewDragMetrics({
    clientX: 50,
    clientY: 64,
    tileRect: {
      left: 16,
      top: 24,
      width: 120,
      height: 80,
    },
  });

  expect(dragMetrics).toEqual({
    pointerX: 50,
    pointerY: 64,
    offsetX: 60,
    offsetY: 40,
    width: 120,
    height: 80,
  });
});

test("prefers the tile from elementFromPoint over the current event target", () => {
  expect(previewDragModule.getPointerDropTarget).toBeTypeOf("function");

  const activeTile = document.createElement("div");
  activeTile.className = "capture-tile";
  activeTile.dataset.itemId = "wifi";

  const overTile = document.createElement("div");
  overTile.className = "capture-tile";
  overTile.dataset.itemId = "parking";

  const nextTarget = previewDragModule.getPointerDropTarget({
    clientX: 24,
    clientY: 36,
    eventTarget: activeTile,
    documentRoot: {
      elementFromPoint: vi.fn(() => overTile),
    },
    selector: ".capture-tile[data-item-id]",
  });

  expect(nextTarget).toBe(overTile);
});

test("shows a floating preview tile overlay while dragging in preview", () => {
  render(<App />);

  const previewGrid = document.getElementById("preview-grid");
  const wifiPreviewTile = Array.from(
    previewGrid?.querySelectorAll(".capture-tile") ?? [],
  ).find((tile) => tile.textContent?.includes("와이파이"));

  expect(wifiPreviewTile).toBeTruthy();

  wifiPreviewTile.getBoundingClientRect = () => ({
    x: 16,
    y: 24,
    top: 24,
    left: 16,
    right: 136,
    bottom: 104,
    width: 120,
    height: 80,
    toJSON: () => ({}),
  });

  fireEvent.pointerDown(wifiPreviewTile, {
    pointerId: 7,
    pointerType: "mouse",
    button: 0,
    clientX: 50,
    clientY: 64,
  });

  const dragOverlay = document.getElementById("preview-drag-overlay");
  expect(dragOverlay).toBeInTheDocument();
  expect(dragOverlay?.parentElement).toBe(document.body);
  expect(
    dragOverlay?.querySelector(".tile-label")?.textContent,
  ).toBe("와이파이");
  expect(dragOverlay?.style.getPropertyValue("--tile-icon-factor")).toBe("44");
  expect(dragOverlay?.style.getPropertyValue("--tile-label-factor")).toBe("10.8");
  expect(dragOverlay?.style.getPropertyValue("--tile-icon-scale")).toBe("1");
  expect(dragOverlay?.style.getPropertyValue("--tile-label-scale")).toBe("1");
  expect(dragOverlay?.style.containerType).toBe("size");

  const pointerMoveEvent = new Event("pointermove", { bubbles: true });
  Object.defineProperties(pointerMoveEvent, {
    pointerId: { value: 7 },
    pointerType: { value: "mouse" },
    clientX: { value: 92 },
    clientY: { value: 118 },
  });
  previewGrid?.dispatchEvent(pointerMoveEvent);

  fireEvent.pointerUp(window, { pointerId: 7, pointerType: "mouse" });

  expect(document.getElementById("preview-drag-overlay")).not.toBeInTheDocument();
});
