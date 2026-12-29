import { useLanguage } from "../i18n/language";
import BeforeAfter from "../components/BeforeAfter";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { GalleryProject } from "../data/projects";
import { services } from "../data/services";
import ProjectMap from "../components/ProjectMap";
import { Link } from "react-router";
import "../styles/Gallery.css";

export default function Gallery() {
  const { t } = useLanguage();
  const [projects, setProjects] = useState<GalleryProject[]>([]);
  const [loadState, setLoadState] = useState<"loading" | "ready" | "error">("loading");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selectedProject = projects.find((project) => project.id === selectedId);

  useEffect(() => {
    let active = true;

    function refreshProjects() {
      void import("../lib/publishedProjects").then(({ readPublishedProjects }) =>
        readPublishedProjects(),
      ).then((items) => {
        if (!active) return;
        setProjects(items);
        setLoadState("ready");
      }).catch(() => {
        if (active) setLoadState("error");
      });
    }

    refreshProjects();
    const timer = window.setInterval(refreshProjects, 5 * 60 * 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, []);

  const selectProject = useCallback((project: GalleryProject) => {
    setSelectedId(project.id);
  }, []);

  const [serviceFilter, setServiceFilter] = useState("");
  const visibleProjects = useMemo(
    () => serviceFilter
      ? projects.filter((project) => project.serviceId === serviceFilter)
      : projects,
    [projects, serviceFilter],
  );

  function changeServiceFilter(serviceId: string) {
    setServiceFilter(serviceId);
    if (serviceId && selectedProject?.serviceId !== serviceId) {
      setSelectedId(null);
    }
  }

  // Published projects arrive newest first. Pin selection only changes the map details.
  const featuredProject = projects.find((project) => project.comparison);

  return (
    <main className="gallery-page">
      <header className="gallery-banner">
        <h1>{t("Project Gallery")}</h1>
        <p>{t("Explore completed roofing and gutter projects.")}</p>
        <Link to="/gallery#project-map" className="btn gallery-map-link">
          {t("View Map")}
        </Link>
      </header>

      <section
        id="before-after"
        className="gallery-section gallery-featured-comparison"
        aria-labelledby="comparison-title"
      >
        <div className="container">
          <h2 id="comparison-title">{t("Before and After")}</h2>
          {featuredProject?.comparison ? (
            <>
              <h3>{t(featuredProject.title)} · {t(featuredProject.location)}</h3>
              <BeforeAfter
                key={featuredProject.id}
                {...featuredProject.comparison}
              />
            </>
          ) : (
            <p role="status">
              {t(loadState === "loading"
                ? "Loading projects…"
                : loadState === "error"
                  ? "Could not load projects. Please try again later."
                  : "Before-and-after photos are coming soon.")}
            </p>
          )}
        </div>
      </section>

      <section
        id="project-map"
        className="gallery-section gallery-map-section"
        aria-labelledby="map-title"
      >
        <div className="container">
          <h2 id="map-title">{t("Project Map")}</h2>
          {loadState === "loading" && <p role="status">{t("Loading projects…")}</p>}
          {loadState === "error" && <p role="status">{t("Could not load projects. Please try again later.")}</p>}
          {loadState === "ready" && !projects.length && (
            <p>{t("Project photos are coming soon.")}</p>
          )}
          {projects.length > 0 && (
            <>
              <div className="project-filter">
                <label htmlFor="project-service-filter">{t("Filter by service")}</label>
                <select
                  id="project-service-filter"
                  value={serviceFilter}
                  onChange={(event) => changeServiceFilter(event.currentTarget.value)}
                >
                  <option value="">{t("All services")}</option>
                  {services.map((service) => (
                    <option key={service.id} value={service.id}>{t(service.title)}</option>
                  ))}
                </select>
                <p role="status">
                  {visibleProjects.length === 0
                    ? t("No projects match this service.")
                    : (visibleProjects.length === 1
                      ? t("1 project shown")
                      : t("{count} projects shown", { count: visibleProjects.length }))}
                </p>
              </div>
              <ProjectMap
                visibleProjects={visibleProjects}
                onSelectProject={selectProject}
              />

              <ul className="project-map-list" aria-label={t("Gallery projects")}>
                {visibleProjects.map((project) => (
                  <li key={project.id}>
                    <button
                      type="button"
                      className="btn"
                      aria-controls="project-details"
                      onClick={() => selectProject(project)}
                    >
                      {project.isDemo && t("Demo: ")}
                      {t(project.title)} · {t(project.location)}
                    </button>
                  </li>
                ))}
              </ul>

              <div id="project-details" className="project-details">
                <p className="gallery-sr-only" role="status">
                  {selectedProject && t("Showing {title} in {location}.", {
                    title: t(selectedProject.title),
                    location: t(selectedProject.location),
                  })}
                </p>
                {selectedProject ? (
                  <article>
                    <h3>{t(selectedProject.title)}</h3>
                    <p>{t(selectedProject.location)}</p>
                    {selectedProject.isDemo && (
                      <p><strong>{t("Demo project.")}</strong>{" "}{t("This is an illustrative example.")}</p>
                    )}
                    <p>{t(selectedProject.description)}</p>
                    <h4 className="project-photos-title">{t("Project Photos")}</h4>
                    {selectedProject.photos?.length ? (
                      <ul className="project-photo-grid">
                        {selectedProject.photos.map((photo) => (
                          <li key={photo.src}>
                            <figure>
                              <img src={photo.src} alt={t(photo.alt)} loading="lazy" />
                              {photo.caption && <figcaption>{t(photo.caption)}</figcaption>}
                            </figure>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p>{t("Project photos are coming soon.")}</p>
                    )}
                    {selectedProject.id === featuredProject?.id && (
                      <Link to="/gallery#before-after" className="project-comparison-link">
                        {t("View this project’s before-and-after comparison")}
                      </Link>
                    )}
                  </article>
                ) : (
                  <p>
                    {visibleProjects.length
                      ? t("Select a pin or project to see its details.")
                      : t("Choose another service to browse projects.")}
                  </p>
                )}
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}
