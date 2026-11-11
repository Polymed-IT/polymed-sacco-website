/**
 * Image Optimization Utility for Polymed SACCO IT Admin
 * 
 * Handles:
 * - Client-side image reading from File or Blob
 * - Automatic oversized detection
 * - High quality canvas-based resizing maintaining aspect ratio (never stretches or distorts)
 * - Compression to JPEG / WebP
 * - Formats file size and dimensions
 */

export interface OptimizedImageResult {
  dataUrl: string;
  name: string;
  dimensions: string;
  fileSize: string;
  width: number;
  height: number;
  originalSize: number;
  optimizedSize: number;
  wasResized: boolean;
}

export interface OptimizationOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number; // 0.1 to 1.0
  format?: 'image/jpeg' | 'image/webp' | 'image/png';
}

/**
 * Format bytes to readable string (e.g. 512 KB, 1.2 MB)
 */
export function formatBytes(bytes: number, decimals: number = 1): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

/**
 * Optimize an image file directly from the user's computer
 */
export async function optimizeImageFile(
  file: File,
  options: OptimizationOptions = {}
): Promise<OptimizedImageResult> {
  const {
    maxWidth = 1920,
    maxHeight = 1080,
    quality = 0.88,
    format = 'image/jpeg',
  } = options;

  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      const src = e.target?.result as string;
      if (!src) {
        reject(new Error('Failed to read image file'));
        return;
      }

      const img = new Image();
      img.onload = () => {
        let { width, height } = img;
        const originalWidth = width;
        const originalHeight = height;

        // Calculate aspect ratio preserving dimensions
        let wasResized = false;
        if (width > maxWidth || height > maxHeight) {
          wasResized = true;
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }

        // Create canvas for rendering and compression
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');

        if (!ctx) {
          // Fallback to original src if canvas 2D is unavailable
          resolve({
            dataUrl: src,
            name: file.name,
            dimensions: `${originalWidth} × ${originalHeight}`,
            fileSize: formatBytes(file.size),
            width: originalWidth,
            height: originalHeight,
            originalSize: file.size,
            optimizedSize: file.size,
            wasResized: false,
          });
          return;
        }

        // High quality image smoothing
        ctx.imageSmoothingEnabled = true;
        ctx.imageSmoothingQuality = 'high';

        // Draw image keeping exact aspect ratio
        ctx.drawImage(img, 0, 0, width, height);

        // Convert canvas to optimized data URL
        const outputFormat = file.type === 'image/png' && !wasResized ? 'image/png' : format;
        const dataUrl = canvas.toDataURL(outputFormat, quality);

        // Calculate approximate size from base64
        const stringLength = dataUrl.length - 'data:image/jpeg;base64,'.length;
        const sizeInBytes = Math.round(stringLength * (3 / 4));

        resolve({
          dataUrl,
          name: file.name,
          dimensions: `${width} × ${height}`,
          fileSize: formatBytes(sizeInBytes),
          width,
          height,
          originalSize: file.size,
          optimizedSize: sizeInBytes,
          wasResized,
        });
      };

      img.onerror = () => {
        reject(new Error('Invalid or corrupted image format'));
      };

      img.src = src;
    };

    reader.onerror = () => {
      reject(new Error('File reading error'));
    };

    reader.readAsDataURL(file);
  });
}
