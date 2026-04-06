import { useEffect, useRef, useState } from "react";
import { buildPhosphorClass, normalizeIconClass } from "../lib/icon";
import { searchIcons } from "../lib/iconCatalog";

export default function IconPickerPopover({
  open,
  selectedIcon,
  onSelect,
  onClose,
}) {
  const [query, setQuery] = useState("");
  const popoverRef = useRef(null);
  const searchInputRef = useRef(null);
  const icons = searchIcons(query);

  useEffect(() => {
    if (!open) {
      setQuery("");
      return undefined;
    }

    searchInputRef.current?.focus();

    function handleKeyDown(event) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    function handlePointerDown(event) {
      if (!popoverRef.current?.contains(event.target)) {
        onClose();
      }
    }

    document.addEventListener("keydown", handleKeyDown);
    document.addEventListener("mousedown", handlePointerDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.removeEventListener("mousedown", handlePointerDown);
    };
  }, [open, onClose]);

  if (!open) {
    return null;
  }

  const normalizedSelectedIcon = normalizeIconClass(selectedIcon);

  return (
    <div
      ref={popoverRef}
      className="icon-picker-popover"
      role="dialog"
      aria-label="아이콘 선택"
    >
      <div className="field">
        <label htmlFor="icon-picker-search">아이콘 검색</label>
        <input
          id="icon-picker-search"
          ref={searchInputRef}
          type="text"
          placeholder="예: coffee, dog, wifi"
          value={query}
          onInput={(event) => setQuery(event.currentTarget.value)}
        />
      </div>

      <p className="helper-text icon-picker-meta">
        {icons.length.toLocaleString("en-US")}개 아이콘
      </p>

      <div className="icon-picker-grid">
        {icons.map(({ icon, label }) => {
          const isSelected = normalizedSelectedIcon === icon;

          return (
            <button
              key={icon}
              className="icon-picker-option"
              data-selected={String(isSelected)}
              type="button"
              aria-label={label}
              aria-pressed={isSelected}
              title={label}
              onClick={() => {
                onSelect(icon);
                onClose();
              }}
            >
              <i aria-hidden="true" className={buildPhosphorClass(icon)}></i>
            </button>
          );
        })}
      </div>
    </div>
  );
}
