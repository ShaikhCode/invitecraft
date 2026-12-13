import { schema, type Invite } from "@/domain/invitation";

let database: Promise<IDBDatabase> | undefined;
function connect() {
  if (!database) {
    database = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open("invitecraft", 1);
      req.onupgradeneeded = () => req.result.createObjectStore("projects");
      req.onsuccess = () => {
        req.result.onversionchange = () => {
          req.result.close();
          database = undefined;
        };
        resolve(req.result);
      };
      req.onerror = () => reject(req.error);
      req.onblocked = () =>
        reject(Error("Close other InviteCraft tabs and try again."));
    });
    database.catch(() => {
      database = undefined;
    });
  }
  return database;
}

export async function loadDraft(): Promise<Invite | null> {
  const db = await connect();
  const value: unknown = await new Promise((resolve, reject) => {
    const req = db.transaction("projects").objectStore("projects").get("draft");
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return value == null ? null : schema.parse(value);
}

export async function saveDraft(project: Invite) {
  const db = await connect();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction("projects", "readwrite");
    tx.oncomplete = () => resolve();
    tx.onabort = () => reject(tx.error);
    tx.objectStore("projects").put(project, "draft");
  });
}
