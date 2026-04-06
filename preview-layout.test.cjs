const test = require("node:test");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");

const BROWSE = "/home/nyong/.codex/skills/gstack/browse/dist/browse";
const URL = process.env.CAFE_APP_URL || "http://127.0.0.1:4173/";

function runBrowse(...args) {
  return execFileSync(BROWSE, args, {
    encoding: "utf8",
  });
}

function runBrowseJson(expression) {
  const output = runBrowse(
    "js",
    `(() => "__RESULT__" + JSON.stringify(${expression}))()`,
  );
  const marker = "__RESULT__";
  const index = output.lastIndexOf(marker);

  if (index === -1) {
    throw new Error(`Browse output did not contain ${marker}: ${output}`);
  }

  return JSON.parse(output.slice(index + marker.length).trim());
}

function setGrid(rows, cols) {
  return `(() => {
    const rowsInput = document.querySelector('#rows-input');
    const colsInput = document.querySelector('#cols-input');
    rowsInput.value = '${rows}';
    rowsInput.dispatchEvent(new Event('input', { bubbles: true }));
    colsInput.value = '${cols}';
    colsInput.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`;
}

function setSize(iconScale, labelScale) {
  return `(() => {
    const iconScaleInput = document.querySelector('#icon-scale-input');
    const labelScaleInput = document.querySelector('#label-scale-input');
    iconScaleInput.value = '${iconScale}';
    iconScaleInput.dispatchEvent(new Event('input', { bubbles: true }));
    labelScaleInput.value = '${labelScale}';
    labelScaleInput.dispatchEvent(new Event('input', { bubbles: true }));
    return true;
  })()`;
}

function setSizeNumberInput(iconScale, labelScale) {
  return `(() => {
    const iconScaleInput = document.querySelector('#icon-scale-number-input');
    const labelScaleInput = document.querySelector('#label-scale-number-input');
    iconScaleInput.focus();
    iconScaleInput.value = '${iconScale}';
    iconScaleInput.dispatchEvent(new Event('input', { bubbles: true }));
    iconScaleInput.blur();
    labelScaleInput.focus();
    labelScaleInput.value = '${labelScale}';
    labelScaleInput.dispatchEvent(new Event('input', { bubbles: true }));
    labelScaleInput.blur();
    return {
      iconValue: iconScaleInput.value,
      labelValue: labelScaleInput.value,
    };
  })()`;
}

test.after(() => {
  try {
    runBrowse("stop");
  } catch {}
});

test("2x5 keeps row tracks from overlapping", () => {
  runBrowse("goto", URL);
  runBrowse("click", '[data-rows="2"][data-cols="5"]');

  const { overlap } = runBrowseJson(`(() => {
    const tiles = [...document.querySelector('#preview-grid').children];
    const firstRowTile = tiles[0].getBoundingClientRect();
    const secondRowTile = tiles[5].getBoundingClientRect();

    return {
      overlap: Number((firstRowTile.bottom - secondRowTile.top).toFixed(3)),
    };
  })()`);

  assert.ok(overlap <= 1, `expected no row overlap, got ${overlap}`);
});

test("1x5 does not push tiles below the grid", () => {
  runBrowse("goto", URL);
  runBrowse("js", setGrid(1, 5));

  const { overflowBottom } = runBrowseJson(`(() => {
    const grid = document.querySelector('#preview-grid').getBoundingClientRect();
    const tile = document.querySelector('.capture-tile').getBoundingClientRect();

    return {
      overflowBottom: Number((tile.bottom - grid.bottom).toFixed(3)),
    };
  })()`);

  assert.ok(
    overflowBottom <= 1,
    `expected no bottom overflow, got ${overflowBottom}`,
  );
});

test("compact grids reduce tile inner spacing", () => {
  runBrowse("goto", URL);
  runBrowse("js", setGrid(1, 5));

  const { padding, gap } = runBrowseJson(`(() => {
    const innerStyle = getComputedStyle(document.querySelector('.tile-inner'));

    return {
      padding: Number.parseFloat(innerStyle.paddingTop),
      gap: Number.parseFloat(innerStyle.gap),
    };
  })()`);

  assert.ok(padding <= 8, `expected compact padding <= 8, got ${padding}`);
  assert.ok(gap <= 8, `expected compact gap <= 8, got ${gap}`);
});

test("2x4 tiles use a denser content scale", () => {
  runBrowse("goto", URL);
  runBrowse("click", '[data-rows="2"][data-cols="4"]');

  const { occupancy } = runBrowseJson(`(() => {
    const tile = document.querySelector('.capture-tile').getBoundingClientRect();
    const inner = document.querySelector('.tile-inner').getBoundingClientRect();

    return {
      occupancy: Number((inner.height / tile.height).toFixed(3)),
    };
  })()`);

  assert.ok(
    occupancy >= 0.6,
    `expected denser tile content with occupancy >= 0.6, got ${occupancy}`,
  );
});

test("4x4 tiles stay visually dense enough", () => {
  runBrowse("goto", URL);
  runBrowse("js", setGrid(4, 4));

  const { contentRatio } = runBrowseJson(`(() => {
    const tile = document.querySelector('.capture-tile').getBoundingClientRect();
    const icon = document.querySelector('.tile-icon').getBoundingClientRect();
    const label = document.querySelector('.tile-label').getBoundingClientRect();
    const contentSpan = label.bottom - icon.top;

    return {
      contentRatio: Number((contentSpan / tile.height).toFixed(3)),
    };
  })()`);

  assert.ok(
    contentRatio >= 0.46,
    `expected 4x4 tile content ratio >= 0.46, got ${contentRatio}`,
  );
});

