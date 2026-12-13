import { templates } from "@/domain/templates";
import { z } from "zod";
export const openings = [
  "Doors",
  "Envelope",
  "Arch",
  "Ticket",
  "Confetti",
  "Curtains",
] as const;
export const languages = ["English", "Hindi", "Marathi", "Urdu"] as const;
const safeText = (max: number) =>
  z
    .string()
    .max(max)
    .refine((v) => !/[\uD800-\uDFFF]/u.test(v));
const line = safeText(120);
export const schema = z.object({
  theme: z
    .number()
    .int()
    .min(0)
    .max(templates.length - 1),
  occasion: line,
  title: line,
  subtitle: line,
  message: safeText(1500),
  events: z
    .array(
      z.object({
        name: line,
        date: z.iso.date().or(z.literal("")),
        time: z.iso.time({ precision: -1 }).or(z.literal("")),
        venue: safeText(250),
        dress: line,
      }),
    )
    .min(1)
    .max(10),
  phone: line,
  email: line,
  guest: line,
  language: z.enum(languages),
  opening: z.enum(openings),
  color: z.string().regex(/^$|^#[0-9a-fA-F]{6}$/),
  font: z.enum(["Default", "Serif", "Sans", "Script"]),
  layout: z.enum(["Default", "Compact", "Spacious"]),
  decorations: z.boolean(),
  photo: z
    .string()
    .max(4000000)
    .regex(/^$|^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/),
  music: z
    .string()
    .max(8000000)
    .regex(/^$|^data:audio\/(mpeg|wav|ogg);base64,[A-Za-z0-9+/=]+$/),
});
export type Invite = z.infer<typeof schema>;
