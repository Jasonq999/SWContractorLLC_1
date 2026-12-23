import locations from "./pennsylvaniaLocations.json";

type LocationRow = [name: string, area: string, longitude: number, latitude: number];

function normalize(text: string) {
  return text
    .normalize("NFD")
    .replace(/\p{Mark}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .replace(/\bfiladelfia\b/g, "philadelphia")
    .replace(/\b(?:pennsylvania|pensilvania)\b/g, "pa");
}

const locationIndex = (locations as LocationRow[]).map(
  ([name, area, longitude, latitude]) => ({
    name,
    area,
    longitude,
    latitude,
    nameKey: normalize(name),
    searchKey: normalize(area === "PA" ? `${name} PA` : `${name} ${area} PA`),
  }),
);

export function searchLocations(query: string) {
  const normalized = normalize(query);
  if (normalized.length < 2) return [];
  const terms = normalized.split(" ");
  const rank = (item: (typeof locationIndex)[number]) =>
    (item.nameKey === normalized || item.searchKey === normalized) ? 0 : item.nameKey.startsWith(normalized) ? 1 : 2;

  return locationIndex
    .filter((item) => terms.every((term) => item.searchKey.includes(term)))
    .sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name))
    .slice(0, 8);
}
