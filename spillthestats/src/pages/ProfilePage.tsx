import { useEffect, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import type {
  AnalysisResponse,
  ErrorCode,
  RecommendedChampion,
} from "../../shared/analysis.types";
import { BionicText } from "../components/BionicText";
import { useBionicText } from "../hooks/useBionicText";
import manolitoProfileImage from "../assets/manolito-pfp.jpg";
import { analyze, AnalysisApiError, getSaved } from "../api/analysisClient";
import { parseRiotId } from "../../shared/riotId";
import { translateAnalysisLabel } from "../utils/analysisLabels";
import { normalizeRiotId } from "../utils/riotId";

const loadingTips = [
  "Estamos revisando tus partidas clasificatorias.",
  "Estamos calculando tus etiquetas de estilo de juego.",
  "Estamos buscando campeones que encajen contigo.",
];

const apiErrorMessages: Record<ErrorCode, string> = {
  INVALID_RIOT_ID: "Ingresa un Riot ID válido en el formato Nombre#ETIQUETA.",
  RIOT_ID_NOT_FOUND: "No encontramos ese Riot ID. Revisa el nombre y la etiqueta.",
  NO_RANKED_GAMES: "No encontramos partidas clasificatorias Solo/Dúo elegibles.",
  NOT_ANALYZED: "Todavía no hay un análisis guardado para este Riot ID.",
  COOLDOWN: "Espera antes de volver a realizar el análisis.",
  RIOT_RATE_LIMIT: "Riot está recibiendo demasiadas solicitudes. Inténtalo pronto.",
  RIOT_KEY_INVALID: "El servicio de Riot no está disponible temporalmente.",
  RIOT_UNAVAILABLE: "El servicio de Riot no está disponible temporalmente.",
  METHOD_NOT_ALLOWED: "No se pudo completar la solicitud.",
  INTERNAL: "Ocurrió un error inesperado. Inténtalo de nuevo más tarde.",
};

interface ProfilePageProps {
  riotId: string;
  onRiotIdChange: (riotId: string) => void;
}

function getErrorMessage(error: unknown): string {
  if (error instanceof AnalysisApiError) {
    return apiErrorMessages[error.code] ?? error.message;
  }
  if (error instanceof Error) return error.message;
  return "Ocurrió un error inesperado. Inténtalo de nuevo más tarde.";
}

function getCooldownUntil(result: AnalysisResponse | null): number {
  if (!result) return 0;
  const timestamp = Date.parse(result.meta.nextAllowedAt);
  return Number.isNaN(timestamp) ? 0 : timestamp;
}

export default function ProfilePage({ riotId, onRiotIdChange }: ProfilePageProps) {
  const { isBionicActive } = useBionicText();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const queryRiotId = parseRiotId(searchParams.get("riotId") ?? "");
  const activeRiotId = queryRiotId
    ? `${queryRiotId.gameName}#${queryRiotId.tagLine}`
    : riotId;
  const activeGameName = parseRiotId(activeRiotId)?.gameName ?? "Perfil de jugador";

  const [savedLookup, setSavedLookup] = useState<{
    riotId: string;
    result: AnalysisResponse | null;
  } | null>(null);
  const [analysisResult, setAnalysisResult] = useState<{
    riotId: string;
    result: AnalysisResponse;
  } | null>(null);
  const [apiError, setApiError] = useState<{
    riotId: string;
    message: string;
  } | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [loadingTipIndex, setLoadingTipIndex] = useState(0);
  const [isEditingRiotId, setIsEditingRiotId] = useState(false);
  const [riotIdDraft, setRiotIdDraft] = useState(activeRiotId);
  const [riotIdError, setRiotIdError] = useState("");
  const [retryCooldown, setRetryCooldown] = useState<{
    riotId: string;
    until: number;
  } | null>(null);
  const [now, setNow] = useState(() => Date.now());
  const [hoveredChampion, setHoveredChampion] = useState<string | null>(null);
  const [focusedChampion, setFocusedChampion] = useState<string | null>(null);
  const activeChampion = hoveredChampion ?? focusedChampion;

  const analysis =
    analysisResult?.riotId === activeRiotId
      ? analysisResult.result
      : savedLookup?.riotId === activeRiotId
        ? savedLookup.result
        : null;
  const isLoadingSaved =
    Boolean(activeRiotId) &&
    savedLookup?.riotId !== activeRiotId &&
    analysisResult?.riotId !== activeRiotId;
  const errorMessage =
    apiError?.riotId === activeRiotId ? apiError.message : "";

  useEffect(() => {
    let isCurrent = true;
    if (!activeRiotId) return;

    onRiotIdChange(activeRiotId);
    void getSaved(activeRiotId)
      .then((savedAnalysis) => {
        if (!isCurrent) return;
        setSavedLookup({ riotId: activeRiotId, result: savedAnalysis });
        setApiError(null);
        if (savedAnalysis) {
          setRetryCooldown({
            riotId: activeRiotId,
            until: getCooldownUntil(savedAnalysis),
          });
        }
      })
      .catch((error: unknown) => {
        if (!isCurrent) return;
        setSavedLookup({ riotId: activeRiotId, result: null });
        setApiError({
          riotId: activeRiotId,
          message: getErrorMessage(error),
        });
      });

    return () => {
      isCurrent = false;
    };
  }, [activeRiotId, onRiotIdChange]);

  useEffect(() => {
    if (!isAnalyzing) return;

    const intervalId = window.setInterval(() => {
      setLoadingTipIndex((current) => (current + 1) % loadingTips.length);
    }, 5000);
    return () => window.clearInterval(intervalId);
  }, [isAnalyzing]);

  const cooldownUntil = Math.max(
    getCooldownUntil(analysis),
    retryCooldown?.riotId === activeRiotId ? retryCooldown.until : 0,
  );
  useEffect(() => {
    if (cooldownUntil <= Date.now()) return;

    const intervalId = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(intervalId);
  }, [cooldownUntil]);

  const cooldownSecondsRemaining = Math.max(
    0,
    Math.ceil((cooldownUntil - now) / 1000),
  );

  const saveRiotId = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const normalizedRiotId = normalizeRiotId(riotIdDraft);
    if (!normalizedRiotId) {
      setRiotIdError("Ingresa un Riot ID válido en el formato Nombre#ETIQUETA.");
      return;
    }

    onRiotIdChange(normalizedRiotId);
    navigate(`/profile?riotId=${encodeURIComponent(normalizedRiotId)}`, {
      replace: true,
    });
    setRiotIdDraft(normalizedRiotId);
    setRiotIdError("");
    setIsEditingRiotId(false);
  };

  const cancelRiotIdEdit = () => {
    setRiotIdDraft(activeRiotId);
    setRiotIdError("");
    setIsEditingRiotId(false);
  };

  const runAnalysis = async (remake: boolean) => {
    if (!parseRiotId(activeRiotId)) {
      setApiError({
        riotId: activeRiotId,
        message: apiErrorMessages.INVALID_RIOT_ID,
      });
      return;
    }

    setLoadingTipIndex(0);
    setIsAnalyzing(true);
    setApiError(null);
    try {
      const result = await analyze(activeRiotId, remake);
      setAnalysisResult({ riotId: activeRiotId, result });
      setRetryCooldown({
        riotId: activeRiotId,
        until: getCooldownUntil(result),
      });
    } catch (error) {
      setApiError({
        riotId: activeRiotId,
        message: getErrorMessage(error),
      });
      if (
        error instanceof AnalysisApiError &&
        error.code === "COOLDOWN" &&
        error.retryAfterSeconds !== undefined
      ) {
        const until = Date.now() + error.retryAfterSeconds * 1000;
        setRetryCooldown({ riotId: activeRiotId, until });
        setNow(Date.now());
      }
    } finally {
      setIsAnalyzing(false);
    }
  };

  if (isAnalyzing) {
    return (
      <div className="container py-5 profile-main">
        <section
          className="card profile-analysis-loading"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          <span className="profile-analysis-spinner" aria-hidden="true" />
          <h1 className="text-xl mb-2">
            <BionicText isActive={isBionicActive} text="Analizando tu perfil" />
          </h1>
          <p className="mb-0">
            <BionicText isActive={isBionicActive} text={loadingTips[loadingTipIndex]} />
          </p>
        </section>
      </div>
    );
  }

  return (
    <div className="container py-5 profile-main">
      <section className="card mb-4 profile-summary" aria-label="Perfil">
        <div className="profile-summary-layout">
          <img
            src={analysis?.profile.profileIconUrl ?? manolitoProfileImage}
            className="profile-avatar flex-shrink-0"
            alt=""
          />

          <div className="profile-info">
            <h1 className="profile-name mb-1">
              <BionicText
                isActive={isBionicActive}
                text={analysis?.profile.gameName ?? activeGameName}
              />
            </h1>
            <p className="text-sm profile-muted mb-0">
              <BionicText
                isActive={isBionicActive}
                text={analysis?.profile.riotId ?? activeRiotId}
              />
            </p>

            {isEditingRiotId ? (
              <form className="profile-riot-id-form" onSubmit={saveRiotId} noValidate>
                <label className="form-label mb-1" htmlFor="profile-riot-id">
                  <BionicText isActive={isBionicActive} text="Riot ID" />
                </label>
                <div className="profile-riot-id-controls">
                  <input
                    className="form-control"
                    id="profile-riot-id"
                    name="riotId"
                    type="text"
                    autoComplete="off"
                    maxLength={22}
                    value={riotIdDraft}
                    aria-invalid={riotIdError ? true : undefined}
                    aria-describedby={
                      riotIdError ? "profile-riot-id-error" : "profile-riot-id-hint"
                    }
                    onChange={(event) => {
                      setRiotIdDraft(event.target.value);
                      setRiotIdError("");
                    }}
                  />
                  <button className="btn btn-primary" type="submit">
                    <BionicText isActive={isBionicActive} text="Guardar" />
                  </button>
                  <button
                    className="btn btn-outline-secondary"
                    type="button"
                    onClick={cancelRiotIdEdit}
                  >
                    <BionicText isActive={isBionicActive} text="Cancelar" />
                  </button>
                </div>
                {riotIdError ? (
                  <p
                    className="profile-riot-id-message"
                    id="profile-riot-id-error"
                    role="alert"
                  >
                    <BionicText isActive={isBionicActive} text={riotIdError} />
                  </p>
                ) : (
                  <p className="profile-riot-id-message" id="profile-riot-id-hint">
                    <BionicText
                      isActive={isBionicActive}
                      text="Nombre de 1 a 16 caracteres y etiqueta de 1 a 5 caracteres."
                    />
                  </p>
                )}
              </form>
            ) : (
              <button
                className="btn btn-primary profile-riot-id-trigger"
                type="button"
                onClick={() => {
                  setRiotIdDraft(activeRiotId);
                  setIsEditingRiotId(true);
                }}
              >
                <BionicText isActive={isBionicActive} text="Cambiar Riot ID" />
              </button>
            )}
          </div>
        </div>

        {analysis && analysis.playstyle.tags.length > 0 && (
          <div className="profile-tags" aria-label="Etiquetas del perfil">
            {analysis.playstyle.tags.map((tag) => (
              <span className="profile-tag" key={tag.key}>
                <BionicText
                  isActive={isBionicActive}
                  text={translateAnalysisLabel(tag.key, tag.label)}
                />
              </span>
            ))}
          </div>
        )}
      </section>

      {errorMessage && (
        <div className="alert alert-danger" role="alert">
          <BionicText isActive={isBionicActive} text={errorMessage} />
        </div>
      )}

      {analysis?.warning.inconclusive && analysis.warning.message && (
        <div className="alert alert-warning" role="status">
          <BionicText
            isActive={isBionicActive}
            text={analysis.warning.message}
          />
        </div>
      )}

      {analysis ? (
        <>
          <section
            className={`card mb-4 profile-champions${activeChampion ? " profile-champions-open" : ""}`}
          >
            <h2 className="text-xl mb-4">
              <BionicText isActive={isBionicActive} text="Campeones Afines" />
            </h2>
            <div className="profile-champion-grid">
              {analysis.recommendations.map((champion: RecommendedChampion) => (
                <div
                  className={`profile-champion${activeChampion === champion.id ? " profile-champion-open" : ""}`}
                  key={champion.id}
                  data-champion={champion.id.toLowerCase()}
                  onMouseEnter={() => setHoveredChampion(champion.id)}
                  onMouseLeave={() => setHoveredChampion(null)}
                >
                  <button
                    className="profile-champion-trigger"
                    id={`champion-trigger-${champion.id}`}
                    type="button"
                    aria-expanded={activeChampion === champion.id}
                    aria-controls={
                      activeChampion === champion.id
                        ? `champion-details-${champion.id}`
                        : undefined
                    }
                    onFocus={() => setFocusedChampion(champion.id)}
                    onBlur={() => setFocusedChampion(null)}
                    onClick={() =>
                      navigate(`/champion/${champion.id.toLowerCase()}`, {
                        state: {
                          champion,
                          riotId: analysis.profile.riotId,
                        },
                      })
                    }
                  >
                    <img
                      className="profile-champion-image"
                      src={champion.imageUrl}
                      alt=""
                    />
                    <span className="profile-champion-name">
                      <BionicText isActive={isBionicActive} text={champion.name} />
                    </span>
                  </button>
                  {activeChampion === champion.id && (
                    <div
                      className="profile-champion-details"
                      id={`champion-details-${champion.id}`}
                      role="region"
                      aria-labelledby={`champion-trigger-${champion.id}`}
                    >
                      <h3 className="profile-champion-details-name">
                        <BionicText isActive={isBionicActive} text={champion.name} />
                      </h3>
                      <p className="profile-champion-description">
                        <BionicText isActive={isBionicActive} text={champion.description} />
                      </p>
                      <div className="profile-champion-tags">
                        {champion.tags.map((tag) => (
                          <span className="profile-champion-tag" key={tag.key}>
                            <BionicText
                              isActive={isBionicActive}
                              text={translateAnalysisLabel(tag.key, tag.label)}
                            />
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </section>
          <p className="profile-analysis-complete" role="status">
            <BionicText isActive={isBionicActive} text="Análisis completado." />
          </p>
          <button
            className="btn btn-primary rounded-pill profile-recalculate"
            type="button"
            disabled={isLoadingSaved || cooldownSecondsRemaining > 0}
            onClick={() => void runAnalysis(true)}
          >
            <BionicText
              isActive={isBionicActive}
              text={
                cooldownSecondsRemaining > 0
                  ? `Recalcular en ${cooldownSecondsRemaining}s`
                  : "Recalcular recomendaciones"
              }
            />
          </button>
        </>
      ) : (
        <section className="card profile-analysis-action">
          <p className="mb-3">
            <BionicText
              isActive={isBionicActive}
              text="Descubre qué campeones y etiquetas se adaptan mejor a tu estilo."
            />
          </p>
          <button
            className="btn btn-primary rounded-pill"
            type="button"
            disabled={isLoadingSaved}
            onClick={() => void runAnalysis(false)}
          >
            <BionicText
              isActive={isBionicActive}
              text={isLoadingSaved ? "Buscando análisis guardado..." : "Realizar análisis"}
            />
          </button>
        </section>
      )}
    </div>
  );
}
