import React, { useState, type FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { BionicText } from '../components/BionicText';
import { UiIcon } from '../components/UiIcon';
import { useBionicText } from '../hooks/useBionicText';
import { parseRiotId } from '../../shared/riotId';

const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const [riotId, setRiotId] = useState('');
  const [error, setError] = useState('');
  const { isBionicActive } = useBionicText();

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedRiotId = parseRiotId(riotId);

    if (!parsedRiotId) {
      setError('Ingresa un Riot ID válido con el formato Nombre#TAG.');
      return;
    }

    const normalizedRiotId = `${parsedRiotId.gameName}#${parsedRiotId.tagLine}`;
    navigate(`/profile?riotId=${encodeURIComponent(normalizedRiotId)}`);
  };

  return (
    <div className="d-flex w-100 align-items-center justify-content-center bg-background px-3 py-4">
      <div className="mx-auto login-card-container">
        <div className="card shadow-lg login-card">
          <div className="card-body p-4 p-md-5">
            <div className="text-center mb-4">
              <span
                className="d-inline-flex align-items-center justify-content-center"
                style={{
                  width: '48px',
                  height: '48px',
                  backgroundColor: 'var(--color-indigo-velvet)',
                  color: 'var(--color-mist)',
                  borderRadius: 'var(--radius-full)',
                }}
                aria-hidden="true"
              >
                <UiIcon name="user" size={28} />
              </span>
              <h1 className="h3 h-md-2 fw-bold mt-4 mb-2 text-display">
                <BionicText isActive={isBionicActive} text="Consulta tu perfil de Riot" />
              </h1>
              <p className="text-sm text-muted mb-0">
                <BionicText
                  isActive={isBionicActive}
                  text="Escribe tu Riot ID para continuar a tu perfil. No necesitas iniciar sesión."
                />
              </p>
            </div>

            <form onSubmit={handleSubmit} noValidate>
              <div className="mb-3">
                <label htmlFor="riot-id" className="form-label fw-bold">
                  <BionicText isActive={isBionicActive} text="Riot ID" />
                </label>
                <input
                  id="riot-id"
                  name="riotId"
                  type="text"
                  className="form-control"
                  required
                  value={riotId}
                  onChange={(event) => {
                    setRiotId(event.target.value);
                    if (error) setError('');
                  }}
                  placeholder="Nombre#TAG"
                  autoComplete="off"
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? 'riot-id-help riot-id-error' : 'riot-id-help'}
                />
                <div id="riot-id-help" className="form-text">
                  <BionicText
                    isActive={isBionicActive}
                    text="Incluye el # y la etiqueta de tu cuenta, por ejemplo Nombre#LAN."
                  />
                </div>
                {error && (
                  <div id="riot-id-error" className="text-danger small mt-2" role="alert">
                    <BionicText isActive={isBionicActive} text={error} />
                  </div>
                )}
              </div>

              <div className="d-grid">
                <button
                  type="submit"
                  className="btn btn-primary btn-lg rounded-pill d-flex align-items-center justify-content-center gap-2"
                >
                  <span
                    className="d-flex align-items-center justify-content-center"
                    style={{ width: '20px', height: '20px' }}
                    aria-hidden="true"
                  >
                    <UiIcon name="user" size={18} />
                  </span>
                  <BionicText isActive={isBionicActive} text="Continuar al perfil" />
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
