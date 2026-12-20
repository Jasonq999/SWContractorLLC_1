import BeforeAfter from "../components/BeforeAfter";
import { useState } from "react";
import { projects, type GalleryProject } from "../data/projects";
import ProjectMap from "../components/ProjectMap";
import { Link } from "react-router";
import "../styles/Gallery.css";

const featuredProject = projects.find((project) => project.comparison);

export default function Gallery() {
  const [selectedProject, setSelectedProject] = useState<GalleryProject | null>(
    null,
  );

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
          <ProjectMap onSelectProject={setSelectedProject} />

          <ul className="project-map-list" aria-label="Gallery projects">
            {projects.map((project) => (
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
              <p>Select a pin or project to see its details.</p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
