// Convierte una foto elegida por el usuario en una imagen más liviana (redimensionada y
// comprimida) codificada como "data URL", para poder guardarla en localStorage mientras
// no hay un almacenamiento real (Supabase Storage, ver hoja de ruta en CLAUDE.md).
// Mismo truco que ya usa el configurador 3D al "Guardar diseño" (canvas.toDataURL()).
export function fileToResizedDataUrl(file: File, maxDim = 900, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext("2d");
      if (!ctx) return reject(new Error("No se pudo procesar la imagen"));
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", quality));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("No se pudo leer la imagen"));
    };
    img.src = url;
  });
}

// Tamaño aproximado en KB de una data URL (para avisar si pesa mucho para localStorage).
export function dataUrlSizeKB(dataUrl: string) {
  return Math.round((dataUrl.length * 0.75) / 1024);
}
