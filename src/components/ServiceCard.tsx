import { Link } from "react-router";
import type { RoofingService } from "../data/services";

interface ServiceCardProps {
  service: RoofingService;
}

function ServiceCard({ service }: ServiceCardProps) {
  return (
    <article className="roofing-service-card" id={service.id}>
      <div className="service-image-placeholder">
        <span>{service.title}</span>
      </div>

      <div className="service-card-content">
        <h2>{service.title}</h2>

        <p>{service.description}</p>

        <Link to="/#contact" className="btn">
          Request Estimate
        </Link>
      </div>
    </article>
  );
}

export default ServiceCard;
