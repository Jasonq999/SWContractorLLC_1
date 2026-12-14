import { Link } from "react-router";
import logo from "../assets/logo.png";
import "../styles/About.css";

const coreValues = [
  {
    title: "Integrity",
    description:
      "We believe in honesty and transparency in every project we undertake.",
  },
  {
    title: "Quality",
    description:
      "We focus on quality materials, workmanship, and attention to detail.",
  },
  {
    title: "Customer Focus",
    description:
      "We listen to our customers and work closely with them throughout every project.",
  },
  {
    title: "Reliability",
    description:
      "We value punctuality, dependability, and clear communication.",
  },
  {
    title: "Family-Oriented",
    description:
      "As a family-owned business, we treat every customer with care and respect.",
  },
  {
    title: "Community Commitment",
    description:
      "We take pride in serving our local communities throughout Pennsylvania.",
  },
];

function About() {
  return (
    <main className="about-page">
      <section className="about-banner">
        <h1>About Us</h1>
        <p>Quality workmanship. Family values.</p>
      </section>

      <section className="about-section">
        <div className="container">
          <h2>Who We Are</h2>

          <p>
            Founded in 2018, SW Contractor LLC is a family-owned roofing
            business built on hard work, trust, and dedication.
          </p>

          <p>
            We provide roofing and gutter services to homeowners and businesses
            throughout Philadelphia and Central Pennsylvania. Our goal is to
            deliver reliable solutions that meet the needs of each customer.
          </p>
        </div>
      </section>

      <section className="about-section mission-section">
        <div className="container">
          <h2>Our Mission</h2>

          <p>
            Our mission is to provide quality roofing services that protect our
            customers' homes and businesses. We strive to build lasting
            relationships through dependable service, honest communication, and
            quality workmanship.
          </p>
        </div>
      </section>

      <section className="about-section">
        <div className="container">
          <h2>Our Core Values</h2>

          <div className="values-grid">
            {coreValues.map((value) => (
              <article className="value-card" key={value.title}>
                <h3>{value.title}</h3>
                <p>{value.description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="about-cta">
        <div className="container">
          <img src={logo} alt="SW Contractor LLC" />

          <h2>Protect What Matters Most</h2>

          <p>Let us help you with your next roofing project.</p>

          <Link to="/#contact" className="btn">
            Schedule Free Estimate
          </Link>
        </div>
      </section>
    </main>
  );
}

export default About;
