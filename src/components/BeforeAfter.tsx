import { useLanguage } from "../i18n/language";
import { useState } from "react";
import type { ProjectComparison } from "../data/projects";

export default function BeforeAfter({ before, after }: ProjectComparison) {
  const { t } = useLanguage();
  const [beforePercent, setBeforePercent] = useState(50);

  return (
    <div className="project-comparison">
      <div className="project-comparison-images">
        <img src={after.src} alt={t(after.alt)} loading="lazy" />
        <img
          className="project-comparison-before"
          src={before.src}
          alt={t(before.alt)}
          loading="lazy"
          style={{ clipPath: `inset(0 ${100 - beforePercent}% 0 0)` }}
        />
        <span className="project-comparison-label">{t("Before")}</span>
        <span className="project-comparison-label">{t("After")}</span>
        <span
          className="project-comparison-line"
          style={{ left: `${beforePercent}%` }}
          aria-hidden="true"
        />
      </div>
      <label>
        {t("Adjust before and after comparison")}
        <input
          type="range"
          min={0}
          max={100}
          value={beforePercent}
          aria-valuetext={t("{before}% before, {after}% after", { before: beforePercent, after: 100 - beforePercent })}
          onChange={(event) => setBeforePercent(event.currentTarget.valueAsNumber)}
        />
      </label>
    </div>
  );
}
