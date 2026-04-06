export function getPreviewDragMetrics({ clientX, clientY, tileRect }) {
  return {
    pointerX: clientX,
    pointerY: clientY,
    offsetX: tileRect.width / 2,
    offsetY: tileRect.height / 2,
    width: tileRect.width,
    height: tileRect.height,
  };
}

export function getPointerDropTarget({
  clientX,
  clientY,
  eventTarget,
  documentRoot = globalThis.document,
  selector,
}) {
  const pointTarget = documentRoot?.elementFromPoint?.(clientX ?? 0, clientY ?? 0);

  return (
    pointTarget?.closest?.(selector) || eventTarget?.closest?.(selector) || null
  );
}
