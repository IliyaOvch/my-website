"use client";

import Image from "next/image";
import { useId, useState } from "react";
import { Icon } from "@/components/ui/Icon";
import { createClient } from "@/lib/supabase/browser";

const MAX_BYTES = 5 * 1024 * 1024;
const TYPES = ["image/png", "image/jpeg", "image/webp", "image/avif"];

async function upload(file: File): Promise<string> {
  if (!TYPES.includes(file.type)) throw new Error("Use a PNG, JPG, WebP or AVIF image.");
  if (file.size > MAX_BYTES) throw new Error("Images must be under 5 MB.");
  const ext = file.name.split(".").pop()?.toLowerCase() || "png";
  const path = `projects/${crypto.randomUUID()}.${ext}`;
  const supabase = createClient();
  const { error } = await supabase.storage.from("project-images").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  return supabase.storage.from("project-images").getPublicUrl(path).data.publicUrl;
}

/** Uploads straight to Supabase Storage (RLS: admins only) and keeps URLs in hidden inputs. */
export function ImageUpload({
  name,
  label,
  multiple = false,
  initial = [],
}: {
  name: string;
  label: string;
  multiple?: boolean;
  initial?: string[];
}) {
  const id = useId();
  const [urls, setUrls] = useState<string[]>(initial);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    setError("");
    try {
      const uploaded: string[] = [];
      for (const f of Array.from(files)) uploaded.push(await upload(f));
      setUrls((prev) => (multiple ? [...prev, ...uploaded] : uploaded.slice(0, 1)));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed.");
    } finally {
      setBusy(false);
    }
  }

  const move = (i: number, d: -1 | 1) =>
    setUrls((prev) => {
      const copy = [...prev];
      const j = i + d;
      if (j < 0 || j >= copy.length) return prev;
      [copy[i], copy[j]] = [copy[j], copy[i]];
      return copy;
    });

  return (
    <div>
      <p className="text-sm font-medium" id={`${id}-label`}>
        {label}
      </p>
      {urls.map((u) => (
        <input key={u} type="hidden" name={name} value={u} />
      ))}
      {!multiple && urls.length === 0 ? <input type="hidden" name={name} value="" /> : null}

      {urls.length ? (
        <ul className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3" aria-labelledby={`${id}-label`}>
          {urls.map((u, i) => (
            <li key={u} className="overflow-hidden rounded-btn border border-line bg-tile">
              <Image src={u} alt={`${label} ${i + 1}`} width={320} height={200} className="aspect-[16/10] w-full object-cover" />
              <div className="flex items-center justify-between gap-1 p-1.5">
                {multiple ? (
                  <span className="flex gap-1">
                    <button type="button" className="btn btn-ghost btn-sm px-2" onClick={() => move(i, -1)} disabled={i === 0} aria-label={`Move image ${i + 1} earlier`}>
                      ←
                    </button>
                    <button type="button" className="btn btn-ghost btn-sm px-2" onClick={() => move(i, 1)} disabled={i === urls.length - 1} aria-label={`Move image ${i + 1} later`}>
                      →
                    </button>
                  </span>
                ) : (
                  <span />
                )}
                <button
                  type="button"
                  className="btn btn-ghost btn-sm px-2 text-danger"
                  onClick={() => setUrls((prev) => prev.filter((x) => x !== u))}
                  aria-label={`Remove image ${i + 1}`}
                >
                  <Icon name="trash" size={14} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <label htmlFor={id} className="btn btn-ghost btn-sm mt-3 cursor-pointer focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-fg">
        <Icon name="image" size={16} /> {busy ? "Uploading…" : multiple ? "Add images" : urls.length ? "Replace image" : "Upload image"}
        <input
          id={id}
          type="file"
          accept={TYPES.join(",")}
          multiple={multiple}
          className="sr-only"
          disabled={busy}
          onChange={(e) => {
            void onFiles(e.target.files);
            e.target.value = "";
          }}
        />
      </label>
      <p className="mt-1.5 text-xs text-muted">PNG, JPG, WebP or AVIF, up to 5 MB. 16:10 works best (e.g. 1600×1000).</p>
      {error ? (
        <p role="alert" className="mt-1.5 text-sm text-danger">
          {error}
        </p>
      ) : null}
    </div>
  );
}
