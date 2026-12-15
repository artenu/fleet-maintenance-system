// src/utils/files/dataUrl.ts
// Preview foto disimpan sebagai data URL; BE menerima File

const MIME_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

const isDataUrl = (url: string): boolean => url.startsWith("data:");

/** "data:image/png;base64,..." ➔ File */
function dataUrlToFile(dataUrl: string, baseName: string): File {
  const [header, content = ""] = dataUrl.split(",");
  const type = header.slice("data:".length).split(";")[0] || "image/jpeg";
  const bytes = Uint8Array.from(atob(content), (char) => char.charCodeAt(0));
  return new File([bytes], `${baseName}.${MIME_EXTENSIONS[type] ?? "jpg"}`, {
    type,
  });
}

/** Foto baru saja (URL dari server sudah tersimpan, tidak diunggah ulang) */
export function toNewPhotoFiles(urls: string[], baseName: string): File[] {
  return urls
    .filter(isDataUrl)
    .map((url, index) => dataUrlToFile(url, `${baseName}-${index + 1}`));
}
