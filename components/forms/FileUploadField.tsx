"use client";

// Uploads straight from the browser to the PRIVATE Blob store via /api/upload (decisions
// file), so photos and plans never pass through /api/lead's 4.5 MB request limit. The form
// keeps only the uploaded pathnames; /api/lead checks they exist and emails signed links.

import { useRef, useState } from "react";
import { Loader2, Paperclip, X } from "lucide-react";
import { compressPhoto } from "@/lib/image-compress";

export interface UploadSpec {
  /** "photo" → compressed to JPEG first; "plan" → uploaded as-is. Matches /api/upload's rules. */
  kind: "photo" | "plan";
  maxFiles: number;
  /** Total across all files, in bytes. */
  maxTotalBytes: number;
  /** For the file picker, e.g. "image/*" or ".pdf,.dwg,.jpg,.jpeg,.png". */
  accept: string;
  /** Lower-case extensions allowed (plans). */
  extensions?: string[];
  hint: string;
}

interface Uploaded {
  pathname: string;
  name: string;
  size: number;
}

const MB = 1024 * 1024;
const safeName = (name: string) => name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "").slice(-80) || "file";

function dataUrlToBlob(dataUrl: string): Blob {
  const bin = atob(dataUrl.split(",")[1]);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return new Blob([bytes], { type: "image/jpeg" });
}

export default function FileUploadField({
  id,
  spec,
  value,
  onChange,
  onBusyChange,
}: {
  id: string;
  spec: UploadSpec;
  value: string[];
  onChange: (pathnames: string[]) => void;
  onBusyChange: (busy: boolean) => void;
}) {
  const [files, setFiles] = useState<Uploaded[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  // After a refresh only the pathnames survive (sessionStorage); show them by name.
  const shown: Uploaded[] = value.map((p) => files.find((f) => f.pathname === p) ?? { pathname: p, name: p.split("/").pop() ?? p, size: 0 });

  async function add(list: FileList | null) {
    if (!list?.length) return;
    setError("");
    const picked = Array.from(list).slice(0, Math.max(0, spec.maxFiles - value.length));
    if (picked.length < list.length) setError(`Up to ${spec.maxFiles} files.`);
    let total = shown.reduce((s, f) => s + f.size, 0);
    setBusy(true);
    onBusyChange(true);
    const added: Uploaded[] = [];
    try {
      // Loaded only when someone actually attaches a file, to keep the forms light.
      const { upload } = await import("@vercel/blob/client");
      for (const file of picked) {
        let body: Blob = file;
        let name = safeName(file.name);
        if (spec.kind === "photo") {
          try {
            body = dataUrlToBlob(await compressPhoto(file));
            name = name.replace(/\.[a-z0-9]+$/, "") + ".jpg";
          } catch {
            setError(`${file.name} isn't a photo we can read.`);
            continue;
          }
        } else if (spec.extensions && !spec.extensions.some((ext) => name.endsWith(ext))) {
          setError(`${file.name}: please use ${spec.extensions.join(", ")}.`);
          continue;
        }
        if (total + body.size > spec.maxTotalBytes) {
          setError(`Files can total up to ${Math.round(spec.maxTotalBytes / MB)} MB.`);
          break;
        }
        try {
          const blob = await upload(`lead-uploads/${spec.kind}/${name}`, body, {
            access: "private",
            handleUploadUrl: "/api/upload",
            clientPayload: spec.kind,
            contentType: body.type || "application/octet-stream",
            multipart: body.size > 8 * MB,
          });
          total += body.size;
          added.push({ pathname: blob.pathname, name: file.name, size: body.size });
        } catch {
          setError(`${file.name} couldn't be uploaded. You can skip it and send it to us later.`);
        }
      }
    } finally {
      if (added.length) {
        setFiles((f) => [...f, ...added]);
        onChange([...value, ...added.map((a) => a.pathname)]);
      }
      setBusy(false);
      onBusyChange(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div>
      <p className="efs-visit-hint">{spec.hint}</p>
      {shown.length > 0 && (
        <ul className="efs-upload-list">
          {shown.map((f) => (
            <li key={f.pathname}>
              <Paperclip size={14} aria-hidden />
              <span>{f.name}</span>
              <button
                type="button"
                aria-label={`Remove ${f.name}`}
                onClick={() => onChange(value.filter((p) => p !== f.pathname))}
                disabled={busy}
              >
                <X size={14} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      )}
      {value.length < spec.maxFiles && (
        <label htmlFor={id} className="efs-btn efs-btn--secondary efs-btn--sm" style={{ background: "var(--white)", cursor: busy ? "wait" : "pointer" }}>
          {busy ? (
            <>
              <Loader2 size={14} className="animate-spin" aria-hidden /> Uploading…
            </>
          ) : (
            <>
              <Paperclip size={14} aria-hidden /> {shown.length ? "Add more" : spec.kind === "photo" ? "Add photos" : "Add files"}
            </>
          )}
        </label>
      )}
      <input
        ref={inputRef}
        id={id}
        type="file"
        multiple
        accept={spec.accept}
        disabled={busy}
        className="sr-only"
        onChange={(e) => void add(e.target.files)}
      />
      {error && (
        <p className="efs-field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
