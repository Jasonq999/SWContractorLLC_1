import { useLanguage } from "../i18n/language";
import "../styles/Hero.css";
import { Link } from "react-router";

function Hero() {
  const { t } = useLanguage();
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <h1>SW Contractor LLC</h1>

        <p>{t("Quality roofing services for your home and business.")}</p>

        <div className="hero-buttons">
          <Link to="/contact" className="btn">
            {t("Free Estimate")}
          </Link>

          <a href="tel:+12156092154" className="btn">
            {t("Contact")}
          </a>
        </div>
      </div>
    </section>
  );
}

export default Hero;
