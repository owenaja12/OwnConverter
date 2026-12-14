const $ = (id) => document.getElementById(id);
const MAX_FILE_SIZE = 25 * 1024 * 1024;
let selectedImage = null;
let convertedUrl = null;

$("year").textContent = new Date().getFullYear();

// Tabs
document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((x) => x.classList.toggle("active", x === tab));
    document.querySelectorAll(".panel").forEach((x) => x.classList.toggle("active", x.id === `panel-${tab.dataset.panel}`));
  });
});

// API health check: proves the custom Worker is responding.
fetch("/api/health").then((r) => {
  if (!r.ok) throw new Error("API unavailable");
  return r.json();
}).then((data) => {
  $("api-status").textContent = `API ${data.version} · Connected`;
  $("api-status").style.color = "var(--green)";
}).catch(() => {
  $("api-status").textContent = "API unavailable";
  $("api-status").style.color = "#ff8b83";
});

// Image converter
function setImage(file) {
  $("image-message").textContent = "";
  $("download-image").classList.add("disabled");
  $("download-image").removeAttribute("href");
  if (convertedUrl) URL.revokeObjectURL(convertedUrl);
  convertedUrl = null;
  if (!file) return;
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    $("image-message").textContent = "Format tidak didukung. Pilih PNG, JPG, atau WebP.";
    selectedImage = null; $("convert-image").disabled = true; return;
  }
  if (file.size > MAX_FILE_SIZE) {
    $("image-message").textContent = "File melebihi batas 25 MB.";
    selectedImage = null; $("convert-image").disabled = true; return;
  }
  selectedImage = file;
  $("image-meta").textContent = `${file.name} · ${(file.size / 1024 / 1024).toFixed(2)} MB`;
  $("image-meta").classList.remove("hidden");
  $("convert-image").disabled = false;
  $("image-message").textContent = "Gambar siap dikonversi.";
}
$("image-file").addEventListener("change", (e) => setImage(e.target.files[0]));
$("image-quality").addEventListener("input", (e) => $("quality-value").textContent = `${e.target.value}%`);
const drop = $("image-drop");
["dragenter", "dragover"].forEach((name) => drop.addEventListener(name, (e) => { e.preventDefault(); drop.classList.add("drag"); }));
["dragleave", "drop"].forEach((name) => drop.addEventListener(name, (e) => { e.preventDefault(); drop.classList.remove("drag"); }));
drop.addEventListener("drop", (e) => setImage(e.dataTransfer.files[0]));

$("convert-image").addEventListener("click", async () => {
  if (!selectedImage) return;
  $("convert-image").disabled = true;
  $("image-message").textContent = "Sedang mengonversi…";
  try {
    const bitmap = await createImageBitmap(selectedImage);
    const canvas = document.createElement("canvas");
    canvas.width = bitmap.width; canvas.height = bitmap.height;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(bitmap, 0, 0);
    bitmap.close();
    const type = $("image-format").value;
    const quality = Number($("image-quality").value) / 100;
    const blob = await new Promise((resolve, reject) => {
      canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Browser tidak mendukung format keluaran ini.")), type, quality);
    });
    if (convertedUrl) URL.revokeObjectURL(convertedUrl);
    convertedUrl = URL.createObjectURL(blob);
    const ext = type === "image/jpeg" ? "jpg" : type.split("/")[1];
    const base = selectedImage.name.replace(/\.[^.]+$/, "");
    $("download-image").href = convertedUrl;
    $("download-image").download = `${base}-converted.${ext}`;
    $("download-image").classList.remove("disabled");
    $("image-message").textContent = `Selesai: ${(blob.size / 1024 / 1024).toFixed(2)} MB. Unduh hasilnya.`;
  } catch (err) {
    $("image-message").textContent = err.message || "Konversi gagal.";
  } finally {
    $("convert-image").disabled = false;
  }
});

// JSON formatter / minifier
function processJson(minify) {
  try {
    const parsed = JSON.parse($("json-input").value);
    $("json-input").value = JSON.stringify(parsed, null, minify ? 0 : 2);
    $("json-message").textContent = minify ? "JSON berhasil di-minify." : "JSON valid dan berhasil diformat.";
    $("json-message").style.color = "var(--green)";
  } catch (err) {
    $("json-message").textContent = `JSON tidak valid: ${err.message}`;
    $("json-message").style.color = "#ff8b83";
  }
}
$("json-format").addEventListener("click", () => processJson(false));
$("json-minify").addEventListener("click", () => processJson(true));
$("json-copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("json-input").value); $("json-message").textContent = "Disalin ke clipboard."; }
  catch { $("json-message").textContent = "Clipboard tidak tersedia di browser ini."; }
});

// Base64 with UTF-8 support
const toBase64 = (value) => {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  bytes.forEach((b) => binary += String.fromCharCode(b));
  return btoa(binary);
};
const fromBase64 = (value) => {
  const binary = atob(value.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
};
$("base64-encode").addEventListener("click", () => {
  try { $("base64-output").value = toBase64($("base64-input").value); $("base64-message").textContent = "Encoding berhasil."; }
  catch (err) { $("base64-message").textContent = err.message; }
});
$("base64-decode").addEventListener("click", () => {
  try { $("base64-output").value = fromBase64($("base64-input").value); $("base64-message").textContent = "Decoding berhasil."; }
  catch { $("base64-message").textContent = "Base64 tidak valid atau bukan teks UTF-8."; }
});
$("base64-copy").addEventListener("click", async () => {
  try { await navigator.clipboard.writeText($("base64-output").value); $("base64-message").textContent = "Disalin ke clipboard."; }
  catch { $("base64-message").textContent = "Clipboard tidak tersedia di browser ini."; }
});
