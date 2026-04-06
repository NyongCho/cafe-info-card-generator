import { useEffect, useState } from "react";
import {
  clampTileScale,
  MAX_TILE_SCALE,
  MIN_TILE_SCALE,
} from "../lib/gridLayout";

export default function SizeSettingsSection({
  iconScale,
  labelScale,
  onIconScaleChange,
  onLabelScaleChange,
}) {
  const [iconScaleDraft, setIconScaleDraft] = useState(String(iconScale));
  const [labelScaleDraft, setLabelScaleDraft] = useState(String(labelScale));

  useEffect(() => {
    setIconScaleDraft(String(iconScale));
  }, [iconScale]);

  useEffect(() => {
    setLabelScaleDraft(String(labelScale));
  }, [labelScale]);

  function commitIconScale(value) {
    const nextValue = String(clampTileScale(value));
    setIconScaleDraft(nextValue);
    onIconScaleChange(nextValue);
  }

  function commitLabelScale(value) {
    const nextValue = String(clampTileScale(value));
    setLabelScaleDraft(nextValue);
    onLabelScaleChange(nextValue);
  }

  return (
    <section className="rail-card section-panel">
      <p className="section-kicker">Scale</p>
      <h2>크기</h2>
      <div className="field section-gap">
        <label htmlFor="icon-scale-input">아이콘 크기</label>
        <div className="range-field">
          <input
            id="icon-scale-input"
            aria-label="아이콘 크기"
            className="range-input"
            type="range"
            min={MIN_TILE_SCALE}
            max={MAX_TILE_SCALE}
            step="1"
            value={iconScale}
            onInput={(event) => onIconScaleChange(event.currentTarget.value)}
          />
          <div className="range-number-wrap">
            <input
              id="icon-scale-number-input"
              aria-label="아이콘 크기 직접 입력"
              className="range-number-input"
              type="number"
              min={MIN_TILE_SCALE}
              max={MAX_TILE_SCALE}
              step="1"
              value={iconScaleDraft}
              onInput={(event) => {
                const { value } = event.currentTarget;
                setIconScaleDraft(value);

                if (value.trim() === "") {
                  return;
                }

                const numeric = Number.parseInt(value, 10);

                if (
                  !Number.isNaN(numeric) &&
                  numeric >= MIN_TILE_SCALE &&
                  numeric <= MAX_TILE_SCALE
                ) {
                  onIconScaleChange(value);
                }
              }}
              onBlur={(event) => commitIconScale(event.currentTarget.value)}
            />
            <span className="range-suffix">%</span>
          </div>
        </div>
      </div>

      <div className="field section-gap">
        <label htmlFor="label-scale-input">글자 크기</label>
        <div className="range-field">
          <input
            id="label-scale-input"
            aria-label="글자 크기"
            className="range-input"
            type="range"
            min={MIN_TILE_SCALE}
            max={MAX_TILE_SCALE}
            step="1"
            value={labelScale}
            onInput={(event) => onLabelScaleChange(event.currentTarget.value)}
          />
          <div className="range-number-wrap">
            <input
              id="label-scale-number-input"
              aria-label="글자 크기 직접 입력"
              className="range-number-input"
              type="number"
              min={MIN_TILE_SCALE}
              max={MAX_TILE_SCALE}
              step="1"
              value={labelScaleDraft}
              onInput={(event) => {
                const { value } = event.currentTarget;
                setLabelScaleDraft(value);

                if (value.trim() === "") {
                  return;
                }

                const numeric = Number.parseInt(value, 10);

                if (
                  !Number.isNaN(numeric) &&
                  numeric >= MIN_TILE_SCALE &&
                  numeric <= MAX_TILE_SCALE
                ) {
                  onLabelScaleChange(value);
                }
              }}
              onBlur={(event) => commitLabelScale(event.currentTarget.value)}
            />
            <span className="range-suffix">%</span>
          </div>
        </div>
      </div>
    </section>
  );
}
