import "../styles/Hero.css";
import { Link } from "react-router";

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <h1>SW Contractor LLC</h1>

        <p>Quality roofing services for your home and business.</p>

        <div className="hero-buttons">
          <Link to="/contact" className="btn">
            Free Estimate
          </Link>

          <a href="tel:+12156092154" className="btn">
            Contact
          </a>
        </div>
      </div>
    </section>
  );
}

export default Hero;
