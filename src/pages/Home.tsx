import { useLanguage } from "../i18n/language";
import { Link } from "react-router";
import { services } from "../data/services";
import Hero from "../components/Hero";
import "../styles/Home.css";

// const services = [
//   "Roof Installation",
//   "Roof Repairs",
//   "Roof Replacement",
//   "Roof Inspections",
//   "Gutter Services",
// ];

function Home() {
  const { t } = useLanguage();
  return (
    <main>
      <Hero />

      <section className="home-section" id="about">
        <div className="container">
          <h2>{t("What We Do")}</h2>

          <p className="description">
            {t("SW Contractor LLC is a family-owned roofing company serving Philadelphia and Central Pennsylvania.")}
          </p>

          <div className="services-grid" id="services">
            {services.map((service) => (
              <Link
                to={`/services#${service.id}`}
                className="service-card"
                key={service.id}
              >
                <h3>{t(service.title)}</h3>
              </Link>
            ))}
          </div>

          <Link to="/contact" className="btn">
            {t("Schedule Free Estimate")}
          </Link>
        </div>
      </section>

      <section className="home-section service-areas">
        <div className="container">
          <h2>{t("Service Areas")}</h2>

          <div className="areas-grid">
            <article className="area-card">
              <h3>{t("Philadelphia")}</h3>
              <p>{t("Philadelphia and surrounding communities.")}</p>
            </article>

            <article className="area-card">
              <h3>{t("Central Pennsylvania")}</h3>
              <p>{t("Serving communities throughout Central PA.")}</p>
            </article>
          </div>
        </div>
      </section>

      <section className="home-section" id="gallery">
        <div className="container">
          <h2>{t("Our Work")}</h2>
          <p className="gallery-link">
            <Link to="/gallery" className="btn">
              {t("View Project Gallery")}
            </Link>
          </p>

          <div className="gallery-placeholder">
            {t("Project photographs coming soon.")}
          </div>
        </div>
      </section>
    </main>
  );
}

export default Home;
