import { useState } from "react";
import type { FormEvent } from "react";
import { services } from "../data/services";
import "../styles/Contact.css";

export default function Contact() {
  const [showDeliveryNotice, setShowDeliveryNotice] = useState(false);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setShowDeliveryNotice(true);
  }

  return (
    <main className="contact-page">
      <header className="contact-banner">
        <div className="container">
          <h1>Contact Us</h1>
          <p>Ask a question or request a free roofing estimate.</p>
        </div>
      </header>

      <section className="contact-section" aria-labelledby="contact-title">
        <div className="container contact-layout">
          <div className="contact-info">
            <h2 id="contact-title">Let’s Talk About Your Roof</h2>
            <p>
              Tell us what you need help with, whether it’s a leak, a roof
              replacement, or a gutter repair.
            </p>
            <a className="btn" href="tel:+12156092154">
              Call 215-609-2154
            </a>
            <p>Serving Philadelphia and Central Pennsylvania.</p>
          </div>

          <form className="contact-form" onSubmit={handleSubmit}>
            <h2>Request an Estimate</h2>
            <p>
              Online delivery is being set up. For an estimate, please call us.
            </p>

            <label>
              Full name (required)
              <input name="name" autoComplete="name" required />
            </label>

            <div className="contact-form-row">
              <label>
                Email (required)
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  required
                />
              </label>

              <label>
                Phone (optional)
                <input type="tel" name="phone" autoComplete="tel" />
              </label>
            </div>

            <label>
              Service
              <select name="service" defaultValue="">
                <option value="">Select a service or leave blank</option>
                {services.map((service) => (
                  <option key={service.id} value={service.id}>
                    {service.title}
                  </option>
                ))}
                <option value="other">Other or general question</option>
              </select>
            </label>

            <label>
              Project details (required)
              <textarea
                name="message"
                rows={5}
                required
                placeholder="Tell us about the work and include your town or ZIP code."
              />
            </label>

            <button type="submit" className="btn">
              Check Request
            </button>

            <div role="status">
              {showDeliveryNotice && (
                <p className="contact-status">
                  Your request hasn’t been sent. Please call{" "}
                  <a href="tel:+12156092154">215-609-2154</a> to request an
                  estimate.
                </p>
              )}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}
