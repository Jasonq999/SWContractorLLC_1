import { useEffect, useState } from "react";
import BeforeAfter from "./BeforeAfter";
import { useLanguage } from "../i18n/language";
import { readDraftPhotos, type DraftPhoto } from "../lib/draftPhotos";
import type { ProjectDraft } from "../lib/projectDrafts";
import {
  isProjectPublished,
  publishProject,
  unpublishProject,
} from "../lib/publishedProjects";

export default function DraftPublication({
  draft,
  disabled,
}: {
  draft: ProjectDraft;
  disabled: boolean;
}) {
  const { t } = useLanguage();
  const [published, setPublished] = useState<boolean | null>(null);
  const [preview, setPreview] = useState<DraftPhoto[] | null>(null);
  const [approved, setApproved] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let active = true;
    void isProjectPublished(draft.id).then((value) => {
      if (active) setPublished(value);
    }).catch(() => {
      if (active) setMessage("Could not check the publishing status.");
    });
    return () => { active = false; };
  }, [draft.id]);

  async function openPreview() {
    setBusy(true);
    setApproved(false);
    setPreview(null);
    setMessage("");
    try {
      const [photos, live] = await Promise.all([
        readDraftPhotos(draft.id),
        isProjectPublished(draft.id),
      ]);
      setPreview(photos);
      setPublished(live);
    } catch {
      setMessage("Could not load the preview. Try again.");
    } finally {
      setBusy(false);
    }
  }

  async function publish() {
    if (disabled || busy || !approved || !preview || !draft.coordinates) return;
    setBusy(true);
    setMessage("");
    try {
      await publishProject(draft, preview);
      setPublished(true);
      setPreview(null);
      setApproved(false);
      setMessage("Project published to the Gallery.");
    } catch {
      setPreview(null);
      setApproved(false);
      setMessage("Could not confirm publication. Open a fresh preview to check the status.");
    } finally {
      setBusy(false);
    }
  }

  async function unpublish() {
    if (disabled || busy || !window.confirm(t("Remove this project from the public Gallery?"))) return;
    setBusy(true);
    setMessage("");
    try {
      await unpublishProject(draft.id);
      setPublished(false);
      setPreview(null);
      setApproved(false);
      setMessage("Project removed from the Gallery. Your draft is still saved.");
    } catch {
      setMessage("Could not confirm removal. Open a fresh preview to check the status.");
    } finally {
      setBusy(false);
    }
  }

  const before = preview?.find((photo) => photo.role === "before")?.url;
  const after = preview?.find((photo) => photo.role === "after")?.url;

  return (
    <section className="dashboard-photos" aria-labelledby="draft-publish-title">
      <h3 id="draft-publish-title">{t("Gallery Publication")}</h3>
      {published !== null && (
        <p>{t(published ? "This project is in the public Gallery." : "This project is private.")}</p>
      )}
      <p>{t("The preview uses the last saved draft and its current photos.")}</p>
      <div className="dashboard-actions">
        <button type="button" className="btn" disabled={disabled || busy} onClick={openPreview}>
          {t("Preview for Gallery")}
        </button>
        {published && (
          <button type="button" disabled={disabled || busy} onClick={unpublish}>
            {t("Unpublish")}
          </button>
        )}
      </div>
      {busy && <p role="status">{t("Working…")}</p>}
      <p role="status">{message && t(message)}</p>

      {preview && (
        <div className="dashboard-publication-preview">
          <h4>{t("Public Gallery Preview")}</h4>
          <strong>{draft.title}</strong>
          <p>{draft.location}</p>
          <p>{draft.description}</p>
          {draft.coordinates ? (
            <p>{t("Pin set at {latitude}, {longitude}.", {
              longitude: draft.coordinates[0].toFixed(3),
              latitude: draft.coordinates[1].toFixed(3),
            })}</p>
          ) : (
            <p>{t("Save an approximate map pin before publishing.")}</p>
          )}
          {preview.length > 0 ? (
            <ul className="dashboard-photo-list">
              {preview.map((photo) => (
                <li key={photo.name}>
                  <p>{t(photo.role === "before" ? "Before" : photo.role === "after" ? "After" : "General project photo")}</p>
                  {photo.url && <img src={photo.url} alt={t("Project photo preview")} />}
                </li>
              ))}
            </ul>
          ) : <p>{t("No photos uploaded yet.")}</p>}
          {before && after && (
            <BeforeAfter
              before={{ src: before, alt: "Before" }}
              after={{ src: after, alt: "After" }}
            />
          )}
          {preview.some((photo) => !photo.url) && (
            <p>{t("Some photo previews could not load. Open the preview again.")}</p>
          )}
          <label className="dashboard-publish-approval">
            <input
              type="checkbox"
              checked={approved}
              disabled={busy || disabled}
              onChange={(event) => setApproved(event.currentTarget.checked)}
            />
            {t("I approve this description, approximate pin, and these photos for public display.")}
          </label>
          <button
            type="button"
            className="btn"
            disabled={disabled || busy || !approved || !draft.coordinates || preview.some((photo) => !photo.url)}
            onClick={publish}
          >
            {t(published ? "Publish Update" : "Publish Project")}
          </button>
        </div>
      )}
    </section>
  );
}
