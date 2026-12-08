export const MAX_FILE_BYTES = 15 * 1024 * 1024;

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!file.type.startsWith('image/')) {
      reject(new Error('That file is not an image. Please choose a JPG, PNG or WEBP photo.'));
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      reject(new Error('That photo is larger than 15 MB. Please choose a smaller file.'));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') resolve(reader.result);
      else reject(new Error('We could not read that photo. Please try another one.'));
    };
    reader.onerror = () => reject(new Error('We could not read that photo. Please try another one.'));
    reader.readAsDataURL(file);
  });
}
