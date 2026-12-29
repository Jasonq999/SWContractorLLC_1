import DraftPublication from "../components/DraftPublication";
import { useCallback, useState, type FormEvent } from "react";
import { services } from "../data/services";
import { useLanguage } from "../i18n/language";
import "../styles/ProjectDashboard.css";

import DraftPhotos from "../components/DraftPhotos";
import DraftLocationPicker from "../components/DraftLocationPicker";
import type { DraftCoordinates, ProjectDraft } from "../lib/projectDrafts";

const storageKey = "sw-contractor-project-drafts";
const emptyDraft: ProjectDraft = {
  id: "",
  title: "",
  location: "",
  serviceId: "",
  description: "",
  coordinates: null,
};

function isDraft(value: unknown): value is Omit<ProjectDraft, "coordinates"> & { coordinates?: unknown } {
  if (!value || typeof value !== "object") return false;
  const draft = value as Record<string, unknown>;
  return ["id", "title", "location", "serviceId", "description"].every(
    (field) => typeof draft[field] === "string",
  );
}

function loadDrafts(): ProjectDraft[] {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey) ?? "[]");
    return Array.isArray(stored) ? stored.filter(isDraft).map((draft) => {
      const point = draft.coordinates;
      const coordinates: DraftCoordinates | null =
        Array.isArray(point) && point.length === 2 &&
        typeof point[0] === "number" && Math.abs(point[0]) <= 180 &&
        typeof point[1] === "number" && Math.abs(point[1]) <= 85
          ? [point[0], point[1]]
          : null;
      return { ...draft, coordinates };
    }) : [];
  } catch {
    return [];
  }
}

interface ProjectDashboardProps {
  sharedDrafts?: ProjectDraft[];
  onSaveSharedDraft?: (draft: ProjectDraft) => Promise<void>;
}

