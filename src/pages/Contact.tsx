import { useLanguage } from "../i18n/language";
import { useState } from "react";
import type { FormEvent } from "react";
import { services } from "../data/services";
import "../styles/Contact.css";

const formId = import.meta.env.VITE_FORMSPREE_FORM_ID?.trim() ?? "";
const formEndpoint = /^[a-zA-Z0-9]+$/.test(formId)
  ? `https://formspree.io/f/${formId}`
  : null;

export default function Contact() {
  const { t } = useLanguage();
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
          <h1>{t("Contact Us")}</h1>
          <p>{t("Ask a question or request a free roofing estimate.")}</p>
        </div>
      </header>

      <section className="contact-section" aria-labelledby="contact-title">
        <div className="container contact-layout">
          <div className="contact-info">
            <h2 id="contact-title">{t("Let’s Talk About Your Roof")}</h2>
            <p>
              {t("Tell us what you need help with, whether it’s a leak, a roof replacement, or a gutter repair.")}
            </p>
            <a className="btn" href="tel:+12156092154">
              {t("Call 215-609-2154")}
            </a>
            <p>{t("Serving Philadelphia and Central Pennsylvania.")}</p>
          </div>

          {formEndpoint ? (
            <form className="contact-form" onSubmit={handleSubmit}>
              <h2>{t("Request an Estimate")}</h2>
              <p>{t("Share your contact details and a short description of the job.")}</p>
              <fieldset disabled={status === "sending"}>
                <legend className="contact-sr-only">{t("Estimate request details")}</legend>
                <label>
                  {t("Full name (required)")}
                  <input name="name" autoComplete="name" maxLength={120} required />
                </label>

                <div className="contact-form-row">
                  <label>
                    {t("Email (required)")}
                    <input
                      type="email"
                      name="email"
                      autoComplete="email"
                      maxLength={254}
                      required
                    />
                  </label>

                  <label>
                    {t("Phone (optional)")}
                    <input type="tel" name="phone" autoComplete="tel" maxLength={40} />
                  </label>
                </div>

                <label>
                  {t("Service")}
                  <select name="service" defaultValue="">
                    <option value="">{t("Select a service or leave blank")}</option>
                    {services.map((service) => (
                      <option key={service.id} value={service.title}>
                        {t(service.title)}
                      </option>
                    ))}
                    <option value="other">{t("Other or general question")}</option>
                  </select>
                </label>

                <label>
                  {t("Project details (required)")}
                  <textarea
                    name="message"
                    rows={5}
                    maxLength={2000}
                    required
                    placeholder={t("Tell us about the work and include your town or ZIP code.")}
                  />
                </label>

                <button type="submit" className="btn">
                  {status === "sending" ? t("Sending…") : t("Send Request")}
                </button>
              </fieldset>

              <div role="status">
                {status === "sent" && (
                  <p>{t("Thanks. Your estimate request was submitted.")}</p>
                )}
                {status === "error" && (
                  <p className="contact-status">
                    {t("We couldn’t confirm delivery. Your details are still here. Try again or call")}{" "}<a href="tel:+12156092154">215-609-2154</a>.
                  </p>
                )}
              </div>
            </form>
          ) : (
            <aside className="contact-form">
              <h2>{t("Request an Estimate")}</h2>
              <p>{t("Please call to request a free estimate.")}</p>
              <a className="btn" href="tel:+12156092154">{t("Call 215-609-2154")}</a>
            </aside>
          )}
        </div>
      </section>
    </main>
  );
}
