import type { Media, StepProps, UploadProps } from "@/features/editor/types";
import { FileUp, ImagePlus, Music2, Trash2 } from "lucide-react";
export function Upload({
  kind,
  invite: i,
  patch,
  busy,
  upload,
}: StepProps & UploadProps & { kind: Media }) {
  const Icon =
    kind === "photo" ? ImagePlus : kind === "music" ? Music2 : FileUp;
  const label =
    kind === "project" ? "Import JSON" : (i[kind] ? "Replace " : "Add ") + kind;
  return (
    <div className="ic-upload">
      <label>
        <Icon size={17} />
        {label}
        <input
          type="file"
          aria-label={label}
          disabled={busy}
          accept={
            kind === "project"
              ? ".json"
              : kind === "photo"
                ? "image/jpeg,image/png,image/webp"
                : "audio/mpeg,audio/wav,audio/ogg"
          }
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = "";
            if (file) void upload(file, kind);
          }}
        />
      </label>
      {kind !== "project" && i[kind] && (
        <button
          onClick={() => patch({ [kind]: "" })}
          aria-label={"Remove " + kind}
        >
          <Trash2 size={17} />
        </button>
      )}
    </div>
  );
}
