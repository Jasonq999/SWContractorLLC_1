import demoBefore from "../assets/projects/before.svg";
import demoAfter from "../assets/projects/after.svg";

interface ProjectPhoto {
  src: string;
  alt: string;
  caption?: string;
}

export interface ProjectComparison {
  before: ProjectPhoto;
  after: ProjectPhoto;
}

export interface GalleryProject {
  id: string;
  title: string;
  location: string;
  coordinates: [longitude: number, latitude: number];
  description: string;
  serviceId?: string;
  isDemo?: boolean;
  comparison?: ProjectComparison;
  photos?: ProjectPhoto[];
}

export const projects: GalleryProject[] = [
  {
    id: "demo-roof-replacement",
    title: "Roof Replacement",
    location: "Philadelphia, PA",
    coordinates: [-75.1652, 39.9526],
    description: "Example scope: remove worn shingles, inspect the roof decking, and install new shingles and flashing.",
    serviceId: "roof-replacement",
    isDemo: true,
    comparison: {
      before: {
        src: demoBefore,
        alt: "Illustration of the roof with worn brown shingles.",
      },
      after: {
        src: demoAfter,
        alt: "Illustration of the same roof with new slate-colored shingles.",
      },
    },
  },
];
