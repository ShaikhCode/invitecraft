import type { Invite } from "@/domain/invitation";
export type Media = "photo" | "music" | "project";
export type StepProps = {
  invite: Invite;
  patch: (data: Partial<Invite>, field?: string) => void;
};
export type UploadProps = {
  busy: boolean;
  upload: (file: File, kind: Media) => Promise<void>;
};
