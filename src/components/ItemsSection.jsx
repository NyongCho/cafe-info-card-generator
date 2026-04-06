import { useEffect, useRef, useState } from "react";
import { getPointerDropTarget } from "../lib/previewDrag";
import AddItemPopover from "./AddItemPopover";
import ItemCard from "./ItemCard";

export default function ItemsSection({
  items,
  fgColor,
  selectedCountLabel,
  capacityLabel,
  isAddPopoverOpen,
  newItemName,
  newItemIcon,
  canSubmitNewItem,
  onOpenAddPopover,
  onNameInput,
  onIconSelect,
  onCloseAddPopover,
  onSubmitNewItem,
  onEnableAll,
  onDisableAll,
  onToggleItem,
  onDeleteItem,
  onUpdateItemIcon,
  onReorderItem,
}) {
  const [dragState, setDragState] = useState(null);
  const [isDisabledItemsOpen, setIsDisabledItemsOpen] = useState(false);
  const cleanupDragRef = useRef(() => {});
  const dragMetaRef = useRef(null);
  const enabledItems = items.filter((item) => item.enabled);
  const disabledItems = items.filter((item) => !item.enabled);

  useEffect(() => () => cleanupDragRef.current(), []);
  useEffect(() => {
    if (disabledItems.length === 0 || enabledItems.length === 0) {
      setIsDisabledItemsOpen(false);
    }
  }, [disabledItems.length, enabledItems.length]);

  function handleItemPointerDown(itemId, itemGroup, event) {
    if (event.target.closest("button, input, a, [role='dialog']")) {
      return;
    }

    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }

    event.preventDefault();

    const pointerId = event.pointerId;

    document.body.classList.add("is-sorting-items");
    setDragState({
      activeId: itemId,
      overId: null,
      placement: null,
    });
    dragMetaRef.current = {
      activeId: itemId,
      itemGroup,
      pointerId,
      lastIntent: "",
    };

    function cleanupDrag() {
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
      document.body.classList.remove("is-sorting-items");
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

  function handleListPointerMove(event) {
    const dragMeta = dragMetaRef.current;

    if (!dragMeta || event.pointerId !== dragMeta.pointerId) {
      return;
    }

    event.preventDefault();

    const hoveredTile = getPointerDropTarget({
      clientX: event.clientX,
      clientY: event.clientY,
      eventTarget: event.target,
      selector: ".item-tile",
    });

    if (!hoveredTile) {
      setDragState((current) =>
        current
          ? {
              ...current,
              overId: null,
              placement: null,
            }
          : current,
      );
      return;
    }

    const overId = hoveredTile.dataset.itemId;
    const overGroup = hoveredTile.dataset.itemGroup;

    if (
      !overId ||
      overId === dragMeta.activeId ||
      overGroup !== dragMeta.itemGroup
    ) {
      setDragState((current) =>
        current
          ? {
              ...current,
              overId: null,
              placement: null,
            }
          : current,
      );
      return;
    }

    const rect = hoveredTile.getBoundingClientRect();
    const placement =
      event.clientY > rect.top + rect.height / 2 ? "after" : "before";

    setDragState({
      activeId: dragMeta.activeId,
      overId,
      placement,
    });

    const nextIntent = `${overId}:${placement}`;

    if (nextIntent === dragMeta.lastIntent) {
      return;
    }

    dragMeta.lastIntent = nextIntent;
    onReorderItem(dragMeta.activeId, overId, placement);
  }

  function renderItemsList(list, listId) {
    const itemGroup = listId === "items-list" ? "enabled" : "disabled";

    return (
      <div
        className="items-list items-grid"
        id={listId}
        onPointerMove={handleListPointerMove}
      >
        {list.map((item) => (
          <ItemCard
            key={item.id}
            item={item}
            fgColor={fgColor}
            itemGroup={itemGroup}
            isDragging={dragState?.activeId === item.id}
            dropPosition={dragState?.overId === item.id ? dragState.placement : null}
            onPointerDown={(event) =>
              handleItemPointerDown(item.id, itemGroup, event)
            }
            onToggle={onToggleItem}
            onDelete={onDeleteItem}
            onUpdateIcon={onUpdateItemIcon}
          />
        ))}
      </div>
    );
  }

  return (
    <section className="rail-card section-panel">
      <div className="items-header">
        <div>
          <p className="section-kicker">Content</p>
          <h2>아이템</h2>
        </div>
        <div className="add-item-anchor">
          <button
            className="ghost-button"
            id="open-add-modal"
            type="button"
            aria-expanded={isAddPopoverOpen}
            aria-haspopup="dialog"
            onClick={onOpenAddPopover}
          >
            항목 추가
          </button>
          <AddItemPopover
            open={isAddPopoverOpen}
            name={newItemName}
            icon={newItemIcon}
            canSubmit={canSubmitNewItem}
            onNameInput={onNameInput}
            onIconSelect={onIconSelect}
            onClose={onCloseAddPopover}
            onSubmit={onSubmitNewItem}
          />
        </div>
      </div>
      <div className="items-toolbar">
        <div className="items-summary">
          <strong id="items-summary-count">{selectedCountLabel}</strong>
          <span id="items-summary-capacity">{capacityLabel}</span>
        </div>
        <div className="toolbar-actions">
          <button
            className="mini-button"
            id="enable-all-button"
            type="button"
            onClick={onEnableAll}
          >
            전체 켜기
          </button>
          <button
            className="mini-button"
            id="disable-all-button"
            type="button"
            onClick={onDisableAll}
          >
            전체 끄기
          </button>
        </div>
      </div>
      <div className="items-groups">
        <section className="item-group" aria-labelledby="active-items-heading">
          <div className="item-group-header">
            <div>
              <h3 id="active-items-heading">활성 항목</h3>
              <span className="item-group-count">{enabledItems.length}개</span>
            </div>
          </div>
          {enabledItems.length === 0 ? (
            <p className="item-group-empty">활성 항목이 아직 없어요.</p>
          ) : (
            renderItemsList(enabledItems, "items-list")
          )}
        </section>
        {disabledItems.length > 0 ? (
          <section className="item-group">
            <button
              className="item-group-toggle"
              id="disabled-items-toggle"
              type="button"
              aria-expanded={isDisabledItemsOpen}
              onClick={() => setIsDisabledItemsOpen((current) => !current)}
            >
              {isDisabledItemsOpen
                ? `비활성 항목 ${disabledItems.length}개 숨기기`
                : `비활성 항목 ${disabledItems.length}개 보기`}
            </button>
            {isDisabledItemsOpen ? (
              renderItemsList(disabledItems, "disabled-items-list")
            ) : null}
          </section>
        ) : null}
      </div>
    </section>
  );
}
