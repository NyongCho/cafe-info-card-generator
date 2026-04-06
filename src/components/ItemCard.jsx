import IconPickerButton from "./IconPickerButton";

export default function ItemCard({
  item,
  fgColor,
  itemGroup,
  onToggle,
  onDelete,
  onUpdateIcon,
  onPointerDown,
  isDragging,
  dropPosition,
}) {
  return (
    <article
      className="item-tile"
      data-item-id={item.id}
      data-item-group={itemGroup}
      data-active={String(item.enabled)}
      data-dragging={String(isDragging)}
      data-drop-position={dropPosition || ""}
      onPointerDown={onPointerDown}
    >
      <div className="item-tile-main">
        <IconPickerButton
          icon={item.icon}
          label={item.name}
          ariaLabel={`${item.name} 아이콘 변경`}
          className="item-icon"
          previewClassName="item-icon-preview"
          previewStyle={{ color: fgColor }}
          onSelect={(icon) => onUpdateIcon(item.id, icon)}
        />
        <strong className="item-name">{item.name}</strong>
      </div>
      <div className="item-actions">
        <button
          className="item-delete-button"
          type="button"
          aria-label={`${item.name} 항목 삭제하기`}
          onClick={() => onDelete(item.id)}
        >
          <span className="ph ph-trash" aria-hidden="true"></span>
        </button>
        <button
          className="toggle"
          data-active={String(item.enabled)}
          type="button"
          aria-pressed={item.enabled}
          aria-label={
            item.enabled
              ? `${item.name} 항목 숨기기`
              : `${item.name} 항목 표시하기`
          }
          onClick={() => onToggle(item.id)}
        >
          <span className="visually-hidden">항목 활성화 전환</span>
        </button>
      </div>
    </article>
  );
}
