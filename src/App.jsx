import { useEffect, useRef, useState } from "react";
import ColorSettingsSection from "./components/ColorSettingsSection";
import GridSettingsSection from "./components/GridSettingsSection";
import ItemsSection from "./components/ItemsSection";
import PreviewPanel from "./components/PreviewPanel";
import SizeSettingsSection from "./components/SizeSettingsSection";
import {
  createDefaultState,
  createItem,
  DEFAULT_BG_COLOR,
  DEFAULT_COLS,
  DEFAULT_FG_COLOR,
  DEFAULT_ROWS,
} from "./lib/defaultItems";
import {
  clampTileScale,
  clampGrid,
  DEFAULT_TILE_SCALE,
  getGridStats,
} from "./lib/gridLayout";
import { normalizeIconClass } from "./lib/icon";
import {
  reorderEnabledItems,
  reorderItems,
  toggleItemEnabled,
} from "./lib/reorderItems";
import { exportCaptureAsPng } from "./lib/exportImage";

const TOAST_DURATION_MS = 2500;

function Toast({ toast }) {
  if (!toast) {
    return null;
  }

  return (
    <div className="toast-viewport" aria-live="polite" aria-atomic="true">
      <div className="toast" data-tone={toast.tone} role="status">
        {toast.message}
      </div>
    </div>
  );
}

