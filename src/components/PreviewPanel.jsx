import PreviewGrid from "./PreviewGrid";

export default function PreviewPanel({
  items,
  rows,
  cols,
  bgColor,
  fgColor,
  iconScale,
  labelScale,
  captureShellRef,
  canDownload,
  onReorderItem,
  onDownload,
  onReset,
}) {
  return (
    <main className="preview-stage">
      <section className="stage-card">
        <p className="section-kicker">Preview</p>
        <h2>적용화면</h2>

        <PreviewGrid
          items={items}
          rows={rows}
          cols={cols}
          bgColor={bgColor}
          fgColor={fgColor}
          iconScale={iconScale}
          labelScale={labelScale}
          captureShellRef={captureShellRef}
          onReorderItem={onReorderItem}
        />

        <div className="stage-toolbar">
          <div className="stage-actions">
            <button
              className="primary-button"
              id="download-button"
              type="button"
              disabled={!canDownload}
              onClick={onDownload}
            >
              PNG 저장
            </button>
            <button
              className="secondary-button"
              id="reset-button"
              type="button"
              onClick={onReset}
            >
              기본값 복원
            </button>
          </div>
        </div>

      </section>
    </main>
  );
}