test("2x4 and 4x4 keep the same tile icon scale when the cell size matches", () => {
  runBrowse("goto", URL);
  runBrowse("click", '[data-rows="2"][data-cols="4"]');

  const twoByFour = runBrowseJson(`(() => {
    return {
      icon: Number.parseFloat(getComputedStyle(document.querySelector('.tile-icon')).fontSize),
      label: Number.parseFloat(getComputedStyle(document.querySelector('.tile-label')).fontSize),
    };
  })()`);

  runBrowse("js", setGrid(4, 4));

  const fourByFour = runBrowseJson(`(() => {
    return {
      icon: Number.parseFloat(getComputedStyle(document.querySelector('.tile-icon')).fontSize),
      label: Number.parseFloat(getComputedStyle(document.querySelector('.tile-label')).fontSize),
    };
  })()`);

  assert.ok(
    Math.abs(twoByFour.icon - fourByFour.icon) <= 1,
    `expected 2x4 and 4x4 icon sizes to match within 1px, got ${twoByFour.icon} vs ${fourByFour.icon}`,
  );
  assert.ok(
    Math.abs(twoByFour.label - fourByFour.label) <= 1,
    `expected 2x4 and 4x4 label sizes to match within 1px, got ${twoByFour.label} vs ${fourByFour.label}`,
  );
});

test("size panel updates icon and label scale in the preview", () => {
  runBrowse("goto", URL);

  const before = runBrowseJson(`(() => {
    return {
      icon: Number.parseFloat(getComputedStyle(document.querySelector('.tile-icon')).fontSize),
      label: Number.parseFloat(getComputedStyle(document.querySelector('.tile-label')).fontSize),
    };
  })()`);

  runBrowse("js", setSize(130, 85));

  const after = runBrowseJson(`(() => {
    return {
      icon: Number.parseFloat(getComputedStyle(document.querySelector('.tile-icon')).fontSize),
      label: Number.parseFloat(getComputedStyle(document.querySelector('.tile-label')).fontSize),
    };
  })()`);

  assert.ok(
    after.icon > before.icon,
    `expected icon size to increase from ${before.icon}, got ${after.icon}`,
  );
  assert.ok(
    after.label < before.label,
    `expected label size to decrease from ${before.label}, got ${after.label}`,
  );
});

test("size number inputs clamp to the supported range", () => {
  runBrowse("goto", URL);
  runBrowse("js", setSizeNumberInput(999, 12));

  const after = runBrowseJson(`(() => {
    return {
      iconValue: Number.parseInt(document.querySelector('#icon-scale-number-input').value, 10),
      labelValue: Number.parseInt(document.querySelector('#label-scale-number-input').value, 10),
      iconScale: document.querySelector('#preview-grid').style.getPropertyValue('--tile-icon-scale'),
      labelScale: document.querySelector('#preview-grid').style.getPropertyValue('--tile-label-scale'),
    };
  })()`);

  assert.equal(after.iconValue, 150, `expected icon input to clamp to 150, got ${after.iconValue}`);
  assert.equal(after.labelValue, 70, `expected label input to clamp to 70, got ${after.labelValue}`);
  assert.equal(after.iconScale, "1.5", `expected icon scale var to be 1.5, got ${after.iconScale}`);
  assert.equal(after.labelScale, "0.7", `expected label scale var to be 0.7, got ${after.labelScale}`);
});

test("output grid corners stay square", () => {
  runBrowse("goto", URL);

  const { gridRadius, shellRadius } = runBrowseJson(`(() => {
    const gridStyle = getComputedStyle(document.querySelector('#preview-grid'));
    const shellStyle = getComputedStyle(document.querySelector('#capture-shell'));

    return {
      gridRadius: Number.parseFloat(gridStyle.borderTopLeftRadius),
      shellRadius: Number.parseFloat(shellStyle.borderTopLeftRadius),
    };
  })()`);

  assert.equal(gridRadius, 0, `expected square grid corners, got ${gridRadius}`);
  assert.equal(
    shellRadius,
    0,
    `expected square capture shell corners, got ${shellRadius}`,
  );
});

test("live preview header does not stretch to fill the rail height", () => {
  runBrowse("goto", URL);

  const { metaHeight, metaCopyHeight, metaToCopyRatio } = runBrowseJson(`(() => {
    const meta = document.querySelector('.stage-meta').getBoundingClientRect();
    const metaCopy = document.querySelector('.stage-meta-copy').getBoundingClientRect();

    return {
      metaHeight: Number(meta.height.toFixed(3)),
      metaCopyHeight: Number(metaCopy.height.toFixed(3)),
      metaToCopyRatio: Number((meta.height / metaCopy.height).toFixed(3)),
    };
  })()`);

  assert.ok(
    metaHeight <= 130,
    `expected compact live preview header height <= 130, got ${metaHeight}`,
  );
  assert.ok(
    metaToCopyRatio <= 1.7,
    `expected live preview header to track its content instead of stretching; content height ${metaCopyHeight}, header height ${metaHeight}, ratio ${metaToCopyRatio}`,
  );
});
