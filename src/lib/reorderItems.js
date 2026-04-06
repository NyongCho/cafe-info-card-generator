export function reorderItems(currentItems, activeId, overId, placement) {
  const activeIndex = currentItems.findIndex((item) => item.id === activeId);
  const overIndex = currentItems.findIndex((item) => item.id === overId);

  if (activeIndex === -1 || overIndex === -1 || activeId === overId) {
    return currentItems;
  }

  const nextItems = [...currentItems];
  const [activeItem] = nextItems.splice(activeIndex, 1);
  let insertIndex = nextItems.findIndex((item) => item.id === overId);

  if (insertIndex === -1) {
    return currentItems;
  }

  if (placement === "after") {
    insertIndex += 1;
  }

  nextItems.splice(insertIndex, 0, activeItem);

  const orderChanged = nextItems.some(
    (item, index) => item.id !== currentItems[index]?.id,
  );

  return orderChanged ? nextItems : currentItems;
}

export function toggleItemEnabled(currentItems, itemId) {
  const targetIndex = currentItems.findIndex((item) => item.id === itemId);

  if (targetIndex === -1) {
    return currentItems;
  }

  const nextItems = currentItems.map((item) =>
    item.id === itemId ? { ...item, enabled: !item.enabled } : item,
  );

  const groupedItems = [
    ...nextItems.filter((item) => item.enabled),
    ...nextItems.filter((item) => !item.enabled),
  ];

  const stateChanged = groupedItems.some(
    (item, index) =>
      item.id !== currentItems[index]?.id ||
      item.enabled !== currentItems[index]?.enabled,
  );

  return stateChanged ? groupedItems : currentItems;
}

export function reorderEnabledItems(currentItems, activeId, overId) {
  const enabledItems = currentItems.filter((item) => item.enabled);
  const activeIndex = enabledItems.findIndex((item) => item.id === activeId);
  const overIndex = enabledItems.findIndex((item) => item.id === overId);

  if (activeIndex === -1 || overIndex === -1 || activeId === overId) {
    return currentItems;
  }

  const nextEnabledItems = [...enabledItems];
  const [activeItem] = nextEnabledItems.splice(activeIndex, 1);
  nextEnabledItems.splice(overIndex, 0, activeItem);

  let enabledCursor = 0;
  const nextItems = currentItems.map((item) =>
    item.enabled ? nextEnabledItems[enabledCursor++] : item,
  );

  const orderChanged = nextItems.some(
    (item, index) => item.id !== currentItems[index]?.id,
  );

  return orderChanged ? nextItems : currentItems;
}
