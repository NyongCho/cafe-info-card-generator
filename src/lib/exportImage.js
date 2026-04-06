export async function waitForAssets() {
  const fontReady = document.fonts ? document.fonts.ready : Promise.resolve();

  await fontReady;
  await new Promise((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(resolve);
    });
  });
}

export async function exportCaptureAsPng(node) {
  if (!node) {
    throw new Error("Capture node is required");
  }

  if (typeof window.html2canvas !== "function") {
    throw new Error("html2canvas is not available");
  }

  await waitForAssets();

  const canvas = await window.html2canvas(node, {
    backgroundColor: null,
    scale: 2,
    useCORS: true,
    allowTaint: false,
    logging: false,
  });

  const link = document.createElement("a");
  const stamp = new Date().toISOString().slice(0, 10);

  link.download = `cafe-summary-${stamp}.png`;
  link.href = canvas.toDataURL("image/png");
  link.click();

  return link.download;
}
