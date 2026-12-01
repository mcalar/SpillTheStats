import { Link } from "react-router-dom";
import { BionicText } from "../components/BionicText";
import { useBionicText } from "../hooks/useBionicText";

export default function PrivacyPage() {
  const { isBionicActive } = useBionicText();

  return (
    <div className="container py-5 info-page">
      <section className="card">
        <h1 className="text-2xl mb-3">
          <BionicText isActive={isBionicActive} text="Política de Privacidad" />
        </h1>
        <p className="mb-4">
          <BionicText
            isActive={isBionicActive}
            text="SpillTheStats es un proyecto estudiantil desarrollado por estudiantes de la Universidad Nacional de Colombia. Esta página explica qué datos utiliza el servicio y para qué."
          />
        </p>

        <section className="mb-4">
          <h2 className="text-xl mb-2">
            <BionicText isActive={isBionicActive} text="Datos que utilizamos" />
          </h2>
          <ul>
            <li>
              <BionicText
                isActive={isBionicActive}
                text="El Riot ID que ingresas y el identificador de cuenta (PUUID) obtenido mediante los servicios de Riot Games."
              />
            </li>
            <li>
              <BionicText
                isActive={isBionicActive}
                text="Un resultado compacto del análisis y resúmenes de partidas, incluyendo métricas de juego, campeones, objetos y runas."
              />
            </li>
            <li>
              <BionicText
                isActive={isBionicActive}
                text="En el almacenamiento local de tu navegador: el último Riot ID utilizado y tus preferencias de accesibilidad, como tema, tamaño de texto y contraste."
              />
            </li>
          </ul>
          <p>
            <BionicText
              isActive={isBionicActive}
              text="No necesitas iniciar sesión y SpillTheStats no te pide ni almacena la contraseña de tu cuenta de Riot. El servicio guarda resúmenes compactos, no las respuestas completas de partidas."
            />
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-xl mb-2">
            <BionicText isActive={isBionicActive} text="Uso y almacenamiento" />
          </h2>
          <p>
            <BionicText
              isActive={isBionicActive}
              text="Consultamos la API de Riot Games para obtener partidas de la región LAN y generar el análisis. El resultado se guarda en Supabase para que puedas recuperarlo sin repetir la consulta en cada visita y para controlar el intervalo entre análisis."
            />
          </p>
          <p className="mb-0">
            <BionicText
              isActive={isBionicActive}
              text="Según el proceso informado por el equipo, los datos de jugadores se eliminan en la renovación mensual del sistema; el periodo esperado de conservación es de aproximadamente 30 días. El último Riot ID y las preferencias de accesibilidad permanecen en el almacenamiento local del navegador hasta que borres los datos del sitio."
            />
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-xl mb-2">
            <BionicText
              isActive={isBionicActive}
              text="Proveedores y registros técnicos"
            />
          </h2>
          <p>
            <BionicText
              isActive={isBionicActive}
              text="El servicio utiliza Riot Games para los datos del juego, Supabase para guardar análisis y Vercel para ejecutar la API. No integramos herramientas propias de analítica o seguimiento. Estos proveedores pueden procesar datos técnicos necesarios para operar sus servicios y aplicar sus propias políticas de privacidad y conservación; el equipo no controla sus plazos de retención de registros técnicos."
            />
          </p>
        </section>

        <section className="mb-4">
          <h2 className="text-xl mb-2">
            <BionicText
              isActive={isBionicActive}
              text="Tus solicitudes y contacto"
            />
          </h2>
          <p>
            <BionicText
              isActive={isBionicActive}
              text="Para consultar o solicitar la eliminación de información asociada a tu Riot ID, puedes escribirnos desde el enlace de contacto del pie de página. También puedes borrar el Riot ID guardado y las preferencias desde los datos del sitio en tu navegador."
            />
            {" "}
            <a href="#footer-contact">
              <BionicText isActive={isBionicActive} text="Ir al contacto" />
            </a>
          </p>
        </section>

        <p className="small text-muted">
          <BionicText
            isActive={isBionicActive}
            text="Riot Games y sus servicios son de terceros; SpillTheStats no solicita credenciales de Riot. El tratamiento de datos que realicen esos proveedores se rige también por sus propias políticas."
          />
        </p>
        <Link to="/" className="btn btn-outline rounded-pill align-self-start">
          <BionicText isActive={isBionicActive} text="Volver" />
        </Link>
      </section>
    </div>
  );
}