export default function ProjectDashboard({
  sharedDrafts,
  onSaveSharedDraft,
}: ProjectDashboardProps) {
  const { t } = useLanguage();
  const [drafts, setDrafts] = useState(() => sharedDrafts ?? loadDrafts());
  const [editor, setEditor] = useState(emptyDraft);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [showLocationPicker, setShowLocationPicker] = useState(false);

  const updateCoordinates = useCallback((coordinates: DraftCoordinates | null) => {
    setEditor((current) => ({ ...current, coordinates }));
    setMessage("");
  }, []);

  function updateField(field: Exclude<keyof ProjectDraft, "id" | "coordinates">, value: string) {
    setEditor((current) => ({ ...current, [field]: value }));
    setMessage("");
  }

  function openEditor(draft: ProjectDraft) {
    setEditor(draft);
    setShowLocationPicker(false);
    setMessage("");
  }

  async function saveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const draft = {
      ...editor,
      id: editor.id || crypto.randomUUID(),
      title: editor.title.trim(),
      location: editor.location.trim(),
      description: editor.description.trim(),
    };

    if (!draft.title || !draft.location || !draft.description) {
      setMessage("Enter a title, location, and description.");
      return;
    }

    const nextDrafts = drafts.some((item) => item.id === draft.id)
      ? drafts.map((item) => item.id === draft.id ? draft : item)
      : [...drafts, draft];

    setSaving(true);
    setEditor(draft);
    try {
      if (onSaveSharedDraft) {
        await onSaveSharedDraft(draft);
      } else {
        localStorage.setItem(storageKey, JSON.stringify(nextDrafts));
      }
      setDrafts(nextDrafts);
      setMessage(onSaveSharedDraft ? "Draft saved online." : "Draft saved on this browser.");
    } catch {
      setMessage("Could not save this draft. Your entries are still in the form.");
    } finally {
      setSaving(false);
    }
  }

  function downloadDraft(draft: ProjectDraft) {
    const file = new Blob([JSON.stringify(draft, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(file);
    const link = document.createElement("a");
    link.href = url;
    link.download = `project-draft-${draft.id}.json`;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  const savedDraft = drafts.find((draft) => draft.id === editor.id);

  return (
    <main className="container project-dashboard">
      <header>
        <h1>{t("Project Dashboard")}</h1>
        <p>{t(onSaveSharedDraft
          ? "Drafts are private and available when you sign in on another device."
          : "Drafts stay in this browser. Download a copy to share with the website maintainer.")}</p>
      </header>

      <div className="project-dashboard-grid">
        <section aria-labelledby="saved-drafts">
          <h2 id="saved-drafts">{t("Saved Drafts")}</h2>
          <button type="button" className="btn" disabled={saving} onClick={() => openEditor(emptyDraft)}>
            {t("New Draft")}
          </button>
          {drafts.length ? (
            <ul className="dashboard-drafts">
              {drafts.map((draft) => (
                <li key={draft.id}>
                  <h3>{draft.title}</h3>
                  <p>{draft.location}</p>
                  <div className="dashboard-actions">
                    <button type="button" disabled={saving} onClick={() => openEditor(draft)}>
                      {t("Edit")}
                    </button>
                    <button type="button" onClick={() => downloadDraft(draft)}>
                      {t("Download Draft")}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p>{t("No drafts saved yet.")}</p>
          )}
        </section>

        <form className="dashboard-editor" onSubmit={saveDraft}>
          <h2>{editor.id ? t("Edit Draft") : t("New Draft")}</h2>
          <label>
            {t("Project Title")}
            <input disabled={saving} required maxLength={120} value={editor.title}
              onChange={(event) => updateField("title", event.currentTarget.value)} />
          </label>
          <label>
            {t("City or Area")}
            <input disabled={saving} required maxLength={120} value={editor.location}
              onChange={(event) => updateField("location", event.currentTarget.value)} />
          </label>
          <section className="dashboard-location" aria-labelledby="draft-location-title">
            <h3 id="draft-location-title">{t("Map Location")}</h3>
            <p>{t("Choose a nearby public location or neighborhood for the pin.")}</p>
            <p role="status">
              {editor.coordinates
                ? t("Pin set at {latitude}, {longitude}.", {
                    latitude: editor.coordinates[1].toFixed(3),
                    longitude: editor.coordinates[0].toFixed(3),
                  })
                : t("No pin selected. You can save without a pin.")}
            </p>
            <div className="dashboard-actions">
              <button
                type="button"
                disabled={saving}
                aria-expanded={showLocationPicker}
                onClick={() => setShowLocationPicker((current) => !current)}
              >
                {t(showLocationPicker ? "Close Map" : "Choose Location on Map")}
              </button>
              {editor.coordinates && (
                <button type="button" disabled={saving} onClick={() => updateCoordinates(null)}>
                  {t("Clear Pin")}
                </button>
              )}
            </div>
            {showLocationPicker && (
              <>
                <p>{t("Click the map to place a pin, or move the map and use its center.")}</p>
                <DraftLocationPicker
                  value={editor.coordinates}
                  onChange={updateCoordinates}
                  disabled={saving}
                />
              </>
            )}
          </section>
          <label>
            {t("Service")}
            <select disabled={saving} value={editor.serviceId}
              onChange={(event) => updateField("serviceId", event.currentTarget.value)}>
              <option value="">{t("Select a service or leave blank")}</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{t(service.title)}</option>
              ))}
            </select>
          </label>
          <label>
            {t("Work Description")}
            <textarea disabled={saving} required rows={5} maxLength={2000} value={editor.description}
              onChange={(event) => updateField("description", event.currentTarget.value)} />
          </label>
          <button type="submit" className="btn" disabled={saving}>{t(saving ? "Saving…" : "Save Draft")}</button>
          <p role="status">{message && t(message)}</p>
          {onSaveSharedDraft && (
            savedDraft
              ? (
                <>
                  <DraftPhotos key={savedDraft.id} draftId={savedDraft.id} />
                  <DraftPublication
                    key={JSON.stringify(savedDraft)}
                    draft={savedDraft}
                    disabled={saving}
                  />
                </>
              )
              : <p>{t("Save the draft before uploading photos.")}</p>
          )}
        </form>
      </div>
    </main>
  );
}
