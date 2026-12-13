import type { StepProps, UploadProps } from "@/features/editor/types";
import { defaultInkFor } from "@/rendering/card";
import { themes } from "@/domain/templates";
import { openings, schema } from "@/domain/invitation";
import { Choice } from "@/features/editor/components/Fields";
import { Upload } from "@/features/editor/components/Upload";
export function StyleStep({
  invite: i,
  patch,
  busy,
  upload,
}: StepProps & UploadProps) {
  return (
    <>
      <Choice
        label="Design"
        value={themes[i.theme]}
        options={themes}
        change={(v) => patch({ theme: themes.indexOf(v), color: "" })}
      />
      <div className="ic-row">
        <Choice
          label="Title font"
          value={i.font}
          options={schema.shape.font.options}
          change={(font) => patch({ font })}
        />
        <Choice
          label="Spacing"
          value={i.layout}
          options={schema.shape.layout.options}
          change={(layout) => patch({ layout })}
        />
      </div>
      <div className="ic-row">
        <label>
          Ink color
          <input
            type="color"
            value={i.color || defaultInkFor(i.theme)}
            onChange={(e) => patch({ color: e.target.value }, "color")}
          />
        </label>
        <button
          className="ic-outline"
          disabled={!i.color}
          onClick={() => patch({ color: "" })}
        >
          Reset ink
        </button>
      </div>
      <label className="ic-checkbox">
        <input
          type="checkbox"
          checked={i.decorations}
          onChange={(e) => patch({ decorations: e.target.checked })}
        />
        Show decorations
      </label>
      <Choice
        label="Opening animation"
        value={i.opening}
        options={openings}
        change={(opening) => patch({ opening })}
      />
      <small>Use Preview to try the opening experience.</small>
      <div className="ic-row">
        <Upload
          kind="photo"
          invite={i}
          patch={patch}
          busy={busy}
          upload={upload}
        />
        <Upload
          kind="music"
          invite={i}
          patch={patch}
          busy={busy}
          upload={upload}
        />
      </div>
      <small>
        Photos up to 7 MB · MP3, WAV or Ogg up to 5.9 MB. Use offline HTML to
        share invitations with large files.
      </small>
      {i.music && <audio controls src={i.music} preload="none" />}
    </>
  );
}
