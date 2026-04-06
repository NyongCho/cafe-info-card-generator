import { useEffect, useRef } from "react";
import IconPickerButton from "./IconPickerButton";

export default function AddItemPopover({
  open,
  name,
  icon,
  canSubmit,
  onNameInput,
  onIconSelect,
  onClose,
  onSubmit,
}) {
  const nameInputRef = useRef(null);
  const popoverRef = useRef(null);

  useEffect(() => {
    if (!open) {
      return undefined;
    }

    nameInputRef.current?.focus();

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

  function handleInputKeyDown(event) {
    if (event.key === "Enter" && canSubmit) {
      event.preventDefault();
      onSubmit();
    }
  }

  if (!open) {
    return null;
  }

  return (
    <div
      ref={popoverRef}
      className="add-item-popover"
      role="dialog"
      aria-labelledby="add-item-title"
    >
      <p className="section-kicker">Add Item</p>
      <h3 id="add-item-title">새 항목 추가</h3>

      <div className="field section-gap-sm">
        <label htmlFor="new-item-name">항목 이름</label>
        <input
          id="new-item-name"
          ref={nameInputRef}
          type="text"
          maxLength="18"
          placeholder="예: 애견 동반"
          value={name}
          onInput={onNameInput}
          onKeyDown={handleInputKeyDown}
        />
      </div>

      <div className="field section-gap-sm">
        <label>아이콘</label>
        <IconPickerButton
          icon={icon}
          label="아이콘 선택"
          ariaLabel="아이콘 선택"
          className="icon-picker-trigger"
          previewClassName="icon-picker-trigger-preview"
          textClassName="icon-picker-trigger-text"
          onSelect={onIconSelect}
        />
      </div>

      <p className="helper-text add-item-note">
        항목에 어울리는 아이콘을 골라두면 미리보기와 저장 이미지에 바로 반영돼요.
      </p>

      <div className="add-item-actions">
        <button
          className="secondary-button"
          id="cancel-add-item"
          type="button"
          onClick={onClose}
        >
          닫기
        </button>
        <button
          className="primary-button"
          id="submit-add-item"
          type="button"
          disabled={!canSubmit}
          onClick={onSubmit}
        >
          항목 추가하기
        </button>
      </div>
    </div>
  );
}
