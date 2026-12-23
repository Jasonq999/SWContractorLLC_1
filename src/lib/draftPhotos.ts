import { getDashboardClient } from "./projectDrafts";

export type DraftPhotoRole = "gallery" | "before" | "after";

export interface DraftPhoto {
  name: string;
  role: DraftPhotoRole;
  url: string | null;
}

export const acceptedPhotoTypes = ["image/jpeg", "image/png", "image/webp"];
export const maxPhotoBytes = 8 * 1024 * 1024;

function photoBucket() {
  return getDashboardClient().storage.from("project-draft-photos");
}

export async function readDraftPhotos(draftId: string): Promise<DraftPhoto[]> {
  const bucket = photoBucket();
  const names: string[] = [];
  const limit = 100;

  for (let offset = 0; ; offset += limit) {
    const { data, error } = await bucket.list(draftId, {
      limit,
      offset,
      sortBy: { column: "name", order: "asc" },
    });
    if (error) throw error;
    names.push(...data.filter((item) => item.id).map((item) => item.name));
    if (data.length < limit) break;
  }

  const paths = names.map((name) => `${draftId}/${name}`);
  const urls = new Map<string, string>();
  for (let index = 0; index < paths.length; index += limit) {
    const { data, error } = await bucket.createSignedUrls(paths.slice(index, index + limit), 1800);
    if (error) throw error;
    for (const item of data) {
      if (item.path && item.signedUrl) urls.set(item.path, item.signedUrl);
    }
  }

  return names.map((name) => ({
    name,
    role: name === "before" || name === "after" ? name : "gallery",
    url: urls.get(`${draftId}/${name}`) ?? null,
  }));
}

export async function addDraftPhoto(draftId: string, name: string, file: File) {
  const { error } = await photoBucket().upload(`${draftId}/${name}`, file, {
    contentType: file.type,
    upsert: false,
  });
  if (error) throw error;
}

export async function deleteDraftPhoto(draftId: string, name: string) {
  const { error } = await photoBucket().remove([`${draftId}/${name}`]);
  if (error) throw error;
}
