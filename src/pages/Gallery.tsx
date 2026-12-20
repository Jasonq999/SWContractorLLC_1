import { useState } from "react";
import { projects, type GalleryProject } from "../data/projects";
import ProjectMap from "../components/ProjectMap";
import { Link } from "react-router";
import "../styles/Gallery.css";

export default function Gallery() {
  const [selectedProject, setSelectedProject] = useState<GalleryProject | null>(
    null,
  );

  return (
    <main className="gallery-page">
      <header className="gallery-banner">
        <h1>Project Gallery</h1>
        <p>Explore completed roofing and gutter projects.</p>
      </header>

      <section className="gallery-section" aria-labelledby="comparison-title">
        <div className="container">
          <h2 id="comparison-title">Before and After</h2>

          <div className="gallery-comparison">
            <div className="gallery-photo-placeholder">Before</div>
            <div className="gallery-photo-placeholder">After</div>
          </div>

          <p className="gallery-note">Project photos coming soon.</p>

          <Link to="/gallery#project-map" className="btn">
            View Map
          </Link>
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

          <div id="project-details" className="project-details" aria-live="polite">
            {selectedProject ? (
              <article>
                <h3>{selectedProject.title}</h3>
                <p>{selectedProject.location}</p>
                {selectedProject.isDemo && (
                  <p><strong>Demo project.</strong> This is an illustrative example.</p>
                )}
                <p>{selectedProject.description}</p>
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
