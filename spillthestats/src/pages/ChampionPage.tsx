import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import type { RecommendedChampion } from "../../shared/analysis.types";
import { BionicText } from "../components/BionicText";
import { useBionicText } from "../hooks/useBionicText";
import { getSaved } from "../api/analysisClient";
import { translateAnalysisLabel } from "../utils/analysisLabels";

const LAST_RIOT_ID_KEY = "spillthestats:lastRiotId";

interface ChampionRouteState {
  champion?: RecommendedChampion;
  riotId?: string;
}

interface RecommendationImageProps {
  src: string;
  kind: "rune" | "item";
}

function RecommendationImage({ src, kind }: RecommendationImageProps) {
  const [unavailable, setUnavailable] = useState(false);
  const imageClassName =
    kind === "rune" ? "champion-rune-image" : "champion-item-image";

  if (unavailable) {
    return (
      <span className={`${imageClassName} champion-image-fallback`} aria-hidden="true">
        {kind === "rune" ? "✦" : "◆"}
      </span>
    );
  }

  return (
    <img
      className={imageClassName}
      src={src}
      alt=""
      loading="lazy"
      onError={() => setUnavailable(true)}
    />
  );
}

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "No se pudo cargar el campeón recomendado.";
}

export default function ChampionPage() {
  const { slug } = useParams<{ slug: string }>();
  const location = useLocation();
  const routeState = location.state as ChampionRouteState | null;
  const routeChampion = routeState?.champion;
  const stateChampion =
    routeChampion && routeChampion.id.toLowerCase() === slug?.toLowerCase()
      ? routeChampion
      : null;
  const riotId =
    routeState?.riotId ?? window.localStorage.getItem(LAST_RIOT_ID_KEY);
  const { isBionicActive } = useBionicText();
  const [savedLookup, setSavedLookup] = useState<{
    slug: string;
    champion: RecommendedChampion | null;
    errorMessage: string;
  } | null>(null);
  const currentLookup = savedLookup?.slug === slug ? savedLookup : null;
  const champion = stateChampion ?? currentLookup?.champion ?? null;
  const isLoading = !stateChampion && Boolean(riotId) && currentLookup === null;
  const errorMessage = currentLookup?.errorMessage ?? "";

  useEffect(() => {
    let isCurrent = true;
    if (stateChampion || !riotId || !slug) return;

    void getSaved(riotId)
      .then((savedAnalysis) => {
        if (!isCurrent) return;
        const savedChampion = savedAnalysis?.recommendations.find(
          (recommendation) => recommendation.id.toLowerCase() === slug.toLowerCase(),
        );
        setSavedLookup({
          slug,
          champion: savedChampion ?? null,
          errorMessage: "",
        });
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        setSavedLookup({
          slug,
          champion: null,
          errorMessage: getErrorMessage(error),
        });
      });

    return () => {
      isCurrent = false;
    };
  }, [riotId, slug, stateChampion]);

  const profileUrl = riotId
    ? `/profile?riotId=${encodeURIComponent(riotId)}`
    : "/profile";

  if (isLoading) {
    return (
      <div className="container py-5 champion-page-main">
        <section className="card champion-not-found" role="status" aria-busy="true">
          <p className="mb-0">
            <BionicText isActive={isBionicActive} text="Cargando campeón..." />
          </p>
        </section>
      </div>
    );
  }

  if (!champion) {
    return (
      <div className="container py-5 champion-page-main">
        <section className="card champion-not-found">
          <h1 className="text-xl mb-3">
            <BionicText isActive={isBionicActive} text="No encontramos ese campeón" />
          </h1>
          {errorMessage && (
            <p className="alert alert-danger" role="alert">
              <BionicText isActive={isBionicActive} text={errorMessage} />
            </p>
          )}
          <Link
            to={profileUrl}
            className="btn btn-primary rounded-pill align-self-start"
          >
            <BionicText isActive={isBionicActive} text="Volver al perfil" />
          </Link>
        </section>
      </div>
    );
  }

  return (
    <div className="container py-5 champion-page-main">
      <Link
        to={profileUrl}
        className="btn btn-outline-secondary rounded-pill champion-back-link"
      >
        <BionicText isActive={isBionicActive} text="Volver al perfil" />
      </Link>

      <section className="card champion-overview" aria-labelledby="champion-title">
        <img
          className="champion-profile-image"
          src={champion.splashUrl || champion.imageUrl}
          alt={`Retrato de ${champion.name}`}
        />
        <div className="champion-overview-content">
          <h1 className="champion-page-title" id="champion-title">
            <BionicText isActive={isBionicActive} text={champion.name} />
          </h1>
          <p className="champion-page-description">
            <BionicText isActive={isBionicActive} text={champion.description} />
          </p>
          <div
            className="champion-page-tags"
            aria-label={`Etiquetas de ${champion.name}`}
          >
            {champion.tags.map((tag) => (
              <span className="profile-tag" key={tag.key}>
                <BionicText
                  isActive={isBionicActive}
                  text={translateAnalysisLabel(tag.key, tag.label)}
                />
              </span>
            ))}
          </div>
        </div>
      </section>

      <section className="card champion-build-section" aria-labelledby="recommended-runes">
        <h2 className="text-xl mb-4" id="recommended-runes">
          <BionicText isActive={isBionicActive} text="Runas recomendadas" />
        </h2>
        <div className="champion-recommendation-list">
          {champion.runes.map((rune) => (
            <figure className="champion-recommendation" key={rune.id}>
              <RecommendationImage src={rune.imageUrl} kind="rune" />
              <figcaption>
                <BionicText isActive={isBionicActive} text={rune.name} />
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {champion.items.length > 0 && (
        <section
          className="card champion-build-section"
          aria-labelledby="recommended-items"
        >
          <h2 className="text-xl mb-4" id="recommended-items">
            <BionicText isActive={isBionicActive} text="Ítems recomendados" />
          </h2>
          <div className="champion-recommendation-list">
            {champion.items.map((recommendedItem) => (
              <figure className="champion-recommendation" key={recommendedItem.id}>
                <RecommendationImage src={recommendedItem.imageUrl} kind="item" />
                <figcaption>
                  <BionicText isActive={isBionicActive} text={recommendedItem.name} />
                </figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
