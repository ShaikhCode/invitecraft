import type { Invite } from "@/domain/invitation";
export function contactOptions(i: Pick<Invite, "phone" | "email">) {
  const phone = i.phone.replace(/\D/g, "");
  const canText = /^\d{7,15}$/.test(phone);
  const canEmail = /^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(i.email);
  const invalid =
    (i.phone && !/^\+?[\d ()-]+$/.test(i.phone)) ||
    (i.phone && !canText) ||
    (i.email && !canEmail);
  return { phone, canText, canEmail, invalid: Boolean(invalid) };
}
