// receive.js

// ==== DOM refs ====
const uploadBtn = document.getElementById("uploadBtn");
const fileInput = document.getElementById("fileInput");
const result    = document.getElementById("result");

// ==== Config ====
const API_BASE = "http://127.0.0.1:8000";

// Expose globals that script.js expects (only define if missing to preserve demo)
if (typeof window.data === "undefined")      window.data = null;      // { meta, reductions }
if (typeof window.markers_e === "undefined") window.markers_e = null; // markers_each
if (typeof window.markers_p === "undefined") window.markers_p = null; // markers_pair

function setStatus(msg, isError = false) {
  if (!result) return;
  result.textContent = msg;
  result.style.color = isError ? "crimson" : "inherit";
}

function disableUI(disabled) {
  if (uploadBtn) uploadBtn.disabled = disabled;
  if (fileInput) fileInput.disabled = disabled;
}

async function uploadAndProcess(file) {
  // 1) POST /upload with multipart/form-data
  const formData = new FormData();
  formData.append("file", file);

  const uploadResp = await fetch(`${API_BASE}/upload`, {
    method: "POST",
    body: formData,
  });
  if (!uploadResp.ok) {
    throw new Error(`Upload failed: ${uploadResp.status} ${uploadResp.statusText}`);
  }
  const uploadJson = await uploadResp.json();
  if (!uploadJson.ok) {
    throw new Error(uploadJson.message || "Server reported an error during processing.");
  }

  // 2) GET /download?path=...
  const dlUrl = new URL(`${API_BASE}/download`);
  dlUrl.searchParams.set("path", uploadJson.path);

  const procResp = await fetch(dlUrl.toString());
  if (!procResp.ok) {
    throw new Error(`Download failed: ${procResp.status} ${procResp.statusText}`);
  }

  const payload = await procResp.json();
  return { payload, summary: uploadJson.summary || null };
}

async function handleUploadClick() {
  try {
    const selectedFile = fileInput?.files?.[0];
    if (!selectedFile) {
      setStatus("Please select a CSV file first.", true);
      return;
    }
    if (
      selectedFile.type !== "text/csv" &&
      !selectedFile.name.toLowerCase().endsWith(".csv")
    ) {
      setStatus("Please select a CSV file (.csv).", true);
      return;
    }

    disableUI(true);
    setStatus("Uploading and processing… this can take a bit for large files.");

    const { payload, summary } = await uploadAndProcess(selectedFile);

    // Overwrite globals with processed data
    window.data      = payload?.seurat_object || null;
    window.markers_e = payload?.markers_each   || null;
    window.markers_p = payload?.markers_pair   || null;

    // Show a quick summary
    if (summary) {
      setStatus(
        `Processed ${summary.rows} genes across ${summary.columns} cells.\n` +
        `Columns: ${summary.column_names?.slice(0, 6).join(", ")}${summary.column_names?.length > 6 ? ", …" : ""}`
      );
    } else {
      setStatus("Processing complete.");
    }

    // Re-render with uploaded data
    if (typeof window.main === "function") {
      window.main();
    } else {
      console.warn("main() is not defined yet. Ensure script.js defines window.main().");
    }
  } catch (err) {
    console.error(err);
    setStatus(`Error: ${err.message}`, true);
  } finally {
    disableUI(false);
  }
}

// Hook up the click handler
if (uploadBtn) {
  uploadBtn.addEventListener("click", handleUploadClick);
} else {
  console.warn("uploadBtn not found in DOM.");
}

// ===== Default/demo render on page load =====
// We DO NOT touch any existing demo globals; we just render what's already loaded.
window.addEventListener("DOMContentLoaded", () => {
  // If your demo scripts populated globals, just render them.
  // (If not, main() can still decide to render its own built-in demo.)
  if (typeof window.main === "function") {
    try {
      setStatus("Loaded demo dataset. Upload your CSV to replace this view.");
      window.main(); // render demo view first
    } catch (e) {
      console.warn("main() threw during demo render:", e);
    }
  }
});


