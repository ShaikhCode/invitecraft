import { deflateSync, inflateSync, strToU8, strFromU8 } from "fflate";
import { schema, type Invite } from "@/domain/invitation";
export function encode(i: Invite) {
  if (i.music || i.photo)
    throw Error("Use offline HTML for invitations with media.");
  const packed = deflateSync(strToU8(JSON.stringify(schema.parse(i))));
  if (packed.length > 4000)
    throw Error("Use offline HTML for longer invitations.");
  return btoa(String.fromCharCode(...packed))
    .replaceAll("+", "-")
    .replaceAll("/", "_")
    .replace(/=+$/, "");
}
export function link(i: Invite) {
  return location.origin + location.pathname + "#i=" + encode(i);
}
export function decode(s: string) {
  if (!s.length || s.length > 5400) throw Error("Invalid length");
  const bytes = Uint8Array.from(
    atob(s.replaceAll("-", "+").replaceAll("_", "/")),
    (c) => c.charCodeAt(0),
  );
  const value = schema.parse(
    JSON.parse(strFromU8(inflateSync(bytes, { out: new Uint8Array(65536) }))),
  );
  if (value.photo || value.music) throw Error("Media not allowed");
  return value;
}
