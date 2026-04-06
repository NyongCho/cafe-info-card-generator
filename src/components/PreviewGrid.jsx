import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  getCaptureAspectRatio,
  getEnabledItems,
  getTileDensityConfig,
} from "../lib/gridLayout";
import { toAlphaColor } from "../lib/color";
import { buildPhosphorClass } from "../lib/icon";
import { getPointerDropTarget, getPreviewDragMetrics } from "../lib/previewDrag";

export default function PreviewGrid({
  items,
  rows,
  cols,
  bgColor,
  fgColor,
  iconScale,
  labelScale,
  captureShellRef,
  onReorderItem,
}) {
  const enabledItems = getEnabledItems(items);
  const totalCells = rows * cols;
  const density = getTileDensityConfig({ rows, cols });
  const captureLineColor = toAlphaColor(fgColor, 0.22);
  const tileSizingStyle = {
    "--tile-padding-factor": density.paddingFactor,
    "--tile-padding-cap": density.paddingCap,
    "--tile-gap-factor": density.gapFactor,
    "--tile-gap-cap": density.gapCap,
    "--tile-icon-factor": density.iconFactor,
    "--tile-icon-cap": density.iconCap,
    "--tile-label-factor": density.labelFactor,
    "--tile-label-cap": density.labelCap,
    "--tile-icon-scale": String(iconScale / 100),
    "--tile-label-scale": String(labelScale / 100),
    "--capture-line-color": captureLineColor,
  };
  const [dragState, setDragState] = useState(null);
  const cleanupDragRef = useRef(() => {});
  const dragMetaRef = useRef(null);
  const activeDragItem =
    dragState?.activeId ? items.find((item) => item.id === dragState.activeId) : null;
  const dragOverlayRoot = globalThis.document?.body ?? null;

  useEffect(() => () => cleanupDragRef.current(), []);

  function handleTilePointerDown(itemId, event) {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.preventDefault();

    const pointerId = event.pointerId;
    const tileRect = event.currentTarget.getBoundingClientRect();
    const dragMetrics = getPreviewDragMetrics({
      clientX: event.clientX,
      clientY: event.clientY,
      tileRect,
    });

    document.body.classList.add("is-sorting-preview");
    setDragState({
      activeId: itemId,
      overId: null,
      ...dragMetrics,
    });
    dragMetaRef.current = {
      activeId: itemId,
      pointerId,
      lastOverId: "",
    };

    function cleanupDrag() {
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.body.classList.remove("is-sorting-preview");
      dragMetaRef.current = null;
      setDragState(null);
      cleanupDragRef.current = () => {};
    }

    function handlePointerUp(upEvent) {
      if (upEvent.pointerId !== pointerId) {
        return;
      }

      cleanupDrag();
    }

    cleanupDragRef.current = cleanupDrag;

    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);
  }

  function handleGridPointerMove(event) {
    const dragMeta = dragMetaRef.current;

    if (!dragMeta || event.pointerId !== dragMeta.pointerId) {
      return;
    }

    event.preventDefault();

    const hoveredTile = getPointerDropTarget({
      clientX: event.clientX,
      clientY: event.clientY,
      eventTarget: event.target,
      selector: ".capture-tile[data-item-id]",
    });

    if (!hoveredTile) {
      setDragState((current) =>
        current
          ? {
              ...current,
              overId: null,
              pointerX: event.clientX,
              pointerY: event.clientY,
            }
          : current,
      );
      return;
    }

    const overId = hoveredTile.dataset.itemId;

    if (!overId || overId === dragMeta.activeId) {
      setDragState((current) =>
        current
          ? {
              ...current,
              overId: null,
              pointerX: event.clientX,
              pointerY: event.clientY,
            }
          : current,
      );
      return;
    }

    setDragState((current) =>
      current
        ? {
            ...current,
            overId,
            activeId: dragMeta.activeId,
            pointerX: event.clientX,
            pointerY: event.clientY,
          }
        : current,
    );

    if (dragMeta.lastOverId === overId) {
      return;
    }

    dragMeta.lastOverId = overId;
    onReorderItem(dragMeta.activeId, overId);
  }

  return (
    <div
      id="capture-shell"
      ref={captureShellRef}
      style={{
        backgroundColor: `${bgColor}cc`,
        aspectRatio: String(getCaptureAspectRatio(rows, cols)),
      }}
    >
      <div
        aria-live="polite"
        className="capture-grid"
        id="preview-grid"
        onPointerMove={handleGridPointerMove}
        style={{
          gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
          gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
          color: fgColor,
          ...tileSizingStyle,
        }}
      >
        {Array.from({ length: totalCells }, (_, index) => {
          const item = enabledItems[index];

          return (
            <div
              key={`${rows}-${cols}-${index}`}
              className="capture-tile"
              data-item-id={item?.id ?? undefined}
              data-sortable={String(Boolean(item))}
              data-dragging={String(dragState?.activeId === item?.id)}
              data-drop-target={String(dragState?.overId === item?.id)}
              onPointerDown={
                item ? (event) => handleTilePointerDown(item.id, event) : undefined
              }
              style={{
                backgroundColor: bgColor,
                borderColor: captureLineColor,
                color: fgColor,
              }}
            >
              {item ? (
                <div className="tile-inner">
                  <i
                    aria-hidden="true"
                    className={buildPhosphorClass(item.icon, "tile-icon")}
                  ></i>
                  <div className="tile-label">{item.name}</div>
                </div>
              ) : null}
            </div>
          );
        })}
      </div>
      {dragState && activeDragItem && dragOverlayRoot
        ? createPortal(
            <div
              aria-hidden="true"
              className="preview-drag-overlay"
              id="preview-drag-overlay"
              style={{
                backgroundColor: bgColor,
                borderColor: captureLineColor,
                color: fgColor,
                width: `${dragState.width}px`,
                height: `${dragState.height}px`,
                containerType: "size",
                ...tileSizingStyle,
                "--drag-x": `${dragState.pointerX}px`,
                "--drag-y": `${dragState.pointerY}px`,
                "--drag-offset-x": `${dragState.offsetX}px`,
                "--drag-offset-y": `${dragState.offsetY}px`,
              }}
            >
              <div className="tile-inner">
                <i
                  aria-hidden="true"
                  className={buildPhosphorClass(activeDragItem.icon, "tile-icon")}
                ></i>
                <div className="tile-label">{activeDragItem.name}</div>
              </div>
            </div>,
            dragOverlayRoot,
          )
        : null}
    </div>
  );
}
