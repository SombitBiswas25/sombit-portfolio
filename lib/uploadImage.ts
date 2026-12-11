export interface UploadImageOptions {
  csrfToken: string;
  altText?: string;
  caption?: string;
  blogId?: number | null;
  onProgress?: (percent: number) => void;
}

export interface UploadImageResult {
  id: number;
  url: string;
  thumbnailUrl: string;
  altText: string;
  caption: string;
}

const ALLOWED_IMAGE_MIMES = new Set([
  "image/png",
  "image/jpeg",
  "image/webp",
]);

// 768 KB per chunk stays safely below PHP's default 2 MB upload_max_filesize / 8 MB post_max_size
const CHUNK_SIZE_BYTES = 768 * 1024;

async function postUploadFormData(
  csrfToken: string,
  formData: FormData,
  fallbackError: string
): Promise<Record<string, unknown>> {
  const res = await fetch("/api/upload.php", {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "X-CSRF-Token": csrfToken,
    },
    body: formData,
  });

  const text = await res.text();
  let data: Record<string, unknown> = {};
  try {
    data = text ? (JSON.parse(text) as Record<string, unknown>) : {};
  } catch {
    throw new Error(fallbackError);
  }

  if (!res.ok || data.ok !== true) {
    const errMsg =
      typeof data.error === "string" && data.error ? data.error : fallbackError;
    throw new Error(errMsg);
  }

  return data;
}

function toUploadResult(
  data: Record<string, unknown>,
  fallbackError: string
): UploadImageResult {
  if (typeof data.url !== "string" || !data.url) {
    throw new Error(fallbackError);
  }
  return {
    id: typeof data.id === "number" ? data.id : 0,
    url: data.url,
    thumbnailUrl:
      typeof data.thumbnailUrl === "string" && data.thumbnailUrl
        ? data.thumbnailUrl
        : data.url,
    altText: typeof data.altText === "string" ? data.altText : "",
    caption: typeof data.caption === "string" ? data.caption : "",
  };
}

/**
 * Validates an image file and uploads it to /api/upload.php, automatically
 * splitting larger files into 768 KB chunks so uploads succeed without size limits.
 */
export async function uploadImageFile(
  file: File,
  options: UploadImageOptions,
  fallbackError = "Image upload failed."
): Promise<UploadImageResult> {
  if (file.type && !ALLOWED_IMAGE_MIMES.has(file.type)) {
    throw new Error("Only PNG, JPG, and WebP images are permitted.");
  }
  if (file.size <= 0) {
    throw new Error("Selected image file is empty.");
  }

  const { csrfToken, altText, caption, blogId, onProgress } = options;

  if (file.size <= CHUNK_SIZE_BYTES) {
    const fd = new FormData();
    fd.append("file", file);
    if (altText) fd.append("altText", altText);
    if (caption) fd.append("caption", caption);
    if (blogId) fd.append("blogId", String(blogId));

    const data = await postUploadFormData(csrfToken, fd, fallbackError);
    onProgress?.(100);
    return toUploadResult(data, fallbackError);
  }

  const totalChunks = Math.ceil(file.size / CHUNK_SIZE_BYTES);
  const initFd = new FormData();
  initFd.append("mode", "init");
  initFd.append("totalChunks", String(totalChunks));
  initFd.append("fileName", file.name);
  if (altText) initFd.append("altText", altText);
  if (caption) initFd.append("caption", caption);
  if (blogId) initFd.append("blogId", String(blogId));

  const initData = await postUploadFormData(csrfToken, initFd, fallbackError);
  const uploadId = initData.uploadId;
  if (typeof uploadId !== "string" || !/^[a-f0-9]{32}$/.test(uploadId)) {
    throw new Error(fallbackError);
  }

  let finalData: Record<string, unknown> | null = null;
  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex++) {
    const start = chunkIndex * CHUNK_SIZE_BYTES;
    const end = Math.min(start + CHUNK_SIZE_BYTES, file.size);
    const chunkBlob = file.slice(start, end);

    const chunkFd = new FormData();
    chunkFd.append("mode", "chunk");
    chunkFd.append("uploadId", uploadId);
    chunkFd.append("chunkIndex", String(chunkIndex));
    chunkFd.append("chunk", chunkBlob, "chunk.bin");

    finalData = await postUploadFormData(csrfToken, chunkFd, fallbackError);
    onProgress?.(Math.round(((chunkIndex + 1) / totalChunks) * 100));
  }

  if (!finalData) {
    throw new Error(fallbackError);
  }
  return toUploadResult(finalData, fallbackError);
}
