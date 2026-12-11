(() => {
  "use strict";

  // DOM Elements
  const dropZone = document.getElementById("dropZone");
  const fileInput = document.getElementById("fileInput");
  const sampleBtn = document.getElementById("sampleBtn");
  const emptySampleBtn = document.getElementById("emptySampleBtn");
  const emptyUploadBtn = document.getElementById("emptyUploadBtn");

  const webcamBtn = document.getElementById("webcamBtn");
  const webcamPanel = document.getElementById("webcamPanel");
  const webcamVideo = document.getElementById("webcamVideo");
  const captureBtn = document.getElementById("captureBtn");
  const stopCameraBtn = document.getElementById("stopCameraBtn");

  const errorBanner = document.getElementById("errorBanner");
  const errorMessage = document.getElementById("errorMessage");
  const dismissErrorBtn = document.getElementById("dismissErrorBtn");

  const sourceBottomRow = document.getElementById("sourceBottomRow");
  const sourceMeta = document.getElementById("sourceMeta");
  const sourceThumb = document.getElementById("sourceThumb");
  const sourceName = document.getElementById("sourceName");
  const sourceDims = document.getElementById("sourceDims");
  const clearSourceBtn = document.getElementById("clearSourceBtn");

  const charsetPreset = document.getElementById("charsetPreset");
  const customCharset = document.getElementById("customCharset");
  const charsetLength = document.getElementById("charsetLength");

  const widthSlider = document.getElementById("widthSlider");
  const widthValue = document.getElementById("widthValue");
  const sharpnessSlider = document.getElementById("sharpnessSlider");
  const sharpnessValue = document.getElementById("sharpnessValue");
  const brightnessSlider = document.getElementById("brightnessSlider");
  const brightnessValue = document.getElementById("brightnessValue");
  const contrastSlider = document.getElementById("contrastSlider");
  const contrastValue = document.getElementById("contrastValue");
  const rotationSlider = document.getElementById("rotationSlider");
  const rotationValue = document.getElementById("rotationValue");
  const autoLevelsToggle = document.getElementById("autoLevelsToggle");
  const ditherToggle = document.getElementById("ditherToggle");
  const resetAdjustmentsBtn = document.getElementById("resetAdjustmentsBtn");

  const modeMonoBtn = document.getElementById("modeMonoBtn");
  const modeColorBtn = document.getElementById("modeColorBtn");
  const monoTintGroup = document.getElementById("monoTintGroup");
  const swatchButtons = Array.from(document.querySelectorAll(".swatch-btn"));
  const presetSwatchButtons = Array.from(document.querySelectorAll(".swatch-btn[data-tint]"));
  const customSwatchBtn = document.getElementById("customSwatchBtn");
  const customTintPicker = document.getElementById("customTintPicker");
  const invertToggle = document.getElementById("invertToggle");

  const copyBtn = document.getElementById("copyBtn");
  const copyBtnLabel = document.getElementById("copyBtnLabel");
  const downloadTxtBtn = document.getElementById("downloadTxtBtn");
  const downloadPngBtn = document.getElementById("downloadPngBtn");

  const previewViewport = document.getElementById("previewViewport");
  const emptyState = document.getElementById("emptyState");
  const asciiOutput = document.getElementById("asciiOutput");
  const gridDims = document.getElementById("gridDims");
  const totalChars = document.getElementById("totalChars");
  const engineStatus = document.getElementById("engineStatus");
  const themeToggleBtn = document.getElementById("themeToggleBtn");

  const zoomOutBtn = document.getElementById("zoomOutBtn");
  const zoomInBtn = document.getElementById("zoomInBtn");
  const zoomFitBtn = document.getElementById("zoomFitBtn");
  const zoomResetBtn = document.getElementById("zoomResetBtn");
  const zoomReadout = document.getElementById("zoomReadout");
  const rotateLeftBtn = document.getElementById("rotateLeftBtn");
  const rotateRightBtn = document.getElementById("rotateRightBtn");
  const rotateReadout = document.getElementById("rotateReadout");

  const workCanvas = document.getElementById("workCanvas");
  const workCtx = workCanvas.getContext("2d", { willReadFrequently: true });

  // View, Rail, Modal & Mobile Dock Elements
  const brandHomeBtn = document.getElementById("brandHomeBtn");
  const navOverviewBtn = document.getElementById("navOverviewBtn");
  const navWorkspaceBtn = document.getElementById("navWorkspaceBtn");
  const landingView = document.getElementById("landingView");
  const workspaceView = document.getElementById("workspaceView");

  const heroLaunchBtn = document.getElementById("heroLaunchBtn");
  const heroUploadBtn = document.getElementById("heroUploadBtn");
  const heroWebcamBtn = document.getElementById("heroWebcamBtn");

  const specsModalBtn = document.getElementById("specsModalBtn");
  const specsModal = document.getElementById("specsModal");
  const closeSpecsModalBtn = document.getElementById("closeSpecsModalBtn");

  const previewStage = document.getElementById("previewStage");
  const controlsPanel = document.getElementById("controlsPanel");
  const mobileViewCanvasBtn = document.getElementById("mobileViewCanvasBtn");
  const mobileViewControlsBtn = document.getElementById("mobileViewControlsBtn");

  // Application State
  const state = {
    sourceCanvas: null, // Offscreen canvas holding original loaded image
    sourceWidth: 0,
    sourceHeight: 0,
    sourceLabel: "",
    charset: "@%#*+=-:. ",
    widthCols: 120,
    sharpness: 40,
    brightness: 0,
    contrast: 0,
    rotationDeg: 0,
    autoLevels: true,
    dithering: false,
    colorMode: "mono", // "mono" | "color"
    monoTint: "#F5F2EA",
    invert: false,
    zoomFontPx: 10, // 10px = 100%
    sampleIndex: 0,
    mediaStream: null,
    renderQueued: false,
    lastOutput: {
      lines: [],
      colorRows: [],
      plainText: "",
      cols: 0,
      rows: 0,
    },
  };

  const ACCEPTED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
  const ACCEPTED_EXT_REGEX = /\.(jpe?g|png|webp)$/i;
  const BASE_FONT_PX = 10;
  const MIN_FONT_PX = 3;
  const MAX_FONT_PX = 25;

  // Measure actual monospace character width-to-height ratio so ASCII art keeps true proportions
  function getCharAspectRatio() {
    const probeCanvas = document.createElement("canvas");
    const probeCtx = probeCanvas.getContext("2d");
    const computedFont = getComputedStyle(asciiOutput).fontFamily || '"Fira Code", "Courier New", monospace';
    probeCtx.font = `100px ${computedFont}`;
    const measuredWidth = probeCtx.measureText("M").width;
    const ratio = measuredWidth / 100;
    if (!Number.isFinite(ratio) || ratio < 0.4 || ratio > 0.8) {
      return 0.58;
    }
    return ratio;
  }

  function showError(msg) {
    errorMessage.textContent = msg;
    errorBanner.classList.remove("hidden");
  }

  function clearError() {
    errorBanner.classList.add("hidden");
    errorMessage.textContent = "";
  }

  function updateStatus(text) {
    engineStatus.textContent = text;
  }

  function escapeHtml(str) {
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  // Load any drawable (HTMLImageElement, HTMLCanvasElement, HTMLVideoElement) into state
  function setImageSource(drawable, width, height, label) {
    const offscreen = document.createElement("canvas");
    offscreen.width = width;
    offscreen.height = height;
    const ctx = offscreen.getContext("2d");
    // Composite against dark background so transparent PNG/WEBP areas stay clean
    ctx.fillStyle = "#000000";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(drawable, 0, 0, width, height);

    state.sourceCanvas = offscreen;
    state.sourceWidth = width;
    state.sourceHeight = height;
    state.sourceLabel = label;

    // Update thumbnail & metadata
    sourceThumb.src = offscreen.toDataURL("image/jpeg", 0.75);
    sourceName.textContent = label;
    sourceDims.textContent = `${width} × ${height} px`;
    sourceMeta.classList.remove("hidden");
    sourceBottomRow.classList.add("has-source");

    // Reveal preview & enable export & rotation buttons
    emptyState.classList.add("hidden");
    asciiOutput.classList.remove("hidden");
    copyBtn.disabled = false;
    downloadTxtBtn.disabled = false;
    downloadPngBtn.disabled = false;
    rotateLeftBtn.disabled = false;
    rotateRightBtn.disabled = false;

    setRotation(0, false);

    // Ensure workspace and canvas pane are visible before measuring viewport for fit zoom
    switchView("workspaceView");
    setMobilePane("canvas");

    renderAsciiNow();
    fitPreviewToViewport();
    updateStatus("Active");
  }

  // Remove / Cut the loaded image and reset preview back to Empty Plate
  function clearImageSource() {
    clearError();
    state.sourceCanvas = null;
    state.sourceWidth = 0;
    state.sourceHeight = 0;
    state.sourceLabel = "";
    state.lastOutput = {
      lines: [],
      colorRows: [],
      plainText: "",
      cols: 0,
      rows: 0,
    };

    sourceThumb.removeAttribute("src");
    sourceMeta.classList.add("hidden");
    sourceBottomRow.classList.remove("has-source");
    fileInput.value = "";

    asciiOutput.textContent = "";
    asciiOutput.classList.add("hidden");
    emptyState.classList.remove("hidden");

    copyBtn.disabled = true;
    downloadTxtBtn.disabled = true;
    downloadPngBtn.disabled = true;
    rotateLeftBtn.disabled = true;
    rotateRightBtn.disabled = true;

    gridDims.textContent = "0 × 0 chars";
    totalChars.textContent = "0 characters";
    setRotation(0, false);
    applyZoom(BASE_FONT_PX);
    updateStatus(state.mediaStream ? "Camera live" : "Ready");
  }

  // Handle Uploaded File
  function handleFile(file) {
    if (!file) return;
    clearError();

    const validType = ACCEPTED_MIME_TYPES.has(file.type) || ACCEPTED_EXT_REGEX.test(file.name);
    if (!validType) {
      showError("Unsupported file format. Please upload a JPG, PNG, or WEBP image.");
      return;
    }

    const objectUrl = URL.createObjectURL(file);
    const img = new Image();

    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      if (img.naturalWidth === 0 || img.naturalHeight === 0) {
        showError("Could not read image dimensions. The file may be corrupted.");
        return;
      }
      setImageSource(img, img.naturalWidth, img.naturalHeight, file.name);
    };

    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      showError("Failed to decode image. Please try a different JPG, PNG, or WEBP file.");
    };

    img.src = objectUrl;
  }

  // Studio Sample Loader (cycles through the 3 studio sample images)
  function loadSampleImage() {
    clearError();
    const samples = Array.isArray(window.STUDIO_SAMPLES) ? window.STUDIO_SAMPLES : [];
    if (samples.length === 0) {
      showError("Studio sample assets could not be loaded.");
      return;
    }

    const current = samples[state.sampleIndex % samples.length];
    state.sampleIndex = (state.sampleIndex + 1) % samples.length;

    const img = new Image();
    img.onload = () => {
      setImageSource(img, img.naturalWidth, img.naturalHeight, current.name);
    };
    img.onerror = () => {
      showError(`Failed to load studio sample: ${current.name}`);
    };
    img.src = current.dataUrl;
  }

  // Webcam Lifecycle
  async function startWebcam() {
    clearError();

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      showError(
        "Camera access is unavailable in this browser or context. Please use HTTPS or localhost."
      );
      return;
    }

    try {
      stopWebcam();
      updateStatus("Requesting camera...");
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: "user", width: { ideal: 1280 }, height: { ideal: 720 } },
        audio: false,
      });

      state.mediaStream = stream;
      webcamVideo.srcObject = stream;
      await webcamVideo.play();
      webcamPanel.classList.remove("hidden");
      updateStatus("Camera live");
    } catch (err) {
      updateStatus(state.sourceCanvas ? "Active" : "Ready");
      const name = err && err.name ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        showError(
          "Camera permission was denied. Enable camera access in your browser site settings and try again."
        );
      } else if (name === "NotFoundError" || name === "DevicesNotFoundError") {
        showError("No camera device was detected on your device.");
      } else if (name === "NotReadableError" || name === "TrackStartError") {
        showError("Camera is currently busy or locked by another application.");
      } else {
        showError(`Unable to access camera: ${err.message || "Unknown error"}`);
      }
    }
  }

  function stopWebcam() {
    if (state.mediaStream) {
      state.mediaStream.getTracks().forEach((track) => track.stop());
      state.mediaStream = null;
    }
    webcamVideo.srcObject = null;
    webcamPanel.classList.add("hidden");
    updateStatus(state.sourceCanvas ? "Active" : "Ready");
  }

  function captureWebcamSnapshot() {
    if (!state.mediaStream || webcamVideo.videoWidth === 0) {
      showError("Camera feed is not ready yet. Please wait a moment and try again.");
      return;
    }
    const w = webcamVideo.videoWidth;
    const h = webcamVideo.videoHeight;
    const stamp = new Date().toTimeString().slice(0, 8).replace(/:/g, "-");
    setImageSource(webcamVideo, w, h, `webcam-${stamp}.png`);
    stopWebcam();
  }

  // Schedule smooth rAF-coalesced re-render
  function scheduleRender() {
    if (!state.sourceCanvas || state.renderQueued) return;
    state.renderQueued = true;
    requestAnimationFrame(() => {
      state.renderQueued = false;
      renderAsciiNow();
    });
  }

  // Progressive multi-step downsampling preserves edges & prevents aliasing on large images
  function downsampleToGrid(sourceCanvas, cols, rows) {
    let curCanvas = sourceCanvas;
    let curW = sourceCanvas.width;
    let curH = sourceCanvas.height;

    while (curW * 0.5 >= cols * 1.5 && curH * 0.5 >= rows * 1.5) {
      const nextW = Math.max(cols, Math.round(curW * 0.5));
      const nextH = Math.max(rows, Math.round(curH * 0.5));
      const stepCanvas = document.createElement("canvas");
      stepCanvas.width = nextW;
      stepCanvas.height = nextH;
      const stepCtx = stepCanvas.getContext("2d");
      stepCtx.imageSmoothingEnabled = true;
      stepCtx.imageSmoothingQuality = "high";
      stepCtx.drawImage(curCanvas, 0, 0, nextW, nextH);
      curCanvas = stepCanvas;
      curW = nextW;
      curH = nextH;
    }

    workCanvas.width = cols;
    workCanvas.height = rows;
    workCtx.imageSmoothingEnabled = true;
    workCtx.imageSmoothingQuality = "high";
    workCtx.drawImage(curCanvas, 0, 0, cols, rows);
    return workCtx.getImageData(0, 0, cols, rows).data;
  }

  // Stretch tonal histogram between 1st and 99th percentiles so dim/flat photos stay crisp
  function applyAutoLevels(lum) {
    const total = lum.length;
    if (total === 0) return;

    const hist = new Uint32Array(256);
    for (let i = 0; i < total; i++) {
      const bin = lum[i] < 0 ? 0 : lum[i] > 255 ? 255 : Math.round(lum[i]);
      hist[bin]++;
    }

    const lowTarget = Math.floor(total * 0.01);
    const highTarget = Math.ceil(total * 0.99);
    let count = 0;
    let low = 0;
    let high = 255;

    for (let i = 0; i < 256; i++) {
      count += hist[i];
      if (count >= lowTarget) {
        low = i;
        break;
      }
    }

    count = 0;
    for (let i = 0; i < 256; i++) {
      count += hist[i];
      if (count >= highTarget) {
        high = i;
        break;
      }
    }

    const span = high - low;
    if (span < 12) return;

    const scale = 255 / span;
    for (let i = 0; i < total; i++) {
      const v = (lum[i] - low) * scale;
      lum[i] = v < 0 ? 0 : v > 255 ? 255 : v;
    }
  }

  // 3x3 unsharp mask at target grid resolution accentuates contours & fine details
  function applyUnsharpMask(lum, cols, rows, sharpnessPct) {
    if (sharpnessPct <= 0 || cols < 3 || rows < 3) return;
    const strength = (sharpnessPct / 100) * 1.75;
    const copy = new Float32Array(lum);

    for (let y = 0; y < rows; y++) {
      const yPrev = y > 0 ? y - 1 : 0;
      const yNext = y < rows - 1 ? y + 1 : rows - 1;

      for (let x = 0; x < cols; x++) {
        const xPrev = x > 0 ? x - 1 : 0;
        const xNext = x < cols - 1 ? x + 1 : cols - 1;

        const blur =
          (copy[yPrev * cols + xPrev] +
            copy[yPrev * cols + x] * 2 +
            copy[yPrev * cols + xNext] +
            copy[y * cols + xPrev] * 2 +
            copy[y * cols + x] * 4 +
            copy[y * cols + xNext] * 2 +
            copy[yNext * cols + xPrev] +
            copy[yNext * cols + x] * 2 +
            copy[yNext * cols + xNext]) /
          16;

        const idx = y * cols + x;
        const sharpened = copy[idx] + strength * (copy[idx] - blur);
        lum[idx] = sharpened < 0 ? 0 : sharpened > 255 ? 255 : sharpened;
      }
    }
  }

  // Rotate source canvas around its center with exact expanded bounding box
  function getRotatedSourceCanvas(sourceCanvas, deg) {
    const normalized = ((deg % 360) + 360) % 360;
    if (normalized === 0) return sourceCanvas;

    const srcW = sourceCanvas.width;
    const srcH = sourceCanvas.height;
    const rad = (normalized * Math.PI) / 180;
    const cos = Math.abs(Math.cos(rad));
    const sin = Math.abs(Math.sin(rad));

    const rotW = Math.max(1, Math.round(srcW * cos + srcH * sin));
    const rotH = Math.max(1, Math.round(srcW * sin + srcH * cos));

    const rotCanvas = document.createElement("canvas");
    rotCanvas.width = rotW;
    rotCanvas.height = rotH;
    const rotCtx = rotCanvas.getContext("2d");

    rotCtx.fillStyle = "#000000";
    rotCtx.fillRect(0, 0, rotW, rotH);
    rotCtx.translate(rotW / 2, rotH / 2);
    rotCtx.rotate(rad);
    rotCtx.drawImage(sourceCanvas, -srcW / 2, -srcH / 2);
    return rotCanvas;
  }

  // Core HTML5 Canvas -> ASCII Conversion Engine
  function renderAsciiNow() {
    if (!state.sourceCanvas) return;

    const chars = Array.from(state.charset.length > 0 ? state.charset : " ");
    const charLen = chars.length;

    const effectiveSource = getRotatedSourceCanvas(state.sourceCanvas, state.rotationDeg);
    const cols = Math.max(40, Math.min(260, state.widthCols));
    const charAspect = getCharAspectRatio();
    const rows = Math.max(
      1,
      Math.round(cols * (effectiveSource.height / effectiveSource.width) * charAspect)
    );

    const data = downsampleToGrid(effectiveSource, cols, rows);
    const totalPixels = cols * rows;

    // Precompute brightness & contrast adjustments
    const brightnessOffset = state.brightness * 2.55;
    const c = state.contrast * 2.0;
    const contrastFactor = (259 * (c + 255)) / (255 * (259 - c));

    const lumBuffer = new Float32Array(totalPixels);
    const rgbBuffer = state.colorMode === "color" ? new Uint8ClampedArray(totalPixels * 3) : null;

    for (let i = 0; i < totalPixels; i++) {
      const pIdx = i * 4;
      let r = data[pIdx];
      let g = data[pIdx + 1];
      let b = data[pIdx + 2];

      if (state.brightness !== 0 || state.contrast !== 0) {
        r = contrastFactor * (r - 128) + 128 + brightnessOffset;
        g = contrastFactor * (g - 128) + 128 + brightnessOffset;
        b = contrastFactor * (b - 128) + 128 + brightnessOffset;

        r = r < 0 ? 0 : r > 255 ? 255 : r;
        g = g < 0 ? 0 : g > 255 ? 255 : g;
        b = b < 0 ? 0 : b > 255 ? 255 : b;
      }

      if (rgbBuffer) {
        const cIdx = i * 3;
        rgbBuffer[cIdx] = Math.round(r);
        rgbBuffer[cIdx + 1] = Math.round(g);
        rgbBuffer[cIdx + 2] = Math.round(b);
      }

      // Rec. 709 perceived luminance
      lumBuffer[i] = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    }

    if (state.autoLevels) {
      applyAutoLevels(lumBuffer);
    }
    if (state.sharpness > 0) {
      applyUnsharpMask(lumBuffer, cols, rows, state.sharpness);
    }

    const lines = new Array(rows);
    const colorRows = state.colorMode === "color" ? new Array(rows) : [];
    const htmlRows = state.colorMode === "color" ? new Array(rows) : null;

    for (let y = 0; y < rows; y++) {
      let lineStr = "";
      const rowColors = state.colorMode === "color" ? new Array(cols) : null;
      let rowHtml = "";
      let runColor = "";
      let runText = "";

      for (let x = 0; x < cols; x++) {
        const i = y * cols + x;
        const lum = lumBuffer[i] < 0 ? 0 : lumBuffer[i] > 255 ? 255 : lumBuffer[i];

        // Character ramp is ordered darkest/densest -> lightest/emptiest.
        // Default (dark background): bright pixel (255) -> index 0 (densest char);
        // Inverted (for light background): dark pixel (0) -> index 0 (densest char).
        let charIdx = 0;
        if (charLen > 1) {
          const norm = state.invert ? lum / 255 : (255 - lum) / 255;
          charIdx = Math.min(charLen - 1, Math.max(0, Math.round(norm * (charLen - 1))));

          if (state.dithering) {
            const quantizedNorm = charIdx / (charLen - 1);
            const quantizedLum = state.invert ? quantizedNorm * 255 : (1 - quantizedNorm) * 255;
            const err = lum - quantizedLum;

            if (x + 1 < cols) lumBuffer[i + 1] += (err * 7) / 16;
            if (y + 1 < rows) {
              if (x - 1 >= 0) lumBuffer[i + cols - 1] += (err * 3) / 16;
              lumBuffer[i + cols] += (err * 5) / 16;
              if (x + 1 < cols) lumBuffer[i + cols + 1] += (err * 1) / 16;
            }
          }
        }
        const ch = chars[charIdx];
        lineStr += ch;

        if (state.colorMode === "color") {
          const cIdx = i * 3;
          let r = rgbBuffer[cIdx];
          let g = rgbBuffer[cIdx + 1];
          let b = rgbBuffer[cIdx + 2];

          // Gentle visibility floor so dark colored details remain legible on dark canvas
          if (ch !== " ") {
            const maxCh = Math.max(r, g, b);
            if (maxCh > 4 && maxCh < 36) {
              const lift = 36 / maxCh;
              r = Math.min(255, Math.round(r * lift));
              g = Math.min(255, Math.round(g * lift));
              b = Math.min(255, Math.round(b * lift));
            }
          }

          const rgb = `rgb(${r},${g},${b})`;
          rowColors[x] = rgb;
          // Group consecutive characters with identical RGB to minimize DOM spans
          if (rgb === runColor) {
            runText += ch;
          } else {
            if (runText.length > 0) {
              rowHtml += `<span style="color:${runColor}">${escapeHtml(runText)}</span>`;
            }
            runColor = rgb;
            runText = ch;
          }
        }
      }

      lines[y] = lineStr;
      if (state.colorMode === "color") {
        if (runText.length > 0) {
          rowHtml += `<span style="color:${runColor}">${escapeHtml(runText)}</span>`;
        }
        colorRows[y] = rowColors;
        htmlRows[y] = rowHtml;
      }
    }

    const plainText = lines.join("\n");
    state.lastOutput = { lines, colorRows, plainText, cols, rows };

    if (state.colorMode === "color") {
      asciiOutput.style.color = "";
      asciiOutput.innerHTML = htmlRows.join("\n");
    } else {
      asciiOutput.style.color = state.monoTint;
      asciiOutput.textContent = plainText;
    }

    gridDims.textContent = `${cols} × ${rows} chars`;
    totalChars.textContent = `${(cols * rows).toLocaleString()} characters`;
  }

  // Zoom Controls
  function applyZoom(fontPx) {
    const clamped = Math.max(MIN_FONT_PX, Math.min(MAX_FONT_PX, fontPx));
    state.zoomFontPx = clamped;
    asciiOutput.style.fontSize = `${clamped}px`;
    const pct = Math.round((clamped / BASE_FONT_PX) * 100);
    zoomReadout.textContent = `${pct}%`;
  }

  function fitPreviewToViewport() {
    if (!state.lastOutput.cols || !state.lastOutput.rows) return;
    const availW = Math.max(200, previewViewport.clientWidth - 88);
    const availH = Math.max(160, previewViewport.clientHeight - 80);
    const charAspect = getCharAspectRatio();

    const maxFontByWidth = availW / (state.lastOutput.cols * charAspect);
    const maxFontByHeight = availH / state.lastOutput.rows;
    const bestFont = Math.floor(Math.min(maxFontByWidth, maxFontByHeight) * 10) / 10;
    applyZoom(bestFont);
  }

  // Export Actions
  async function copyAsciiToClipboard() {
    const text = state.lastOutput.plainText;
    if (!text) return;

    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        fallbackCopy(text);
      }
      copyBtnLabel.textContent = "Copied!";
      setTimeout(() => {
        copyBtnLabel.textContent = "Copy Text";
      }, 1800);
    } catch {
      fallbackCopy(text);
      copyBtnLabel.textContent = "Copied!";
      setTimeout(() => {
        copyBtnLabel.textContent = "Copy Text";
      }, 1800);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
  }

  function downloadTxt() {
    const text = state.lastOutput.plainText;
    if (!text) return;
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    triggerDownload(blob, buildExportFilename("txt"));
  }

  function downloadPng() {
    const { lines, colorRows, cols, rows } = state.lastOutput;
    if (!lines.length) return;

    const exportCanvas = document.createElement("canvas");
    const ctx = exportCanvas.getContext("2d");

    const fontPx = 14;
    const fontFamily = getComputedStyle(asciiOutput).fontFamily || '"Fira Code", "Courier New", monospace';
    ctx.font = `${fontPx}px ${fontFamily}`;

    const charW = ctx.measureText("M").width;
    const lineH = fontPx;
    const padX = 24;
    const padY = 24;

    exportCanvas.width = Math.ceil(cols * charW + padX * 2);
    exportCanvas.height = Math.ceil(rows * lineH + padY * 2);

    // Fill background matching Ink Black specimen plate (#17191C paper / #0F1012 ink mode)
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    ctx.fillStyle = isDark ? "#0F1012" : "#17191C";
    ctx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

    ctx.font = `${fontPx}px ${fontFamily}`;
    ctx.textBaseline = "top";

    if (state.colorMode === "mono") {
      ctx.fillStyle = state.monoTint;
      for (let y = 0; y < rows; y++) {
        const line = lines[y];
        const py = padY + y * lineH;
        // Draw char-by-char so Fira Code ligatures never merge adjacent ASCII symbols
        for (let x = 0; x < line.length; x++) {
          const ch = line[x];
          if (ch === " ") continue;
          ctx.fillText(ch, padX + x * charW, py);
        }
      }
    } else {
      for (let y = 0; y < rows; y++) {
        const line = lines[y];
        const colors = colorRows[y];
        const py = padY + y * lineH;
        for (let x = 0; x < line.length; x++) {
          const ch = line[x];
          if (ch === " ") continue;
          ctx.fillStyle = colors[x];
          ctx.fillText(ch, padX + x * charW, py);
        }
      }
    }

    exportCanvas.toBlob((blob) => {
      if (blob) {
        triggerDownload(blob, buildExportFilename("png"));
      } else {
        const link = document.createElement("a");
        link.download = buildExportFilename("png");
        link.href = exportCanvas.toDataURL("image/png");
        link.click();
      }
    }, "image/png");
  }

  function buildExportFilename(ext) {
    const base = (state.sourceLabel || "ascii-art")
      .replace(/\.[^.]+$/, "")
      .replace(/[^a-z0-9_-]+/gi, "-")
      .replace(/^-+|-+$/g, "")
      .toLowerCase();
    return `${base || "ascii-art"}-${state.widthCols}w.${ext}`;
  }

  function triggerDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  // Event Wiring
  dropZone.addEventListener("click", () => fileInput.click());
  emptyUploadBtn.addEventListener("click", () => fileInput.click());

  dropZone.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  fileInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) handleFile(file);
    fileInput.value = "";
  });

  ["dragenter", "dragover"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.add("drag-over");
    });
  });

  ["dragleave", "drop"].forEach((evt) => {
    dropZone.addEventListener(evt, (e) => {
      e.preventDefault();
      e.stopPropagation();
      dropZone.classList.remove("drag-over");
    });
  });

  dropZone.addEventListener("drop", (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  // Prevent browser from navigating away if user drops slightly outside the dropzone
  document.addEventListener("dragover", (e) => e.preventDefault());
  document.addEventListener("drop", (e) => e.preventDefault());

  sampleBtn.addEventListener("click", loadSampleImage);
  emptySampleBtn.addEventListener("click", loadSampleImage);

  webcamBtn.addEventListener("click", startWebcam);
  captureBtn.addEventListener("click", captureWebcamSnapshot);
  stopCameraBtn.addEventListener("click", stopWebcam);
  clearSourceBtn.addEventListener("click", clearImageSource);
  dismissErrorBtn.addEventListener("click", clearError);

  // Character set controls
  function syncCharsetCount(str) {
    const len = Array.from(str).length;
    charsetLength.textContent = `${len} ${len === 1 ? "char" : "chars"}`;
  }

  charsetPreset.addEventListener("change", () => {
    if (charsetPreset.value !== "custom") {
      state.charset = charsetPreset.value;
      customCharset.value = charsetPreset.value;
      syncCharsetCount(state.charset);
      scheduleRender();
    } else {
      customCharset.focus();
      customCharset.select();
    }
  });

  customCharset.addEventListener("input", () => {
    const val = customCharset.value;
    state.charset = val;
    syncCharsetCount(val);

    // Sync preset dropdown if input matches a preset, otherwise switch to Custom
    const matchedOption = Array.from(charsetPreset.options).find(
      (opt) => opt.value !== "custom" && opt.value === val
    );
    charsetPreset.value = matchedOption ? matchedOption.value : "custom";
    scheduleRender();
  });

  // Sliders
  widthSlider.addEventListener("input", () => {
    state.widthCols = Number(widthSlider.value);
    widthValue.textContent = String(state.widthCols);
    scheduleRender();
  });

  sharpnessSlider.addEventListener("input", () => {
    state.sharpness = Number(sharpnessSlider.value);
    sharpnessValue.textContent = String(state.sharpness);
    scheduleRender();
  });

  brightnessSlider.addEventListener("input", () => {
    state.brightness = Number(brightnessSlider.value);
    brightnessValue.textContent = state.brightness > 0 ? `+${state.brightness}` : String(state.brightness);
    scheduleRender();
  });

  function setRotation(deg, shouldRender = true, refitZoom = false) {
    const wrapped = ((Math.round(deg) % 360) + 360) % 360;
    state.rotationDeg = wrapped;
    rotationSlider.value = String(wrapped);
    rotationValue.textContent = `${wrapped}°`;
    rotateReadout.textContent = `${wrapped}°`;

    if (shouldRender && state.sourceCanvas) {
      if (refitZoom) {
        renderAsciiNow();
        fitPreviewToViewport();
      } else {
        scheduleRender();
      }
    }
  }

  contrastSlider.addEventListener("input", () => {
    state.contrast = Number(contrastSlider.value);
    contrastValue.textContent = state.contrast > 0 ? `+${state.contrast}` : String(state.contrast);
    scheduleRender();
  });

  rotationSlider.addEventListener("input", () => {
    const raw = Number(rotationSlider.value);
    const displayDeg = raw === 360 ? 0 : raw;
    state.rotationDeg = displayDeg;
    rotationValue.textContent = `${raw}°`;
    rotateReadout.textContent = `${displayDeg}°`;
    scheduleRender();
  });

  rotateLeftBtn.addEventListener("click", () => {
    setRotation(state.rotationDeg - 90, true, true);
  });

  rotateRightBtn.addEventListener("click", () => {
    setRotation(state.rotationDeg + 90, true, true);
  });

  autoLevelsToggle.addEventListener("change", () => {
    state.autoLevels = autoLevelsToggle.checked;
    scheduleRender();
  });

  ditherToggle.addEventListener("change", () => {
    state.dithering = ditherToggle.checked;
    scheduleRender();
  });

  resetAdjustmentsBtn.addEventListener("click", () => {
    state.widthCols = 120;
    state.sharpness = 40;
    state.brightness = 0;
    state.contrast = 0;
    state.autoLevels = true;
    state.dithering = false;
    widthSlider.value = "120";
    sharpnessSlider.value = "40";
    brightnessSlider.value = "0";
    contrastSlider.value = "0";
    autoLevelsToggle.checked = true;
    ditherToggle.checked = false;
    widthValue.textContent = "120";
    sharpnessValue.textContent = "40";
    brightnessValue.textContent = "0";
    contrastValue.textContent = "0";
    setRotation(0, false);
    scheduleRender();
  });

  // Color Mode & Swatches
  function setColorMode(mode) {
    state.colorMode = mode;
    const isMono = mode === "mono";
    modeMonoBtn.classList.toggle("active", isMono);
    modeMonoBtn.setAttribute("aria-pressed", String(isMono));
    modeColorBtn.classList.toggle("active", !isMono);
    modeColorBtn.setAttribute("aria-pressed", String(!isMono));
    monoTintGroup.classList.toggle("hidden", !isMono);
    scheduleRender();
  }

  modeMonoBtn.addEventListener("click", () => setColorMode("mono"));
  modeColorBtn.addEventListener("click", () => setColorMode("color"));

  function getContrastCheckColor(hex) {
    const clean = hex.replace("#", "");
    if (clean.length !== 6) return "#17191C";
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return lum > 135 ? "#17191C" : "#F5F2EA";
  }

  function applyCustomTint(hex) {
    swatchButtons.forEach((b) => b.classList.remove("active"));
    customSwatchBtn.classList.add("active");
    customSwatchBtn.style.setProperty("--swatch", hex);
    customSwatchBtn.style.setProperty("--check", getContrastCheckColor(hex));
    state.monoTint = hex;
    if (state.colorMode === "mono") {
      asciiOutput.style.color = state.monoTint;
    }
  }

  presetSwatchButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      swatchButtons.forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      state.monoTint = btn.dataset.tint || "#F5F2EA";
      if (state.colorMode === "mono") {
        asciiOutput.style.color = state.monoTint;
      }
    });
  });

  customTintPicker.addEventListener("input", () => applyCustomTint(customTintPicker.value));
  customTintPicker.addEventListener("change", () => applyCustomTint(customTintPicker.value));

  invertToggle.addEventListener("change", () => {
    state.invert = invertToggle.checked;
    scheduleRender();
  });

  // Zoom controls
  zoomInBtn.addEventListener("click", () => applyZoom(state.zoomFontPx + 1));
  zoomOutBtn.addEventListener("click", () => applyZoom(state.zoomFontPx - 1));
  zoomResetBtn.addEventListener("click", () => applyZoom(BASE_FONT_PX));
  zoomFitBtn.addEventListener("click", fitPreviewToViewport);

  previewViewport.addEventListener(
    "wheel",
    (e) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 1 : -1;
        applyZoom(state.zoomFontPx + delta);
      }
    },
    { passive: false }
  );

  // Theme Management (Warm Paper / Ink Black)
  const THEME_STORAGE_KEY = "asciilab-theme";

  function applyTheme(theme, persist = true) {
    const resolved = theme === "dark" ? "dark" : "light";
    if (resolved === "dark") {
      document.documentElement.setAttribute("data-theme", "dark");
    } else {
      document.documentElement.removeAttribute("data-theme");
    }

    const isDark = resolved === "dark";
    themeToggleBtn.setAttribute("aria-checked", String(isDark));
    themeToggleBtn.setAttribute(
      "aria-label",
      isDark ? "Switch to light Paper theme" : "Switch to dark Ink theme"
    );

    if (persist) {
      try {
        localStorage.setItem(THEME_STORAGE_KEY, resolved);
      } catch {
        // Ignore storage restrictions
      }
    }
  }

  function loadInitialTheme() {
    try {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      if (saved === "dark" || saved === "light") {
        applyTheme(saved, false);
        return;
      }
    } catch {
      // Ignore storage restrictions
    }
    applyTheme("light", false);
  }

  themeToggleBtn.addEventListener("click", () => {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    applyTheme(isDark ? "light" : "dark");
  });

  // View Switching (Overview <-> Workspace)
  function switchView(targetId) {
    const showWorkspace = targetId === "workspaceView";
    landingView.classList.toggle("hidden", showWorkspace);
    workspaceView.classList.toggle("hidden", !showWorkspace);

    navOverviewBtn.classList.toggle("active", !showWorkspace);
    navWorkspaceBtn.classList.toggle("active", showWorkspace);
    navOverviewBtn.setAttribute("aria-current", showWorkspace ? "false" : "page");
    navWorkspaceBtn.setAttribute("aria-current", showWorkspace ? "page" : "false");

    if (showWorkspace && state.sourceCanvas) {
      requestAnimationFrame(() => fitPreviewToViewport());
    }
  }

  // Mobile Dual-Tier Pane Switcher
  function setMobilePane(pane) {
    const showCanvas = pane === "canvas";
    previewStage.classList.toggle("active-mobile-pane", showCanvas);
    controlsPanel.classList.toggle("active-mobile-pane", !showCanvas);
    mobileViewCanvasBtn.classList.toggle("active", showCanvas);
    mobileViewControlsBtn.classList.toggle("active", !showCanvas);
  }

  brandHomeBtn.addEventListener("click", () => switchView("landingView"));
  navOverviewBtn.addEventListener("click", () => switchView("landingView"));
  navWorkspaceBtn.addEventListener("click", () => switchView("workspaceView"));

  heroLaunchBtn.addEventListener("click", () => switchView("workspaceView"));
  heroUploadBtn.addEventListener("click", () => fileInput.click());
  heroWebcamBtn.addEventListener("click", () => {
    switchView("workspaceView");
    setMobilePane("controls");
    startWebcam();
  });

  mobileViewCanvasBtn.addEventListener("click", () => {
    setMobilePane("canvas");
    if (state.sourceCanvas) requestAnimationFrame(() => fitPreviewToViewport());
  });
  mobileViewControlsBtn.addEventListener("click", () => setMobilePane("controls"));

  // Tool Rail Quick-Jump & Scroll-Spy
  const railButtons = Array.from(document.querySelectorAll(".rail-btn"));
  const stageSections = railButtons
    .map((btn) => document.getElementById(btn.dataset.stageTarget))
    .filter(Boolean);

  function setActiveRail(stageId) {
    railButtons.forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.stageTarget === stageId);
    });
  }

  railButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const target = document.getElementById(btn.dataset.stageTarget);
      if (!target) return;
      setActiveRail(target.id);
      target.scrollIntoView({ behavior: "smooth", block: "start" });
      target.classList.add("is-highlighted");
      setTimeout(() => target.classList.remove("is-highlighted"), 650);
    });
  });

  if ("IntersectionObserver" in window && stageSections.length) {
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0) {
          setActiveRail(visible[0].target.id);
        }
      },
      {
        root: controlsPanel,
        threshold: [0.35, 0.65],
      }
    );
    stageSections.forEach((section) => observer.observe(section));
  }

  // Specs Modal Lifecycle
  function openSpecsModal() {
    specsModal.classList.remove("hidden");
    closeSpecsModalBtn.focus();
  }

  function closeSpecsModal() {
    specsModal.classList.add("hidden");
    specsModalBtn.focus();
  }

  specsModalBtn.addEventListener("click", openSpecsModal);
  closeSpecsModalBtn.addEventListener("click", closeSpecsModal);
  specsModal.addEventListener("click", (e) => {
    if (e.target === specsModal) closeSpecsModal();
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !specsModal.classList.contains("hidden")) {
      closeSpecsModal();
    }
  });

  // Export buttons
  copyBtn.addEventListener("click", copyAsciiToClipboard);
  downloadTxtBtn.addEventListener("click", downloadTxt);
  downloadPngBtn.addEventListener("click", downloadPng);

  // Clean up camera if user leaves page
  window.addEventListener("beforeunload", stopWebcam);

  // Initialize theme & readouts
  loadInitialTheme();
  syncCharsetCount(state.charset);
  applyZoom(BASE_FONT_PX);
})();
