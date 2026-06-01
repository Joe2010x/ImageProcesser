/**
 * Convert file to Base64 encoding
 */
export function fileToBase64(file: File): Promise<{ data: string; format: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    
    reader.onload = () => {
      const result = reader.result as string;
      // Extract base64 data and format
      const matches = result.match(/^data:image\/(\w+);base64,(.+)$/);
      
      if (matches) {
        resolve({
          data: matches[2],
          format: matches[1],
        });
      } else {
        // If not an image format, try other formats
        const genericMatches = result.match(/^data:(\w+\/\w+);base64,(.+)$/);
        if (genericMatches) {
          const format = genericMatches[1].split('/')[1] || 'jpeg';
          resolve({
            data: genericMatches[2],
            format,
          });
        } else {
          reject(new Error('Unrecognized file format'));
        }
      }
    };
    
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

/**
 * Validate file type and size
 */
export function validateFile(file: File): { valid: boolean; error?: string } {
  // Check file type
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      error: 'Unsupported file format. Please upload JPG, PNG, or WebP images.',
    };
  }

  // Check file size (limit 10MB)
  const maxSize = 10 * 1024 * 1024;
  if (file.size > maxSize) {
    return {
      valid: false,
      error: 'File too large. Please upload images smaller than 10MB.',
    };
  }

  return { valid: true };
}

/**
 * Format JSON object for display
 */
export function formatJson(obj: unknown): string {
  return JSON.stringify(obj, null, 2);
}

/**
 * Copy to clipboard
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch (err) {
    console.error('Copy failed:', err);
    return false;
  }
}

/**
 * Download JSON file
 */
export function downloadJson(data: unknown, filename: string): void {
  const json = formatJson(data);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${filename}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Delay function
 */
export function delay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Truncate text
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}

/**
 * Get file extension
 */
export function getFileExtension(filename: string): string {
  return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase();
}