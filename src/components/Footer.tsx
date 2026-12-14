import { Link } from "react-router";
import logo from "../assets/logo.png";
import "../styles/Footer.css";

function Footer() {
  return (
    <footer className="footer" id="contact">
      <div className="container footer-container">
        <img src={logo} alt="SW Contractor LLC" />

        <div>
          <h3>Quick Links</h3>

          <ul>
            <li>
              <Link to="/">Home</Link>
            </li>
            <li>
              <Link to="/about">About</Link>
            </li>
            <li>
              <Link to="/#services">Services</Link>
            </li>
            <li>
              <Link to="/#gallery">Gallery</Link>
            </li>
            <li>
              <Link to="/#contact">Contact</Link>
            </li>
          </ul>
        </div>

        <div>
          <h3>Contact Us</h3>
          <a href="tel:+12156092154">215-609-2154</a>
          <p>Philadelphia & Central Pennsylvania</p>
        </div>
      </div>

      <div className="footer-bottom">
        © {new Date().getFullYear()} SW Contractor LLC. All rights reserved.
      </div>
    </footer>
  );
}

export default Footer;
