import { useEffect, useRef, useState } from "react";
import { useLanguage } from "../i18n/language";
import {
  acceptedPhotoTypes,
  addDraftPhoto,
  deleteDraftPhoto,
  maxPhotoBytes,
  readDraftPhotos,
  type DraftPhoto,
  type DraftPhotoRole,
} from "../lib/draftPhotos";

const photoLabels: Record<DraftPhotoRole, string> = {
  gallery: "General project photo",
  before: "Before",
  after: "After",
};

export default function DraftPhotos({ draftId }: { draftId: string }) {
  const { t } = useLanguage();
  const fileInput = useRef<HTMLInputElement>(null);
  const uploadName = useRef<string | null>(null);
  const [photos, setPhotos] = useState<DraftPhoto[]>([]);
  const [role, setRole] = useState<DraftPhotoRole>("gallery");
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [ready, setReady] = useState(false);
  const [message, setMessage] = useState("");
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    let active = true;
    readDraftPhotos(draftId).then((items) => {
      if (!active) return;
      setPhotos(items);
      setReady(true);
    }).catch(() => {
      if (active) setLoadError(true);
    });
    return () => { active = false; };
  }, [draftId]);

  async function refreshPhotos() {
    try {
      setPhotos(await readDraftPhotos(draftId));
      setReady(true);
      setLoadError(false);
    } catch {
      setReady(false);
      setLoadError(true);
    }
  }

  async function upload() {
    if (!file || busy || !ready) return;
    if (!acceptedPhotoTypes.includes(file.type) || file.size > maxPhotoBytes || !file.size) {
      setMessage("Choose a JPG, PNG, or WebP image up to 8 MB.");
      return;
    }
    if (role !== "gallery" && photos.some((photo) => photo.role === role)) {
      setMessage("Remove the existing comparison photo before adding a replacement.");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      uploadName.current ??= role === "gallery" ? `gallery-${crypto.randomUUID()}` : role;
      await addDraftPhoto(draftId, uploadName.current, file);
      uploadName.current = null;
      setFile(null);
      if (fileInput.current) fileInput.current.value = "";
      setMessage("Photo uploaded to this draft.");
      await refreshPhotos();
    } catch {
      setMessage("Could not confirm the upload. Refresh the photos before retrying.");
    } finally {
      setBusy(false);
    }
  }

  async function removePhoto(photo: DraftPhoto) {
    if (busy || !ready || !window.confirm(t("Remove this photo from the draft?"))) return;
    setBusy(true);
    setMessage("");
    try {
      await deleteDraftPhoto(draftId, photo.name);
      setPhotos((items) => items.filter((item) => item.name !== photo.name));
      setMessage("Photo removed.");
    } catch {
      setMessage("Could not confirm removal. Refresh the photos to check.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="dashboard-photos" aria-labelledby="draft-photos-title">
      <h3 id="draft-photos-title">{t("Draft Photos")}</h3>
      <p>{t("Photos stay private. Use one Before photo, one After photo, and additional general photos.")}</p>
      {!ready && !loadError && <p role="status">{t("Loading photos…")}</p>}
      {loadError && <p role="status">{t("Could not load photos. Try refreshing the photo list.")}</p>}

      {ready && (
        <>
          <label>
            {t("Photo Type")}
            <select
              value={role}
              disabled={busy}
              onChange={(event) => {
                uploadName.current = null;
                const option = event.currentTarget.value;
                setRole(option === "before" || option === "after" ? option : "gallery");
              }}
            >
              {Object.entries(photoLabels).map(([value, label]) => (
                <option key={value} value={value}>{t(label)}</option>
              ))}
            </select>
          </label>
          <label>
            {t("Choose a photo")}
            <input ref={fileInput} type="file" accept={acceptedPhotoTypes.join(",")}
              disabled={busy} onChange={(event) => {
                uploadName.current = null;
                setFile(event.currentTarget.files?.[0] ?? null);
                setMessage("");
              }} />
          </label>
          <p>{t("JPG, PNG, or WebP up to 8 MB.")}</p>
          <button type="button" className="btn" disabled={!file || busy} onClick={upload}>
            {t(busy ? "Working…" : "Upload Photo")}
          </button>
        </>
      )}

      <button
        type="button"
        className="btn"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await refreshPhotos();
          setBusy(false);
        }}
      >
        {t("Refresh Photos")}
      </button>
      <p role="status">{message && t(message)}</p>

      {photos.length > 0 ? (
        <ul className="dashboard-photo-list">
          {photos.map((photo) => (
            <li key={photo.name}>
              {photo.url && (
                <img src={photo.url} alt={t(photoLabels[photo.role])} loading="lazy" />
              )}
              <p>{t(photoLabels[photo.role])}</p>
              <button type="button" className="btn" disabled={busy || !ready}
                onClick={() => removePhoto(photo)}>
                {t("Remove Photo")}
              </button>
            </li>
          ))}
        </ul>
      ) : ready && <p>{t("No photos uploaded yet.")}</p>}
    </section>
  );
}
