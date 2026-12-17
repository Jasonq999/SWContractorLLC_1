import { useEffect, useRef, useState } from "react";
import type { Map } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";

const mapStyle = "https://tiles.openfreemap.org/styles/liberty";
const serviceAreaCenter: [number, number] = [-76.04, 40.2];

export default function ProjectMap() {
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<
    "loading" | "slow" | "ready" | "unavailable"
  >("loading");

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    let disposed = false;
    let map: Map | undefined;
    const timeout = window.setTimeout(() => setStatus("slow"), 15000);

    async function initializeMap(element: HTMLDivElement) {
      try {
        const { Map, NavigationControl, setWorkerUrl } =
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

        map.once("load", () => {
          window.clearTimeout(timeout);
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
      map?.remove();
    };
  }, []);

  const statusMessage = {
    loading: "Loading map…",
    slow: "The map is taking longer than expected to load.",
    ready: "",
    unavailable:
      "Map unavailable. We serve Philadelphia and Central Pennsylvania.",
  }[status];

  return (
    <>
      <div className="project-map-frame">
        <div
          ref={container}
          className="project-map"
          role="region"
          aria-label="Map of Philadelphia and Central Pennsylvania"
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
