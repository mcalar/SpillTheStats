import { Link } from "react-router-dom";
import { BionicText } from "../components/BionicText";
import { useBionicText } from "../hooks/useBionicText";

const questions = [
  {
    question: "¿Qué hace SpillTheStats?",
    answer:
      "Analiza partidas clasificatorias Solo/Dúo de la región LAN para resumir tendencias de estilo de juego y recomendar campeones afines. Las recomendaciones son orientativas y no garantizan resultados en futuras partidas.",
  },
  {
    question: "¿Qué necesito para consultar mi perfil?",
    answer:
      "Solo necesitas tu Riot ID, con el formato Nombre#ETIQUETA. No necesitas crear una cuenta ni compartir tu contraseña.",
  },
  {
    question: "¿Qué partidas se tienen en cuenta?",
    answer:
      "El sistema consulta partidas recientes de Solo/Dúo clasificatorias en LAN. Puede analizar hasta 20 partidas y omite las que no cumplen los criterios del análisis.",
  },
  {
    question: "¿Cómo se calculan las recomendaciones?",
    answer:
      "Se resumen métricas de las partidas, como daño, control de masas, visión, farmeo y participación en equipo. Con esas tendencias se generan etiquetas y una selección de campeones.",
  },
  {
    question: "¿Por qué no aparece mi análisis o no se puede actualizar?",
    answer:
      "Comprueba que el Riot ID y su etiqueta estén escritos correctamente y que existan partidas elegibles. Si ya hay un análisis reciente, puede aparecer un contador de espera antes de permitir otro.",
  },
  {
    question: "¿Se guarda información sobre mi perfil?",
    answer:
      "Sí. Para recuperar el análisis, el servicio conserva el Riot ID, un identificador de Riot y un resumen compacto del resultado y de las partidas. El equipo indica que estos datos se eliminan durante la renovación mensual, aproximadamente cada 30 días. El navegador también recuerda el último Riot ID y tus preferencias de accesibilidad. Consulta la Política de Privacidad para más detalles.",
  },
];

export default function FAQPage() {
  const { isBionicActive } = useBionicText();

  return (
    <div className="container py-5 info-page">
      <section className="card">
        <h1 className="text-2xl mb-3">
          <BionicText isActive={isBionicActive} text="Preguntas frecuentes" />
        </h1>
        <p className="mb-4">
          <BionicText
            isActive={isBionicActive}
            text="Información sobre los análisis, los datos utilizados y el funcionamiento de SpillTheStats."
          />
        </p>

        {questions.map(({ question, answer }) => (
          <article className="mb-4" key={question}>
            <h2 className="text-xl mb-2">
              <BionicText isActive={isBionicActive} text={question} />
            </h2>
            <p className="mb-0">
              <BionicText isActive={isBionicActive} text={answer} />
            </p>
          </article>
        ))}

        <p>
          <BionicText
            isActive={isBionicActive}
            text="Para saber qué datos se procesan y cómo se conservan, revisa nuestra"
          />{" "}
          <Link to="/privacy">
            <BionicText
              isActive={isBionicActive}
              text="Política de Privacidad"
            />
          </Link>
        </p>
        <Link to="/" className="btn btn-outline rounded-pill align-self-start">
          <BionicText isActive={isBionicActive} text="Volver" />
        </Link>
      </section>
    </div>
  );
}
