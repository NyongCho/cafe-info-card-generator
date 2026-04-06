import { useEffect, useState } from "react";
import { GRID_PRESETS } from "../lib/gridLayout";

export default function GridSettingsSection({
  rows,
  cols,
  onRowsInput,
  onColsInput,
  onPresetSelect,
}) {
  const [rowsDraft, setRowsDraft] = useState(String(rows));
  const [colsDraft, setColsDraft] = useState(String(cols));

  useEffect(() => {
    setRowsDraft(String(rows));
  }, [rows]);

  useEffect(() => {
    setColsDraft(String(cols));
  }, [cols]);

  return (
    <section className="rail-card section-panel">
      <p className="section-kicker">Layout</p>
      <h2>Grid</h2>
      <div className="quick-presets" id="grid-presets">
        {GRID_PRESETS.map((preset) => {
          const label = `${preset.rows} x ${preset.cols}`;
          const isActive = preset.rows === rows && preset.cols === cols;

          return (
            <button
              key={label}
              className="preset-chip"
              data-active={String(isActive)}
              data-cols={preset.cols}
              data-rows={preset.rows}
              type="button"
              aria-pressed={isActive}
              onClick={() => onPresetSelect(preset.rows, preset.cols)}
            >
              {label}
            </button>
          );
        })}
      </div>
      <div className="grid-two">
        <div className="field">
          <label htmlFor="rows-input">Rows</label>
          <input
            id="rows-input"
            type="number"
            min="1"
            max="6"
            value={rowsDraft}
            onInput={(event) => {
              const nextValue = event.currentTarget.value;
              setRowsDraft(nextValue);
              onRowsInput(nextValue);
            }}
            onBlur={() => {
              setRowsDraft(String(rows));
            }}
          />
        </div>
        <div className="field">
          <label htmlFor="cols-input">Cols</label>
          <input
            id="cols-input"
            type="number"
            min="1"
            max="6"
            value={colsDraft}
            onInput={(event) => {
              const nextValue = event.currentTarget.value;
              setColsDraft(nextValue);
              onColsInput(nextValue);
            }}
            onBlur={() => {
              setColsDraft(String(cols));
            }}
          />
        </div>
      </div>
    </section>
  );
}
