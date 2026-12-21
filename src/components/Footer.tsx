import { useLanguage } from "../i18n/language";
import { Link } from "react-router";
import logo from "../assets/logo.png";
import "../styles/Footer.css";

function Footer() {
  const { t } = useLanguage();
  return (
    <footer className="footer" id="contact">
      <div className="container footer-container">
        <img src={logo} alt="SW Contractor LLC" />

        <div>
          <h3>{t("Quick Links")}</h3>

          <ul>
            <li>
              <Link to="/">{t("Home")}</Link>
            </li>
            <li>
              <Link to="/about">{t("About")}</Link>
            </li>
            <li>
              <Link to="/services">{t("Services")}</Link>
            </li>
            <li>
              <Link to="/gallery">{t("Gallery")}</Link>
            </li>
            <li>
              <Link to="/contact">{t("Contact")}</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3>{t("Contact Us")}</h3>
          <a href="tel:+12156092154">215-609-2154</a>
          <p>{t("Philadelphia & Central Pennsylvania")}</p>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} SW Contractor LLC. {t("All rights reserved.")}
      </div>
    </footer>
  );
}

export default Footer;
