import { getDashboardClient, type ProjectDraft } from "./projectDrafts";
import type { GalleryProject } from "../data/projects";
import type { DraftPhoto, DraftPhotoRole } from "./draftPhotos";

interface PublishedPhoto {
  path: string;
  role: DraftPhotoRole;
}

interface PublishedProject {
  id: string;
  title: string;
  location: string;
  service_id: string;
  description: string;
  longitude: number;
  latitude: number;
  photo_manifest: PublishedPhoto[];
}

function galleryBucket() {
  return getDashboardClient().storage.from("project-gallery-photos");
}

export async function readPublishedProjects(): Promise<GalleryProject[]> {
  if (!import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY) {
    return [];
  }

  const { data, error } = await getDashboardClient()
    .from("published_projects")
    .select("id,title,location,service_id,description,longitude,latitude,photo_manifest")
    .order("published_at", { ascending: false })
    .returns<PublishedProject[]>();
  if (error) throw error;

  const paths = data.flatMap((project) => project.photo_manifest.map(({ path }) => path));
  const urls = new Map<string, string>();
  for (let index = 0; index < paths.length; index += 100) {
    const { data: signed, error: signingError } = await galleryBucket()
      .createSignedUrls(paths.slice(index, index + 100), 600);
    if (signingError) throw signingError;
    for (const photo of signed) {
      if (photo.path && photo.signedUrl) urls.set(photo.path, photo.signedUrl);
    }
  }

  return data.map((project): GalleryProject => {
    const photos = project.photo_manifest.flatMap(({ path, role }) => {
      const src = urls.get(path);
      const alt = role === "before" ? "Before" : role === "after" ? "After" : "General project photo";
      return src ? [{ src, alt, role }] : [];
    });
    const before = photos.find((photo) => photo.role === "before");
    const after = photos.find((photo) => photo.role === "after");
    return {
      id: project.id,
      title: project.title,
      location: project.location,
      description: project.description,
      serviceId: project.service_id,
      coordinates: [project.longitude, project.latitude],
      photos,
      comparison: before && after ? { before, after } : undefined,
    };
  });
}

export async function isProjectPublished(id: string) {
  const { data, error } = await getDashboardClient()
    .from("published_projects")
    .select("id")
    .eq("id", id)
    .maybeSingle();
  if (error) throw error;
  return Boolean(data);
}

async function preparePublicPhoto(url: string): Promise<Blob> {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Could not read the draft photo");

  const image = await createImageBitmap(await response.blob());
  try {
    const scale = Math.min(1, 2000 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const context = canvas.getContext("2d");
    if (!context) throw new Error("Could not prepare the public photo");

    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    // Re-encode the pixels so metadata from the uploaded original is not copied.
    return await new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not encode the public photo"));
      }, "image/jpeg", 0.88);
    });
  } finally {
    image.close();
  }
}

export async function publishProject(draft: ProjectDraft, photos: DraftPhoto[]) {
  const version = crypto.randomUUID();
  const staged: PublishedPhoto[] = [];
  const bucket = galleryBucket();

  try {
    for (const photo of photos) {
      if (!photo.url) throw new Error("Refresh photo previews before publishing");
      const file = await preparePublicPhoto(photo.url);
      const path = `${draft.id}/${version}/${crypto.randomUUID()}.jpg`;
      staged.push({ path, role: photo.role });
      const { error } = await bucket.upload(path, file, { contentType: "image/jpeg" });
      if (error) throw error;
    }
  } catch (error) {
    if (staged.length) {
      await bucket.remove(staged.map(({ path }) => path)).catch(() => undefined);
    }
    throw error;
  }

  const { id, ...reviewedDraft } = draft;
  const { error } = await getDashboardClient().rpc("publish_gallery_project", {
    draft_id: id,
    reviewed_draft: reviewedDraft,
    photos: staged,
  });
  // Keep staged copies after an ambiguous RPC response. The server may have
  // committed the publication even if the browser did not receive the response.
  if (error) throw error;
}

export async function unpublishProject(id: string) {
  const { error } = await getDashboardClient()
    .rpc("unpublish_gallery_project", { draft_id: id });
  if (error) throw error;
}
