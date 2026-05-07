export async function compressImage(blob: Blob, quality: number = 0.7, maxWidth: number = 1920): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let width = img.width;
      let height = img.height;

      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width);
        width = maxWidth;
      }

      canvas.width = width;
      canvas.height = height;

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        reject(new Error('Failed to get canvas context'));
        return;
      }

      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob((result) => {
        if (result) resolve(result);
        else reject(new Error('Failed to compress image'));
      }, 'image/jpeg', quality);
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(blob);
  });
}

export function estimateBlobSize(blob: Blob | string): number {
  if (typeof blob === 'string') return blob.length * 2; // Rough estimate for string bytes
  return blob.size;
}
