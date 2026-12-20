export interface GalleryProject {
  id: string;
  title: string;
  location: string;
  coordinates: [longitude: number, latitude: number];
  description: string;
  isDemo?: boolean;
}

export const projects: GalleryProject[] = [
  {
    id: "demo-roof-replacement",
    title: "Roof Replacement",
    location: "Philadelphia, PA",
    coordinates: [-75.1652, 39.9526],
    description: "Example scope: remove worn shingles, inspect the roof decking, and install new shingles and flashing.",
    isDemo: true,
  },
];
