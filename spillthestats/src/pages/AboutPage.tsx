import { Link } from "react-router-dom";
import { BionicText } from "../components/BionicText";
import { useBionicText } from "../hooks/useBionicText";
import emiPfp from "../assets/emi_pfp.png";
import joulezPfp from "../assets/joulez_pfp.png";

const developers = [
  {
    name: "Maria Fernanda Cala",
    image: emiPfp,
    role: "Frontend Dev",
    github: "https://github.com/mcalar",
    email: "mcalar@unal.edu.co",
  },
  {
    name: "Julian Ramirez",
    image: joulezPfp,
    role: "Backend Dev",
    github: "https://github.com/Jul1014",
    email: "julramirezdi@unal.edu.co",
  },
];

export default function AboutPage() {
  const { isBionicActive } = useBionicText();

  return (
    <div className="container py-5 info-page">
      <section className="card">
        <h1 className="text-2xl mb-3">
          <BionicText isActive={isBionicActive} text="Quiénes Somos" />
        </h1>
        <p className="mb-4">
          <BionicText
            isActive={isBionicActive}
            text="Somos CocoaTeaDevs, somos una pareja de developers apasionados por los videojuegos. SpillTheStats fue hecho como un proyecto de clase y se encuentra en desarrollo actualmente. Conócenos y contáctanos:"
          />
        </p>

        <div className="developer-grid mb-4">
          {developers.map((developer) => (
            <article className="developer-card" key={developer.name}>
              <img className="developer-avatar" src={developer.image} alt="" />
              <h2 className="text-xl mb-0">
                <BionicText
                  isActive={isBionicActive}
                  text={developer.name}
                />
              </h2>
              <span className="developer-role">
                <BionicText isActive={isBionicActive} text={developer.role} />
              </span>
              <div className="developer-links">
                <a
                  className="app-footer-social-link rounded-circle"
                  href={developer.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`GitHub de ${developer.name}`}
                  title={`GitHub de ${developer.name}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22" />
                  </svg>
                </a>
                <a
                  className="app-footer-social-link rounded-circle"
                  href={`mailto:${developer.email}`}
                  aria-label={`Escribir a ${developer.name}`}
                  title={`Escribir a ${developer.name}`}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                    focusable="false"
                  >
                    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
                    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
                  </svg>
                </a>
              </div>
            </article>
          ))}
        </div>

        <Link to="/" className="btn btn-outline rounded-pill align-self-start">
          <BionicText isActive={isBionicActive} text="Volver" />
        </Link>
      </section>
    </div>
  );
}
