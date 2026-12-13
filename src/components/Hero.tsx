import "../styles/Hero.css";

function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-content">
        <h1>SW Contractor LLC</h1>

        <p>Quality roofing services for your home and business.</p>

        <div className="hero-buttons">
          <a href="#contact" className="btn">
            Free Estimate
          </a>

          <a href="tel:+12156092154" className="btn">
            Contact
          </a>
        </div>
      </div>
    </section>
  );
}

export default Hero;
