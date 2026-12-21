import { useLanguage } from "../i18n/language";
import { useEffect, useRef, useState } from "react";
import type { GalleryProject } from "../data/projects";
import type { Map, Marker } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";

const mapStyle = "https://tiles.openfreemap.org/styles/liberty";
const serviceAreaCenter: [number, number] = [-76.04, 40.2];

interface ProjectMapProps {
  visibleProjects: readonly GalleryProject[];
  onSelectProject: (project: GalleryProject) => void;
}

export default function ProjectMap({
  visibleProjects,
  onSelectProject,
}: ProjectMapProps) {
  const { t } = useLanguage();
  const container = useRef<HTMLDivElement>(null);
  const readyMap = useRef<{ map: Map; Marker: typeof Marker } | null>(null);
  const [status, setStatus] = useState<
    "loading" | "slow" | "ready" | "unavailable"
  >("loading");

  useEffect(() => {
    const loaded = readyMap.current;
    if (status !== "ready" || !loaded) return;

    const markers = visibleProjects.map((project) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = "project-map-pin";
      button.setAttribute(
        "aria-label",
        `View ${project.isDemo ? "demo " : ""}${t(project.title)} in ${t(project.location)}`,
      );
      button.setAttribute("aria-controls", "project-details");
      button.addEventListener("click", () => onSelectProject(project));

      return new loaded.Marker({ element: button })
        .setLngLat(project.coordinates)
        .addTo(loaded.map);
    });

    return () => markers.forEach((marker) => marker.remove());
  }, [status, visibleProjects, onSelectProject, t]);

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    let disposed = false;
    let map: Map | undefined;
    const timeout = window.setTimeout(() => setStatus("slow"), 15000);

    async function initializeMap(element: HTMLDivElement) {
      try {
        const { Map, Marker, NavigationControl, setWorkerUrl } =
          await import("maplibre-gl");
        if (disposed) return;

        setWorkerUrl(workerUrl);

        map = new Map({
          container: element,
          style: mapStyle,
          center: serviceAreaCenter,
          zoom: 7,
          cooperativeGestures: true,
        });

        map.addControl(
          new NavigationControl({ showCompass: false }),
          "top-right",
        );

        map.on("error", ({ error }) => {
          if (import.meta.env.DEV) {
            console.error("[Project map]", error);
          }
        });

        const loadedMap = map;
        map.once("load", () => {
          window.clearTimeout(timeout);
          readyMap.current = { map: loadedMap, Marker };
          setStatus("ready");
        });
      } catch (error) {
        if (disposed) return;

        if (import.meta.env.DEV) {
          console.error("[Project map] Setup failed", error);
        }
        window.clearTimeout(timeout);
        map?.remove();
        map = undefined;
        setStatus("unavailable");
      }
    }

    void initializeMap(element);

    return () => {
      disposed = true;
      window.clearTimeout(timeout);
      readyMap.current = null;
      map?.remove();
    };
  }, []);

  const statusMessage = {
    loading: t("Loading map…"),
    slow: t("The map is taking longer than expected to load."),
    ready: "",
    unavailable:
      t("Map unavailable. We serve Philadelphia and Central Pennsylvania."),
  }[status];

  return (
    <>
      <div className="project-map-frame">
        <div
          ref={container}
          className="project-map"
          role="region"
          aria-label={t("Map of Philadelphia and Central Pennsylvania")}
        />
      </div>
      {statusMessage && (
        <p className="project-map-status" role="status">
          {statusMessage}
        </p>
      )}
    </>
  );
}
