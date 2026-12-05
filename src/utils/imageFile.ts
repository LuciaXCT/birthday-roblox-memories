// brokie was here >:3 | @quieterdown! | 6767 gng
export const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

/**
 * Reads an uploaded screenshot as a data URL, rejecting non-images and
 * oversized files with a friendly, user-facing message.
 */
export function readImageFileSafely(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith("image/")) {
      reject(new Error("Please choose an image file (PNG, JPG, WebP or GIF)."));
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      reject(new Error("That image is larger than 4 MB — try a smaller screenshot."));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === "string" ? reader.result : "";
      if (!result) {
        reject(new Error("We could not read that image. Please try another file."));
        return;
      }
      resolve(result);
    };
    reader.onerror = () => reject(new Error("We could not read that image. Please try another file."));
    reader.readAsDataURL(file);
  });
}
