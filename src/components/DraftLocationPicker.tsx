import { useEffect, useMemo, useRef, useState } from "react";
import type { LngLat, Map, Marker } from "maplibre-gl";
import { searchLocations } from "../data/searchLocations";
import { useLanguage } from "../i18n/language";
import type { DraftCoordinates } from "../lib/projectDrafts";
import "maplibre-gl/dist/maplibre-gl.css";
import workerUrl from "maplibre-gl/dist/maplibre-gl-worker.mjs?url";

const serviceAreaCenter: DraftCoordinates = [-76.04, 40.2];

function approximateCoordinates(location: LngLat): DraftCoordinates {
  const { lng, lat } = location.wrap();
  return [
    Math.round(lng * 1000) / 1000,
    Math.round(Math.max(-85, Math.min(85, lat)) * 1000) / 1000,
  ];
}

interface DraftLocationPickerProps {
  value: DraftCoordinates | null;
  onChange: (coordinates: DraftCoordinates | null) => void;
  disabled: boolean;
}

export default function DraftLocationPicker({
  value,
  onChange,
  disabled,
}: DraftLocationPickerProps) {
  const { t } = useLanguage();
  const [query, setQuery] = useState("");
  const [centeredOn, setCenteredOn] = useState("");
  const results = useMemo(() => searchLocations(query), [query]);
  const container = useRef<HTMLDivElement>(null);
  const [initialLocation] = useState(() => value);
  const [status, setStatus] = useState<"loading" | "slow" | "ready" | "unavailable">("loading");
  const [ready, setReady] = useState<{ map: Map; Marker: typeof Marker } | null>(null);

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    let disposed = false;
    let map: Map | undefined;
    const timer = window.setTimeout(() => setStatus("slow"), 15000);

    async function initializeMap(target: HTMLDivElement) {
      try {
        const { Map, Marker, NavigationControl, setWorkerUrl } = await import("maplibre-gl");
        if (disposed) return;
        setWorkerUrl(workerUrl);
        const instance = new Map({
          container: target,
          style: "https://tiles.openfreemap.org/styles/liberty",
          center: initialLocation ?? serviceAreaCenter,
          zoom: initialLocation ? 13 : 8,
          cooperativeGestures: true,
          maxPitch: 0,
          dragRotate: false,
        });
        map = instance;
        instance.addControl(new NavigationControl({ showCompass: false }));
        instance.once("load", () => {
          if (disposed) return;
          window.clearTimeout(timer);
          setReady({ map: instance, Marker });
          setStatus("ready");
        });
      } catch (error) {
        if (disposed) return;
        window.clearTimeout(timer);
        map?.remove();
        map = undefined;
        setStatus("unavailable");
        if (import.meta.env.DEV) console.error("[Draft location map]", error);
      }
    }

    void initializeMap(element);
    return () => {
      disposed = true;
      window.clearTimeout(timer);
      map?.remove();
    };
  }, [initialLocation]);

  useEffect(() => {
    if (!ready || disabled) return;
    const subscription = ready.map.on("click", (event) =>
      onChange(approximateCoordinates(event.lngLat)),
    );
    return () => subscription.unsubscribe();
  }, [ready, disabled, onChange]);

  useEffect(() => {
    if (!ready || !value) return;
    const marker = new ready.Marker({ color: "#131a41" })
      .setLngLat(value)
      .addTo(ready.map);
    marker.getElement().setAttribute("aria-hidden", "true");
    return () => { marker.remove(); };
  }, [ready, value]);

  function centerOn(result: (typeof results)[number]) {
    if (!ready || disabled) return;
    ready.map.jumpTo({
      center: [result.longitude, result.latitude],
      zoom: result.area === "Philadelphia" ? 14 : 12,
    });
    setCenteredOn(`${result.name}, ${result.area}`);
    setQuery("");
  }

  const notice = {
    loading: "Loading map…",
    slow: "The map is taking longer than expected to load.",
    ready: "",
    unavailable: "Could not open the location map.",
  }[status];

  return (
    <div className="draft-location-picker">
      <div className="draft-place-search">
        <label htmlFor="draft-place-search">{t("Search city or neighborhood")}</label>
        <input
          id="draft-place-search"
          type="search"
          autoComplete="off"
          maxLength={120}
          value={query}
          disabled={disabled}
          placeholder={t("Try Reading or Fishtown")}
          onChange={(event) => {
            setCenteredOn("");
            setQuery(event.currentTarget.value);
          }}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            if (results[0]) centerOn(results[0]);
          }}
        />
        {results.length > 0 && (
          <ul className="draft-place-results" aria-label={t("Location search results")}>
            {results.map((result) => (
              <li key={`${result.name},${result.area},${result.longitude},${result.latitude}`}>
                <button
                  type="button"
                  disabled={!ready || disabled}
                  onClick={() => centerOn(result)}
                >
                  {result.name}, {result.area}
                </button>
              </li>
            ))}
          </ul>
        )}
        <p role="status">
          {centeredOn
            ? t("Map centered on {place}. Choose where to place the pin.", { place: centeredOn })
            : query.trim().length >= 2 && results.length === 0
              ? t("No match. Try a Pennsylvania place or Philadelphia neighborhood.")
              : ""}
        </p>
      </div>
      <div className="draft-location-map-frame">
        <div
          ref={container}
          className="draft-location-map"
          role="region"
          aria-label={t("Map for choosing a project location")}
        />
      </div>
      {notice && <p role="status">{t(notice)}</p>}
      {ready && (
        <button
          type="button"
          className="btn"
          disabled={disabled}
          onClick={() => onChange(approximateCoordinates(ready.map.getCenter()))}
        >
          {t("Place pin at map center")}
        </button>
      )}
    </div>
  );
}
