export interface RoofingService {
  id: string;
  title: string;
  description: string;
}

export const services: RoofingService[] = [
  {
    id: "roof-installation",
    title: "Roof Installation",
    description:
      "Professional roof installation for new homes, additions, and commercial properties. We work with different roofing materials to provide durable protection.",
  },
  {
    id: "roof-repairs",
    title: "Roof Repairs",
    description:
      "Roof repairs for leaks, damaged shingles, and other roofing issues to help restore the condition of your roof.",
  },
  {
    id: "roof-replacement",
    title: "Roof Replacement",
    description:
      "Complete roof replacement services for aging or damaged roofs to improve the protection and appearance of your property.",
  },
  {
    id: "roof-inspections",
    title: "Roof Inspections",
    description:
      "Roof inspections to identify potential damage, leaks, and maintenance concerns before they become larger problems.",
  },
  {
    id: "gutter-services",
    title: "Gutter Services",
    description:
      "Gutter installation, repair, and maintenance to help direct rainwater away from your roof and foundation.",
  },
];
