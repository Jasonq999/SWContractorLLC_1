import { useLanguage } from "../i18n/language";
import { Link } from "react-router";
import ServiceCard from "../components/ServiceCard";
import { services } from "../data/services";
import "../styles/Services.css";

function Services() {
  const { t } = useLanguage();
  return (
    <main className="services-page">
      <section className="services-banner">
        <h1>{t("Roofing Services")}</h1>

        <p>{t("Quality roofing solutions for your home and business.")}</p>
      </section>

      <section className="services-section">
        <div className="container">
          <div className="roofing-services-grid">
            {services.map((service) => (
              <ServiceCard key={service.id} service={service} />
            ))}
          </div>
        </div>
      </section>

      <section className="services-area-section">
        <div className="container">
          <h2>{t("Service Areas")}</h2>

          <p className="services-area-description">
            {t("Proudly serving homeowners and businesses throughout Pennsylvania.")}
          </p>

          <div className="services-area-grid">
            <article className="service-region-card">
              <h3>{t("Philadelphia")}</h3>

              <p>{t("Serving Philadelphia and its surrounding communities.")}</p>
            </article>

            <article className="service-region-card">
              <h3>{t("Central Pennsylvania")}</h3>

              <p>
                {t("Providing dependable roofing services throughout Central Pennsylvania.")}
              </p>
            </article>
          </div>
        </div>
      </section>

      <section className="services-cta">
        <div className="container">
          <h2>{t("Ready to Start Your Roofing Project?")}</h2>

          <p>
            {t("Contact SW Contractor LLC to discuss your roofing needs and request a free estimate.")}
          </p>

          <Link to="/contact" className="btn">
            {t("Schedule Free Estimate")}
          </Link>
        </div>
      </section>
    </main>
  );
}

export default Services;
