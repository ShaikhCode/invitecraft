import { schema } from "@/domain/invitation";
export async function preparePhoto(file: File) {
  if (!/^image\/(png|jpeg|webp)$/.test(file.type) || file.size > 7_000_000)
    throw Error("Choose a PNG, JPEG or WebP up to 7 MB.");
  const source = await createImageBitmap(file);
  try {
    if (source.width * source.height > 32_000_000)
      throw Error("Choose a smaller photo, up to 32 megapixels.");
    const canvas = document.createElement("canvas");
    const factor = Math.min(1, 1200 / Math.max(source.width, source.height));
    canvas.width = Math.max(1, Math.round(source.width * factor));
    canvas.height = Math.max(1, Math.round(source.height * factor));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw Error("This device could not process the photo.");
    ctx.fillStyle = "white";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL("image/jpeg", 0.85);
  } finally {
    source.close();
  }
}

export async function prepareMusic(file: File) {
  if (!/^audio\/(mpeg|wav|ogg)$/.test(file.type) || file.size > 5_900_000)
    throw Error("Choose an MP3, WAV or Ogg clip under 5.9 MB.");
  const url = URL.createObjectURL(file);
  try {
    await new Promise<void>((resolve, reject) => {
      const audio = new Audio();
      const timer = setTimeout(
        () => reject(Error("Could not load this recording.")),
        8000,
      );
      audio.onloadedmetadata = () => {
        clearTimeout(timer);
        resolve();
      };
      audio.onerror = () => {
        clearTimeout(timer);
        reject(Error("This browser cannot play the file."));
      };
      audio.preload = "metadata";
      audio.src = url;
    });
  } finally {
    URL.revokeObjectURL(url);
  }
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(reader.error);
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(file);
  });
}

export async function readProject(file: File) {
  if (file.size > 12_200_000) throw Error("Project exceeds 12.2 MB.");
  try {
    const project = schema.parse(JSON.parse(await file.text()));
    async function mediaFile(src: string) {
      const blob = await (await fetch(src)).blob();
      return new File([blob], "embedded", { type: blob.type });
    }
    if (project.photo) {
      const bitmap = await createImageBitmap(await mediaFile(project.photo));
      const pixels = bitmap.width * bitmap.height;
      bitmap.close();
      if (pixels > 32_000_000) throw Error("Image too large");
    }
    if (project.music) await prepareMusic(await mediaFile(project.music));
    return project;
  } catch {
    throw Error("Select a valid InviteCraft JSON project.");
  }
}
