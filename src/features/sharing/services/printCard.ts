import type { Invite } from "@/domain/invitation";
import { download } from "@/features/sharing/services/download";
import { cardImage } from "@/rendering/card";
export async function printCard(i: Invite, pdf: boolean) {
  const img = new Image();
  img.src = cardImage(i);
  await img.decode();
  const canvas = document.createElement("canvas");
  canvas.width = 1500;
  canvas.height = 2100;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw Error("Cannot create a canvas on this device.");
  ctx.drawImage(img, 0, 0, 1500, 2100);
  if (pdf) {
    const { jsPDF } = await import("jspdf");
    const file = new jsPDF({ unit: "in", format: [5, 7] });
    file.addImage(canvas.toDataURL("image/jpeg", 0.98), "JPEG", 0, 0, 5, 7);
    download(file.output("blob"), "pdf");
  } else {
    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve),
    );
    if (!blob) throw Error("PNG encoding failed.");
    download(blob, "png");
  }
}
