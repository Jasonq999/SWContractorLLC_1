import Hero from "../components/Hero";
import "../styles/Home.css";

const services = [
  "Roof Installation",
  "Roof Repairs",
  "Roof Replacement",
  "Roof Inspections",
  "Gutter Services",
];

function Home() {
  return (
    <main>
      <Hero />

      <section className="home-section" id="about">
        <div className="container">
          <h2>What We Do</h2>

          <p className="description">
            SW Contractor LLC is a family-owned roofing company serving
            Philadelphia and Central Pennsylvania.
          </p>

          <div className="services-grid" id="services">
            {services.map((service) => (
              <article className="service-card" key={service}>
                <h3>{service}</h3>
              </article>
            ))}
          </div>

          <a href="#contact" className="btn">
            Schedule Free Estimate
          </a>
        </div>
      </section>

      <section className="home-section service-areas">
        <div className="container">
          <h2>Service Areas</h2>

          <div className="areas-grid">
            <article className="area-card">
              <h3>Philadelphia</h3>
              <p>Philadelphia and surrounding communities.</p>
            </article>

            <article className="area-card">
              <h3>Central Pennsylvania</h3>
              <p>Serving communities throughout Central PA.</p>
            </article>
          </div>
        </div>
      </section>

      <section className="home-section" id="gallery">
        <div className="container">
          <h2>Our Work</h2>

          <div className="gallery-placeholder">
            Project photographs coming soon.
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
