import { useLanguage } from "../i18n/language";
import { Link } from "react-router";
import type { RoofingService } from "../data/services";

interface ServiceCardProps {
  service: RoofingService;
}

function ServiceCard({ service }: ServiceCardProps) {
  const { t } = useLanguage();
  return (
    <article className="roofing-service-card" id={service.id}>
      <div className="service-image-placeholder">
        <span>{t(service.title)}</span>
      </div>

      <div className="service-card-content">
        <h2>{t(service.title)}</h2>

        <p>{t(service.description)}</p>

        <Link to="/contact" className="btn">
          {t("Request Estimate")}
        </Link>
      </div>
    </article>
  );
}

export default ServiceCard;
