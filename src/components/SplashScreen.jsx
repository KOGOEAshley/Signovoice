import { useEffect, useState } from 'react';

export default function SplashScreen({ onFinish }) {
  const [phase, setPhase] = useState('enter');

  useEffect(() => {
    const t1 = setTimeout(() => setPhase('pulse'), 500);
    const t2 = setTimeout(() => setPhase('exit'), 2800);
    const t3 = setTimeout(() => onFinish(), 3400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [onFinish]);

  return (
    <div className={`fixed inset-0 flex flex-col items-center justify-center transition-opacity duration-500 ${phase === 'exit' ? 'opacity-0' : 'opacity-100'}`}
      style={{ background: 'linear-gradient(135deg, #0f0c29, #1a1040, #0f0c29)' }}>

      <style>{`
        @keyframes wave-float {
          0%, 100% { transform: translateY(0px) scaleY(1); }
          50% { transform: translateY(-8px) scaleY(1.04); }
        }
        @keyframes wave-glow {
          0%, 100% { filter: drop-shadow(0 0 8px #7c3aed88); }
          50% { filter: drop-shadow(0 0 22px #a855f7cc); }
        }
        @keyframes bar-grow {
          0% { transform: scaleY(0.3); opacity: 0.4; }
          50% { transform: scaleY(1); opacity: 1; }
          100% { transform: scaleY(0.3); opacity: 0.4; }
        }
        @keyframes logo-enter {
          0% { opacity: 0; transform: scale(0.7) translateY(30px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
        @keyframes text-enter {
          0% { opacity: 0; transform: translateY(16px) letterSpacing: 0.5em; }
          100% { opacity: 1; transform: translateY(0); }
        }
        @keyframes dot-bounce {
          0%, 80%, 100% { transform: scale(0.6); opacity: 0.4; }
          40% { transform: scale(1); opacity: 1; }
        }
        @keyframes shimmer {
          0% { background-position: -200% center; }
          100% { background-position: 200% center; }
        }
        .wave-anim {
          animation: wave-float 2.2s ease-in-out infinite, wave-glow 2.2s ease-in-out infinite;
        }
        .logo-enter { animation: logo-enter 0.7s cubic-bezier(.22,1,.36,1) forwards; }
        .text-enter { animation: text-enter 0.7s cubic-bezier(.22,1,.36,1) 0.3s both; }
        .shimmer-text {
          background: linear-gradient(90deg, #818cf8, #a855f7, #ec4899, #a855f7, #818cf8);
          background-size: 200% auto;
          -webkit-background-clip: text;
          -webkit-text-fill-color: transparent;
          background-clip: text;
          animation: shimmer 2.5s linear infinite;
        }
      `}</style>

      {/* Logo SVG animé */}
      <div className="logo-enter wave-anim mb-6" style={{ width: 220, height: 160 }}>
        <svg viewBox="0 0 300 200" width="220" height="160" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="g1" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%"   stopColor="#4F46E5"/>
              <stop offset="50%"  stopColor="#9333EA"/>
              <stop offset="100%" stopColor="#EC4899"/>
            </linearGradient>
            <linearGradient id="g2" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%"   stopColor="#6366F1"/>
              <stop offset="100%" stopColor="#A855F7"/>
            </linearGradient>
          </defs>

          {/* Onde principale */}
          {[
            { d: "M20,100 C60,40 90,160 150,80 C210,0 240,140 280,90", op: 1,   sw: 2.5, delay: '0s' },
            { d: "M20,105 C60,45 90,165 150,85 C210,5 240,145 280,95",  op: 0.8, sw: 2,   delay: '0.1s' },
            { d: "M20,95  C60,35 90,155 150,75 C210,-5 240,135 280,85", op: 0.7, sw: 1.8, delay: '0.15s' },
            { d: "M20,110 C60,50 90,170 150,90 C210,10 240,150 280,100",op: 0.6, sw: 1.5, delay: '0.2s' },
            { d: "M20,90  C60,30 90,150 150,70 C210,-10 240,130 280,80",op: 0.5, sw: 1.3, delay: '0.25s' },
            { d: "M20,115 C60,55 90,175 150,95 C210,15 240,155 280,105",op: 0.4, sw: 1.1, delay: '0.3s' },
            { d: "M20,85  C60,25 90,145 150,65 C210,-15 240,125 280,75",op: 0.35,sw: 1,   delay: '0.35s' },
            { d: "M20,120 C60,60 90,180 150,100 C210,20 240,160 280,110",op:0.28,sw: 0.9, delay: '0.4s' },
            { d: "M20,80  C60,20 90,140 150,60 C210,-20 240,120 280,70",op: 0.22,sw: 0.8, delay: '0.45s' },
          ].map((wave, i) => (
            <path
              key={i}
              d={wave.d}
              fill="none"
              stroke="url(#g1)"
              strokeWidth={wave.sw}
              opacity={wave.op}
              style={{
                animation: `wave-float ${2.2 + i * 0.15}s ease-in-out infinite`,
                animationDelay: wave.delay,
              }}
            />
          ))}

          {/* Reflet secondaire violet */}
          {[
            { d: "M20,100 C60,40 90,160 150,80 C210,0 240,140 280,90",  op: 0.15, sw: 8,  delay: '0s' },
            { d: "M20,100 C60,40 90,160 150,80 C210,0 240,140 280,90",  op: 0.08, sw: 16, delay: '0.1s' },
          ].map((glow, i) => (
            <path
              key={'g'+i}
              d={glow.d}
              fill="none"
              stroke="url(#g2)"
              strokeWidth={glow.sw}
              opacity={glow.op}
              strokeLinecap="round"
              style={{ animation: `wave-float 2.2s ease-in-out infinite`, animationDelay: glow.delay }}
            />
          ))}
        </svg>
      </div>

      {/* Nom de l'app */}
      <div className="text-enter mb-10">
        <span className="shimmer-text font-bold tracking-widest" style={{ fontSize: 32, letterSpacing: '0.18em' }}>
          SIGNOVOICE
        </span>
      </div>

      {/* Barres audio animées */}
      <div className="flex items-end gap-1 mb-8" style={{ height: 36 }}>
        {[0.6, 0.9, 0.5, 1, 0.7, 0.85, 0.45, 0.95, 0.6, 0.75, 0.5, 0.88].map((h, i) => (
          <div
            key={i}
            style={{
              width: 4,
              height: 36 * h,
              borderRadius: 4,
              background: `linear-gradient(to top, #4F46E5, #A855F7, #EC4899)`,
              animation: `bar-grow ${0.8 + (i % 4) * 0.15}s ease-in-out infinite`,
              animationDelay: `${i * 0.08}s`,
              transformOrigin: 'bottom',
            }}
          />
        ))}
      </div>

      {/* Points de chargement */}
      <div className="flex gap-2">
        {[0, 1, 2].map(i => (
          <div
            key={i}
            style={{
              width: 8, height: 8,
              borderRadius: '50%',
              background: i === 0 ? '#4F46E5' : i === 1 ? '#A855F7' : '#EC4899',
              animation: `dot-bounce 1.2s ease-in-out infinite`,
              animationDelay: `${i * 0.2}s`,
            }}
          />
        ))}
      </div>

      {/* Tagline */}
      <p className="text-enter mt-6 text-xs tracking-widest" style={{ color: 'rgba(255,255,255,0.35)', letterSpacing: '0.2em' }}>
        COMMUNICATION SANS FRONTIÈRES
      </p>

    </div>
  );
}