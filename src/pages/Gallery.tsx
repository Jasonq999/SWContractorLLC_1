import ProjectMap from "../components/ProjectMap";
import { Link } from "react-router";
import "../styles/Gallery.css";

export default function Gallery() {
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
          <ProjectMap />
        </div>
      </section>
    </main>
  );
}
