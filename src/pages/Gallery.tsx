import BeforeAfter from "../components/BeforeAfter";
import { useMemo, useState } from "react";
import { projects, type GalleryProject } from "../data/projects";
import { services } from "../data/services";
import ProjectMap from "../components/ProjectMap";
import { Link } from "react-router";
import "../styles/Gallery.css";

const featuredProject = projects.find((project) => project.comparison);

export default function Gallery() {
  const [selectedProject, setSelectedProject] = useState<GalleryProject | null>(
    null,
  );

  const [serviceFilter, setServiceFilter] = useState("");
  const visibleProjects = useMemo(
    () => serviceFilter
      ? projects.filter((project) => project.serviceId === serviceFilter)
      : projects,
    [serviceFilter],
  );

  function changeServiceFilter(serviceId: string) {
    setServiceFilter(serviceId);
    if (serviceId && selectedProject?.serviceId !== serviceId) {
      setSelectedProject(null);
    }
  }

  const comparisonProject = selectedProject?.comparison
    ? selectedProject
    : featuredProject;

  return (
    <main className="gallery-page">
      <header className="gallery-banner">
        <h1>Project Gallery</h1>
        <p>Explore completed roofing and gutter projects.</p>
        <Link to="/gallery#project-map" className="btn gallery-map-link">
          View Map
        </Link>
      </header>

      <section
        id="before-after"
        className="gallery-section gallery-featured-comparison"
        aria-labelledby="comparison-title"
      >
        <div className="container">
          <h2 id="comparison-title">Before and After</h2>
          {comparisonProject?.comparison ? (
            <>
              <h3>{comparisonProject.title} · {comparisonProject.location}</h3>
              {comparisonProject.isDemo && <p>Demo project with roof illustrations.</p>}
              <BeforeAfter
                key={comparisonProject.id}
                {...comparisonProject.comparison}
              />
            </>
          ) : (
            <p>Before-and-after photos are coming soon.</p>
          )}
        </div>
      </section>

      <section
        id="project-map"
        className="gallery-section gallery-map-section"
        aria-labelledby="map-title"
      >
        <div className="container">
          <h2 id="map-title">Project Map</h2>
          <div className="project-filter">
            <label htmlFor="project-service-filter">Filter by service</label>
            <select
              id="project-service-filter"
              value={serviceFilter}
              onChange={(event) => changeServiceFilter(event.currentTarget.value)}
            >
              <option value="">All services</option>
              {services.map((service) => (
                <option key={service.id} value={service.id}>{service.title}</option>
              ))}
            </select>
            <p role="status">
              {visibleProjects.length === 0
                ? "No projects match this service."
                : `${visibleProjects.length} ${visibleProjects.length === 1 ? "project" : "projects"} shown`}
            </p>
          </div>
          <ProjectMap
            visibleProjects={visibleProjects}
            onSelectProject={setSelectedProject}
          />

          <ul className="project-map-list" aria-label="Gallery projects">
            {visibleProjects.map((project) => (
              <li key={project.id}>
                <button
                  type="button"
                  className="btn"
                  aria-controls="project-details"
                  onClick={() => setSelectedProject(project)}
                >
                  {project.isDemo && "Demo: "}
                  {project.title} · {project.location}
                </button>
              </li>
            ))}
          </ul>

          <div id="project-details" className="project-details">
            <p className="gallery-sr-only" role="status">
              {selectedProject && `Showing ${selectedProject.title} in ${selectedProject.location}.`}
            </p>
            {selectedProject ? (
              <article>
                <h3>{selectedProject.title}</h3>
                <p>{selectedProject.location}</p>
                {selectedProject.isDemo && (
                  <p><strong>Demo project.</strong> This is an illustrative example.</p>
                )}
                <p>{selectedProject.description}</p>
                <h4 className="project-photos-title">Project Photos</h4>
                {selectedProject.photos?.length ? (
                  <ul className="project-photo-grid">
                    {selectedProject.photos.map((photo) => (
                      <li key={photo.src}>
                        <figure>
                          <img src={photo.src} alt={photo.alt} loading="lazy" />
                          {photo.caption && <figcaption>{photo.caption}</figcaption>}
                        </figure>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Project photos are coming soon.</p>
                )}
                {selectedProject.comparison && (
                  <Link to="/gallery#before-after" className="project-comparison-link">
                    View this project’s before-and-after comparison
                  </Link>
                )}
              </article>
            ) : (
              <p>
                {visibleProjects.length
                  ? "Select a pin or project to see its details."
                  : "Choose another service to browse projects."}
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