export default function App() {
  const [rows, setRows] = useState(DEFAULT_ROWS);
  const [cols, setCols] = useState(DEFAULT_COLS);
  const [bgColor, setBgColor] = useState(DEFAULT_BG_COLOR);
  const [fgColor, setFgColor] = useState(DEFAULT_FG_COLOR);
  const [iconScale, setIconScale] = useState(DEFAULT_TILE_SCALE);
  const [labelScale, setLabelScale] = useState(DEFAULT_TILE_SCALE);
  const [items, setItems] = useState(() => createDefaultState().items);
  const [toast, setToast] = useState(null);
  const [isAddPopoverOpen, setIsAddPopoverOpen] = useState(false);
  const [newItemName, setNewItemName] = useState("");
  const [newItemIcon, setNewItemIcon] = useState("");
  const captureShellRef = useRef(null);

  const stats = getGridStats({ items, rows, cols });
  const canSubmitNewItem = newItemName.trim().length > 0;
  const gridLabel = `${rows} x ${cols}`;
  const selectedCountLabel = `${stats.enabledCount}개 선택됨`;
  const capacityLabel =
    stats.overflowCount > 0
      ? `${stats.totalCells}칸만 표시 · ${stats.overflowCount}개 초과`
      : `${stats.totalCells}칸 중 ${stats.visibleCount}칸 사용`;

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setToast(null);
    }, TOAST_DURATION_MS);

    return () => window.clearTimeout(timeoutId);
  }, [toast]);

  function showToast(message, tone) {
    setToast({
      message,
      tone,
    });
  }

  function clearToast() {
    setToast(null);
  }

  function closeAddPopover() {
    setIsAddPopoverOpen(false);
    setNewItemName("");
    setNewItemIcon("");
  }

  async function handleDownload() {
    if (stats.enabledCount === 0) {
      showToast("저장할 항목이 아직 없어요. 먼저 항목을 켜주세요.", "error");
      return;
    }

    showToast("이미지를 준비하고 있어요. 잠시만 기다려주세요.", "success");

    try {
      await exportCaptureAsPng(captureShellRef.current);
      showToast("PNG 저장이 완료됐어요.", "success");
    } catch (error) {
      console.error(error);
      showToast(
        "저장에 실패했어요. 아이콘이나 폰트 로딩 상태를 한 번 확인해주세요.",
        "error",
      );
    }
  }

  function handleAddItem() {
    const name = newItemName.trim();

    if (!name) {
      showToast("항목 이름을 먼저 입력해주세요.", "error");
      return;
    }

    setItems((currentItems) => [
      createItem({
        name,
        icon: normalizeIconClass(newItemIcon),
      }),
      ...currentItems,
    ]);
    closeAddPopover();
    showToast(`"${name}" 항목을 목록에 추가했어요.`, "success");
  }

  function handleReset() {
    const resetState = createDefaultState();

    setRows(DEFAULT_ROWS);
    setCols(DEFAULT_COLS);
    setBgColor(DEFAULT_BG_COLOR);
    setFgColor(DEFAULT_FG_COLOR);
    setIconScale(DEFAULT_TILE_SCALE);
    setLabelScale(DEFAULT_TILE_SCALE);
    setItems(resetState.items);
    closeAddPopover();
    showToast("기본 설정으로 돌아왔어요.", "success");
  }

  return (
    <>
      <div className="app-page">
        <div className="workspace-shell">
          <header className="workspace-topbar">
            <div className="workspace-brand">
              <p className="workspace-kicker">Cafe Summary Generator</p>
              <h1>카페 요약 이미지 생성기</h1>
              <p className="workspace-copy">
                카페 정보를 골라서 보기 좋게 정리하고, 이미지로 바로 저장해보세요.
              </p>
            </div>
          </header>

          <div className="workspace-grid">
            <aside className="control-rail">
              <GridSettingsSection
                rows={rows}
                cols={cols}
                onRowsInput={(value) => {
                  if (value.trim() !== "") {
                    setRows(clampGrid(value));
                  }
                  clearToast();
                }}
                onColsInput={(value) => {
                  if (value.trim() !== "") {
                    setCols(clampGrid(value));
                  }
                  clearToast();
                }}
                onPresetSelect={(nextRows, nextCols) => {
                  setRows(nextRows);
                  setCols(nextCols);
                  showToast(`${nextRows} x ${nextCols} 레이아웃으로 맞췄어요.`, "success");
                }}
              />

              <ColorSettingsSection
                bgColor={bgColor}
                fgColor={fgColor}
                onBgColorInput={(event) => {
                  setBgColor(event.currentTarget.value);
                  clearToast();
                }}
                onFgColorInput={(event) => {
                  setFgColor(event.currentTarget.value);
                  clearToast();
                }}
              />

              <SizeSettingsSection
                iconScale={iconScale}
                labelScale={labelScale}
                onIconScaleChange={(value) => {
                  setIconScale(clampTileScale(value));
                  clearToast();
                }}
                onLabelScaleChange={(value) => {
                  setLabelScale(clampTileScale(value));
                  clearToast();
                }}
              />

              <ItemsSection
                items={items}
                fgColor={fgColor}
                selectedCountLabel={selectedCountLabel}
                capacityLabel={capacityLabel}
                isAddPopoverOpen={isAddPopoverOpen}
                newItemName={newItemName}
                newItemIcon={newItemIcon}
                canSubmitNewItem={canSubmitNewItem}
                onOpenAddPopover={() => {
                  setIsAddPopoverOpen(true);
                  clearToast();
                }}
                onNameInput={(event) => setNewItemName(event.currentTarget.value)}
                onIconSelect={(icon) => setNewItemIcon(icon)}
                onCloseAddPopover={closeAddPopover}
                onSubmitNewItem={handleAddItem}
                onEnableAll={() => {
                  setItems((currentItems) =>
                    currentItems.map((item) => ({
                      ...item,
                      enabled: true,
                    })),
                  );
                  showToast("모든 항목이 켜졌어요.", "success");
                }}
                onDisableAll={() => {
                  setItems((currentItems) =>
                    currentItems.map((item) => ({
                      ...item,
                      enabled: false,
                    })),
                  );
                  showToast("모든 항목을 잠시 숨겨뒀어요.", "warning");
                }}
                onToggleItem={(itemId) => {
                  setItems((currentItems) => toggleItemEnabled(currentItems, itemId));
                  clearToast();
                }}
                onDeleteItem={(itemId) => {
                  setItems((currentItems) => {
                    const itemToDelete = currentItems.find((item) => item.id === itemId);

                    if (!itemToDelete) {
                      return currentItems;
                    }

                    showToast(`"${itemToDelete.name}" 항목을 삭제했어요.`, "warning");
                    return currentItems.filter((item) => item.id !== itemId);
                  });
                }}
                onUpdateItemIcon={(itemId, nextIcon) => {
                  const normalizedIcon = normalizeIconClass(nextIcon);

                  setItems((currentItems) =>
                    currentItems.map((item) => {
                      if (item.id !== itemId) {
                        return item;
                      }

                      showToast(`"${item.name}" 아이콘을 바꿨어요.`, "success");
                      return {
                        ...item,
                        icon: normalizedIcon,
                      };
                    }),
                  );
                }}
                onReorderItem={(activeId, overId, placement) => {
                  setItems((currentItems) =>
                    reorderItems(currentItems, activeId, overId, placement),
                  );
                  clearToast();
                }}
              />
            </aside>

            <PreviewPanel
              items={items}
              rows={rows}
              cols={cols}
              bgColor={bgColor}
              fgColor={fgColor}
              iconScale={iconScale}
              labelScale={labelScale}
              captureShellRef={captureShellRef}
              canDownload={stats.enabledCount > 0}
              onReorderItem={(activeId, overId) => {
                setItems((currentItems) =>
                  reorderEnabledItems(currentItems, activeId, overId),
                );
                clearToast();
              }}
              onDownload={handleDownload}
              onReset={handleReset}
            />
          </div>

          <footer className="app-footer" aria-label="External links">
            <a
              className="footer-link"
              href="https://github.com/nyongcho"
              target="_blank"
              rel="noreferrer noopener"
            >
              <i className="ph ph-github-logo" aria-hidden="true" />
              <span>nyongcho</span>
            </a>
            <span className="footer-separator" aria-hidden="true">
              •
            </span>
            <a
              className="footer-link"
              href="https://buymeacoffee.com/nyongcho"
              target="_blank"
              rel="noreferrer noopener"
            >
              <i className="ph ph-coffee" aria-hidden="true" />
              <span>Buy me a coffee</span>
            </a>
          </footer>
        </div>
      </div>
      <Toast toast={toast} />
    </>
  );
}
