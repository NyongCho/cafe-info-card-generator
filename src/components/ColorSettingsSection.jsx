export default function ColorSettingsSection({
  bgColor,
  fgColor,
  onBgColorInput,
  onFgColorInput,
}) {
  return (
    <section className="rail-card section-panel">
      <p className="section-kicker">Style</p>
      <h2>색상</h2>
      <div className="field section-gap">
        <label htmlFor="bg-color-input">Background</label>
        <div className="color-field">
          <input
            id="bg-color-input"
            type="color"
            value={bgColor}
            onInput={onBgColorInput}
          />
          <span className="color-value" id="bg-color-value">
            {bgColor.toUpperCase()}
          </span>
        </div>
      </div>
      <div className="field section-gap">
        <label htmlFor="fg-color-input">Foreground</label>
        <div className="color-field">
          <input
            id="fg-color-input"
            type="color"
            value={fgColor}
            onInput={onFgColorInput}
          />
          <span className="color-value" id="fg-color-value">
            {fgColor.toUpperCase()}
          </span>
        </div>
      </div>
    </section>
  );
}
