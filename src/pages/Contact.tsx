import { useState } from "react";
import type { FormEvent } from "react";
import { services } from "../data/services";
import "../styles/Contact.css";

const formId = import.meta.env.VITE_FORMSPREE_FORM_ID?.trim() ?? "";
const formEndpoint = /^[a-zA-Z0-9]+$/.test(formId)
  ? `https://formspree.io/f/${formId}`
  : null;

export default function Contact() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formEndpoint || status === "sending") return;

    const form = event.currentTarget;
    const body = new FormData(form);
    setStatus("sending");

    try {
      const response = await fetch(formEndpoint, {
        method: "POST",
        headers: { Accept: "application/json" },
        body,
        signal: AbortSignal.timeout(15000),
      });

      if (!response.ok) {
        setStatus("error");
        return;
      }

      form.reset();
      setStatus("sent");
    } catch {
      setStatus("error");
    }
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

          {formEndpoint ? (
            <form className="contact-form" onSubmit={handleSubmit}>
              <h2>Request an Estimate</h2>
              <p>Share your contact details and a short description of the job.</p>
              <fieldset disabled={status === "sending"}>
                <legend className="contact-sr-only">Estimate request details</legend>
                <label>
                  Full name (required)
                  <input name="name" autoComplete="name" maxLength={120} required />
                </label>

                <div className="contact-form-row">
                  <label>
                    Email (required)
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      maxLength={254}
                      required
                    />
                  </label>

                  <label>
                    Phone (optional)
                    <input type="tel" name="phone" autoComplete="tel" maxLength={40} />
                  </label>
                </div>

                <label>
                  Service
                  <select name="service" defaultValue="">
                    <option value="">Select a service or leave blank</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.title}>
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
                    maxLength={2000}
                    required
                    placeholder="Tell us about the work and include your town or ZIP code."
                  />
                </label>

                <button type="submit" className="btn">
                  {status === "sending" ? "Sending…" : "Send Request"}
                </button>
              </fieldset>

              <div role="status">
                {status === "sent" && (
                  <p>Thanks. Your estimate request was submitted.</p>
                )}
                {status === "error" && (
                  <p className="contact-status">
                    We couldn’t confirm delivery. Your details are still here.
                    Try again or call <a href="tel:+12156092154">215-609-2154</a>.
                  </p>
                )}
              </div>
            </form>
          ) : (
            <aside className="contact-form">
              <h2>Request an Estimate</h2>
              <p>Please call to request a free estimate.</p>
              <a className="btn" href="tel:+12156092154">Call 215-609-2154</a>
            </aside>
          )}
        </div>
      </section>
    </main>
  );
}
