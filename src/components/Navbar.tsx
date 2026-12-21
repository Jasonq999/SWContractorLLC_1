import { useLanguage } from "../i18n/language";
import { Link, NavLink } from "react-router";
import logo from "../assets/logo.png";
import "../styles/Navbar.css";

function Navbar() {
  const { language, setLanguage, t } = useLanguage();
  return (
    <header className="navbar">
      <div className="container navbar-container">
        <Link to="/" className="navbar-logo">
          <img src={logo} alt="SW Contractor LLC" />
        </Link>

        <nav aria-label={t("Main navigation")}>
          <ul className="navbar-links">
            <li>
              <NavLink to="/" end>
                {t("Home")}
              </NavLink>
            </li>

            <li>
              <NavLink to="/about">{t("About")}</NavLink>
            </li>

            <li>
              <NavLink to="/services">{t("Services")}</NavLink>
            </li>

            <li>
              <NavLink to="/gallery">{t("Gallery")}</NavLink>
            </li>

            <li>
              <NavLink to="/contact" className="btn">
                {t("Contact Us")}
              </NavLink>
            </li>
            <li>
              <select
                className="language-switcher"
                aria-label={t("Language")}
                value={language}
                onChange={(event) =>
                  setLanguage(event.currentTarget.value === "es" ? "es" : "en")
                }
              >
                <option value="en" lang="en">English</option>
                <option value="es" lang="es">Español</option>
              </select>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}

export default Navbar;
