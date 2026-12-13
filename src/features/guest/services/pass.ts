import type { Invite } from "@/domain/invitation";
function passText(i: Invite) {
  const first = i.events[0];
  return [i.guest, i.title, first.name, first.date, first.time, first.venue]
    .filter(Boolean)
    .join("\n");
}

export async function makePass(i: Invite) {
  if (!i.guest.trim()) return "";
  const QR = await import("qrcode");
  return QR.default.toDataURL(passText(i), {
    width: 700,
    errorCorrectionLevel: "L",
  });
}
