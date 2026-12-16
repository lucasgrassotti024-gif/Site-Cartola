import { useEffect } from 'react';
import { Volume2, VolumeX, Compass, Pause, X, ChevronRight, ChevronLeft } from 'lucide-react';
import { useMuseumStore } from '../../core/store';
import { QualityLevel } from '../../core/types';

export function MuseumHUD() {
  const hasStarted = useMuseumStore((s) => s.hasStarted);
  const isPaused = useMuseumStore((s) => s.isPaused);
  const isPointerLocked = useMuseumStore((s) => s.isPointerLocked);
  const navigationMode = useMuseumStore((s) => s.navigationMode);
  const guidedStepIndex = useMuseumStore((s) => s.guidedStepIndex);
  const hoveredItem = useMuseumStore((s) => s.hoveredItem);
  const selectedItem = useMuseumStore((s) => s.selectedItem);
  const quality = useMuseumStore((s) => s.quality);
  const reducedEffects = useMuseumStore((s) => s.reducedEffects);
  const audioEnabled = useMuseumStore((s) => s.audioEnabled);

  const startExperience = useMuseumStore((s) => s.startExperience);
  const skipIntro = useMuseumStore((s) => s.skipIntro);
  const setPaused = useMuseumStore((s) => s.setPaused);
  const setNavigationMode = useMuseumStore((s) => s.setNavigationMode);
  const setGuidedStepIndex = useMuseumStore((s) => s.setGuidedStepIndex);
  const setSelectedItem = useMuseumStore((s) => s.setSelectedItem);
  const setQuality = useMuseumStore((s) => s.setQuality);
  const setReducedEffects = useMuseumStore((s) => s.setReducedEffects);
  const setAudioEnabled = useMuseumStore((s) => s.setAudioEnabled);
  const setCurrentEnvironment = useMuseumStore((s) => s.setCurrentEnvironment);

  // Tecla ESC para pausa/configurações ou fechar inspeção
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Escape' && hasStarted) {
        if (selectedItem) {
          setSelectedItem(null);
        } else {
          setPaused(!isPaused);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [hasStarted, isPaused, selectedItem, setPaused, setSelectedItem]);

  // Tela de Introdução Cinematográfica
  if (!hasStarted) {
    return (
      <div
        style={{
          position: 'fixed',
          inset: 0,
          background:
            'radial-gradient(circle at center, rgba(28,18,12,0.75) 0%, rgba(10,7,5,0.96) 100%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 50,
          padding: '2rem',
          textAlign: 'center',
        }}
      >
        <p
          style={{
            letterSpacing: '0.35em',
            fontSize: '0.75rem',
            textTransform: 'uppercase',
            color: 'var(--gold)',
            marginBottom: '1rem',
          }}
        >
          Museu Digital Imersivo
        </p>
        <h1
          style={{
            fontSize: 'clamp(3.2rem, 8vw, 6rem)',
            fontWeight: 600,
            color: 'var(--beige)',
            letterSpacing: '0.06em',
            lineHeight: 1,
            marginBottom: '1rem',
          }}
        >
          CARTOLA
        </h1>
        <p
          style={{
            maxWidth: '460px',
            color: 'var(--text-muted)',
            fontSize: '0.95rem',
            lineHeight: 1.6,
            marginBottom: '2.5rem',
          }}
        >
          Angenor de Oliveira (1908–1980). Caminhe pela Mangueira, descubra suas canções e
          explore sua história em primeira pessoa.
        </p>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
          <button
            onClick={startExperience}
            style={{
              padding: '0.85rem 2.2rem',
              background: 'var(--gold)',
              color: '#120c08',
              border: 'none',
              borderRadius: '2px',
              fontWeight: 600,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
              fontSize: '0.8rem',
            }}
          >
            Entrar na Experiência
          </button>
          <button
            onClick={skipIntro}
            style={{
              padding: '0.85rem 1.5rem',
              background: 'transparent',
              color: 'var(--beige)',
              border: '1px solid rgba(240,230,210,0.25)',
              borderRadius: '2px',
              fontSize: '0.8rem',
              letterSpacing: '0.05em',
            }}
          >
            Pular Introdução
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      {/* Mira discreta no centro da tela */}
      {!isPaused && !selectedItem && navigationMode === 'free' && (
        <div
          style={{
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            width: hoveredItem ? '10px' : '5px',
            height: hoveredItem ? '10px' : '5px',
            borderRadius: '50%',
            backgroundColor: hoveredItem ? 'var(--gold)' : 'rgba(240,230,210,0.55)',
            transition: 'all 0.15s ease',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        />
      )}

      {/* Indicação discreta ao aproximar/olhar para objeto interativo */}
      {hoveredItem && !selectedItem && !isPaused && (
        <div
          style={{
            position: 'fixed',
            bottom: '14%',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--bg-panel)',
            border: '1px solid rgba(212,175,55,0.35)',
            padding: '0.55rem 1.2rem',
            borderRadius: '4px',
            pointerEvents: 'none',
            zIndex: 25,
            textAlign: 'center',
          }}
        >
          <div style={{ fontSize: '0.85rem', color: 'var(--gold-soft)', fontWeight: 500 }}>
            {hoveredItem.title}
          </div>
          <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Clique para explorar
          </div>
        </div>
      )}

      {/* Controles discretos no topo */}
      <div
        style={{
          position: 'fixed',
          top: '1.25rem',
          right: '1.25rem',
          display: 'flex',
          gap: '0.6rem',
          zIndex: 30,
        }}
      >
        <button
          onClick={() => setAudioEnabled(!audioEnabled)}
          title={audioEnabled ? 'Silenciar áudio' : 'Ativar áudio'}
          style={{
            background: 'var(--bg-panel)',
            border: '1px solid rgba(240,230,210,0.15)',
            color: 'var(--beige)',
            padding: '0.5rem',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          {audioEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
        </button>

        <button
          onClick={() => setPaused(!isPaused)}
          title="Pausa e Configurações (ESC)"
          style={{
            background: 'var(--bg-panel)',
            border: '1px solid rgba(240,230,210,0.15)',
            color: 'var(--beige)',
            padding: '0.5rem 0.75rem',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '0.4rem',
            fontSize: '0.75rem',
          }}
        >
          <Pause size={14} />
          <span>ESC</span>
        </button>
      </div>

      {/* Dica de controle discreta no rodapé */}
      {navigationMode === 'free' && !isPointerLocked && !isPaused && !selectedItem && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.6rem',
            left: '50%',
            transform: 'translateX(-50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.45rem',
            pointerEvents: 'none',
            zIndex: 20,
          }}
        >
          <div
            style={{
              width: '18px',
              height: '28px',
              borderRadius: '9px',
              border: '1.5px solid rgba(240,230,210,0.8)',
              display: 'flex',
              justifyContent: 'center',
              paddingTop: '5px',
            }}
          >
            <div
              style={{
                width: '2px',
                height: '6px',
                borderRadius: '1px',
                background: 'var(--beige)',
              }}
            />
          </div>
          <div
            style={{
              fontSize: '0.68rem',
              letterSpacing: '0.28em',
              textTransform: 'uppercase',
              color: 'rgba(240,230,210,0.88)',
              textShadow: '0 1px 8px rgba(0,0,0,0.8)',
            }}
          >
            Explore a trajetória de Cartola
          </div>
          <div style={{ fontSize: '0.7rem', color: 'rgba(240,230,210,0.55)' }}>
            Clique na cena para olhar • Scroll ou W A S D para caminhar
          </div>
        </div>
      )}

      {/* Controles de Visita Guiada */}
      {navigationMode === 'guided' && !isPaused && !selectedItem && (
        <div
          style={{
            position: 'fixed',
            bottom: '1.5rem',
            left: '50%',
            transform: 'translateX(-50%)',
            background: 'var(--bg-panel)',
            border: '1px solid rgba(212,175,55,0.3)',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            zIndex: 30,
          }}
        >
          <button
            onClick={() => setGuidedStepIndex(Math.max(0, guidedStepIndex - 1))}
            style={{ background: 'none', border: 'none', color: 'var(--beige)', display: 'flex' }}
          >
            <ChevronLeft size={18} />
          </button>
          <span style={{ fontSize: '0.78rem', color: 'var(--gold-soft)' }}>
            Visita Guiada • Ponto {guidedStepIndex + 1}
          </span>
          <button
            onClick={() => setGuidedStepIndex(guidedStepIndex + 1)}
            style={{ background: 'none', border: 'none', color: 'var(--beige)', display: 'flex' }}
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}

      {/* Modal de Inspeção de Objeto */}
      {selectedItem && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(8, 5, 4, 0.82)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            zIndex: 45,
          }}
        >
          <div
            style={{
              maxWidth: '540px',
              width: '100%',
              background: '#16100c',
              border: '1px solid rgba(212,175,55,0.3)',
              padding: '2rem',
              borderRadius: '4px',
              position: 'relative',
            }}
          >
            <button
              onClick={() => setSelectedItem(null)}
              style={{
                position: 'absolute',
                top: '1rem',
                right: '1rem',
                background: 'none',
                border: 'none',
                color: 'var(--text-muted)',
              }}
            >
              <X size={20} />
            </button>

            {selectedItem.date && (
              <div
                style={{
                  fontSize: '0.72rem',
                  letterSpacing: '0.2em',
                  color: 'var(--gold)',
                  textTransform: 'uppercase',
                  marginBottom: '0.4rem',
                }}
              >
                {selectedItem.date}
              </div>
            )}

            <h2 style={{ fontSize: '1.9rem', color: 'var(--beige)', marginBottom: '0.25rem' }}>
              {selectedItem.title}
            </h2>

            {selectedItem.subtitle && (
              <p style={{ fontSize: '0.85rem', color: 'var(--gold-soft)', marginBottom: '1rem' }}>
                {selectedItem.subtitle}
              </p>
            )}

            {selectedItem.imageUrl && (
              <div style={{ marginBottom: '1rem', overflow: 'hidden', borderRadius: '2px', border: '1px solid rgba(212,175,55,0.22)' }}>
                <img
                  src={selectedItem.imageUrl}
                  alt={selectedItem.title}
                  style={{ width: '100%', maxHeight: '280px', objectFit: 'cover', display: 'block' }}
                />
              </div>
            )}

            <p style={{ fontSize: '0.92rem', lineHeight: 1.65, color: '#d8cfc2', marginBottom: '1.25rem' }}>
              {selectedItem.description}
            </p>

            {selectedItem.source && (
              <div
                style={{
                  fontSize: '0.75rem',
                  color: 'var(--text-muted)',
                  borderTop: '1px solid rgba(240,230,210,0.1)',
                  paddingTop: '0.75rem',
                }}
              >
                Fonte: {selectedItem.source}
              </div>
            )}

            {selectedItem.kind === 'portal' && (
              <button
                onClick={() => {
                  setCurrentEnvironment('biography');
                  setSelectedItem(null);
                }}
                style={{
                  marginTop: '1.25rem',
                  padding: '0.7rem 1.4rem',
                  background: 'var(--gold)',
                  color: '#120c08',
                  border: 'none',
                  borderRadius: '2px',
                  fontWeight: 600,
                  fontSize: '0.82rem',
                }}
              >
                Entrar na Exposição Biográfica
              </button>
            )}
          </div>
        </div>
      )}

      {/* Menu de Pausa e Configurações (ESC) */}
      {isPaused && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(10, 7, 5, 0.86)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '1.5rem',
            zIndex: 50,
          }}
        >
          <div
            style={{
              maxWidth: '420px',
              width: '100%',
              background: '#16100c',
              border: '1px solid rgba(212,175,55,0.28)',
              padding: '2rem',
              borderRadius: '4px',
            }}
          >
            <h2 style={{ fontSize: '1.75rem', marginBottom: '1.25rem', color: 'var(--beige)' }}>
              Pausa & Configurações
            </h2>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.1rem' }}>
              {/* Modo de Navegação */}
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                  Modo de Exploração
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {(['free', 'guided'] as const).map((mode) => (
                    <button
                      key={mode}
                      onClick={() => setNavigationMode(mode)}
                      style={{
                        flex: 1,
                        padding: '0.55rem',
                        background: navigationMode === mode ? 'var(--gold)' : 'transparent',
                        color: navigationMode === mode ? '#120c08' : 'var(--beige)',
                        border: '1px solid rgba(212,175,55,0.35)',
                        borderRadius: '2px',
                        fontSize: '0.8rem',
                        fontWeight: navigationMode === mode ? 600 : 400,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '0.35rem',
                      }}
                    >
                      <Compass size={14} />
                      {mode === 'free' ? 'Livre (WASD)' : 'Visita Guiada'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Qualidade Gráfica */}
              <div>
                <label style={{ display: 'block', fontSize: '0.78rem', color: 'var(--text-muted)', marginBottom: '0.4rem' }}>
                  Qualidade Gráfica
                </label>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {(['low', 'medium', 'high'] as QualityLevel[]).map((q) => (
                    <button
                      key={q}
                      onClick={() => setQuality(q)}
                      style={{
                        flex: 1,
                        padding: '0.5rem',
                        background: quality === q ? 'rgba(212,175,55,0.2)' : 'transparent',
                        color: quality === q ? 'var(--gold-soft)' : 'var(--beige)',
                        border: '1px solid rgba(240,230,210,0.2)',
                        borderRadius: '2px',
                        fontSize: '0.78rem',
                      }}
                    >
                      {q === 'low' ? 'Baixa' : q === 'medium' ? 'Média' : 'Alta'}
                    </button>
                  ))}
                </div>
              </div>

              {/* Reduzir efeitos visuais */}
              <label style={{ display: 'flex', alignItems: 'center', gap: '0.6rem', fontSize: '0.85rem', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={reducedEffects}
                  onChange={(e) => setReducedEffects(e.target.checked)}
                />
                Reduzir efeitos visuais (melhor desempenho)
              </label>

              <button
                onClick={() => setPaused(false)}
                style={{
                  marginTop: '0.5rem',
                  padding: '0.75rem',
                  background: 'var(--gold)',
                  color: '#120c08',
                  border: 'none',
                  borderRadius: '2px',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                }}
              >
                Continuar Exploração
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
