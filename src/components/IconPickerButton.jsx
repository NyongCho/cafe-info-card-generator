import { useState } from "react";
import { buildPhosphorClass, normalizeIconClass } from "../lib/icon";
import IconPickerPopover from "./IconPickerPopover";

export default function IconPickerButton({
  icon,
  label,
  ariaLabel,
  className,
  previewClassName,
  previewStyle,
  textClassName,
  onSelect,
}) {
  const [open, setOpen] = useState(false);
  const normalizedIcon = normalizeIconClass(icon);

  return (
    <div className="icon-picker-anchor">
      <button
        className={className}
        type="button"
        aria-label={ariaLabel}
        aria-expanded={open}
        aria-haspopup="dialog"
        onClick={() => setOpen((current) => !current)}
      >
        <span className={previewClassName} style={previewStyle} aria-hidden="true">
          <i className={buildPhosphorClass(normalizedIcon)}></i>
        </span>
        {textClassName ? <span className={textClassName}>{label}</span> : null}
      </button>

      <IconPickerPopover
        open={open}
        selectedIcon={normalizedIcon}
        onClose={() => setOpen(false)}
        onSelect={onSelect}
      />
    </div>
  );
}
