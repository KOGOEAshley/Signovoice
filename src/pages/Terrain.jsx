import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import { useTheme } from '../context/ThemeContext';

// Remplacez LSF_ALPHABET par ce composant SVG
const HandSign = ({ letter, size = 200 }) => {
  const [error, setError] = useState(false);

  return (
    <div style={{
      width: size,
      height: size,
      borderRadius: 24,
      background: '#FFFFFF',
      border: '2px solid rgba(168,85,247,0.4)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      overflow: 'hidden',
      position: 'relative',
    }}>
      {/* Badge lettre */}
      {/* <div style={{
        position: 'absolute', top: 10, right: 10,
        width: 32, height: 32, borderRadius: 10,
        background: 'linear-gradient(135deg,#4F46E5,#A855F7)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        fontSize: 14, fontWeight: 800, color: 'white', zIndex: 2,
      }}>
        {letter}
      </div> */}

      {!error ? (
        <img
          src={`/signs/${letter}.png`}
          alt={`Signe ${letter}`}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            objectPosition: 'center',
            padding: '12px',
          }}
          onError={() => setError(true)}
        />
      ) : (
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 64, fontWeight: 900, color: '#4F46E5' }}>{letter}</div>
          <div style={{ fontSize: 12, color: '#aaa', marginTop: 4 }}>Image manquante</div>
        </div>
      )}
    </div>
  );
};

// Mots courants avec GIFs LSF (source: Spread the Sign)
const LSF_WORDS = {
  'bonjour':   { gif:'https://media.spreadthesign.com/video/mp4/13/58070.mp4',  label:'Bonjour' },
  'merci':     { gif:'https://media.spreadthesign.com/video/mp4/13/58071.mp4',  label:'Merci' },
  'aide':      { gif:'https://media.spreadthesign.com/video/mp4/13/58072.mp4',  label:'Aide' },
  'oui':       { gif:'https://media.spreadthesign.com/video/mp4/13/58073.mp4',  label:'Oui' },
  'non':       { gif:'https://media.spreadthesign.com/video/mp4/13/58074.mp4',  label:'Non' },
};

export default function Terrain() {
  const { user }                          = useAuth();
  const navigate                          = useNavigate();
  const T                                 = useTheme();
  const recognitionRef                    = useRef(null);
  const [activeMode, setActiveMode]       = useState(null);
  const [text, setText]                   = useState('');
  const [moore, setMoore]                 = useState(null);
  const [translation, setTranslation]     = useState(null);
  const [listening, setListening]         = useState(false);
  const [transcript, setTranscript]       = useState('');
  const [signLetters, setSignLetters]     = useState([]);
  const [loadingMoore, setLoadingMoore]   = useState(false);
  const [loadingTrans, setLoadingTrans]   = useState(false);
  const [speaking, setSpeaking]           = useState(false);
  const [showSignModal, setShowSignModal] = useState(false);
  const [currentLetterIdx, setCurrentLetterIdx] = useState(0);
  const [isPlaying, setIsPlaying]         = useState(false);
  const playIntervalRef                   = useRef(null);

  // Modes disponibles
  const modes = [
    { key:'voice',  icon:'🎤', label:'Parler',  sub:'Voix → Texte',  gradient:'linear-gradient(135deg,#4F46E5,#7C3AED)', border:'rgba(79,70,229,0.4)' },
    { key:'listen', icon:'🔊', label:'Écouter', sub:'Texte → Voix',  gradient:'linear-gradient(135deg,#7C3AED,#A855F7)', border:'rgba(124,58,237,0.4)' },
    { key:'moore',  icon:'🇧🇫', label:'Mooré',  sub:'Traduction',    gradient:'linear-gradient(135deg,#D97706,#B45309)', border:'rgba(217,119,6,0.4)'  },
    { key:'sign',   icon:'🤟', label:'Signes',  sub:'Texte → Signes', gradient:'linear-gradient(135deg,#A855F7,#EC4899)', border:'rgba(168,85,247,0.4)' },
  ];

  // Voix → Texte
  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Utilisez Chrome pour la reconnaissance vocale');
    const r = new SR();
    r.lang = user?.preferred_language === 'en' ? 'en-US' : 'fr-FR';
    r.continuous = true;
    r.interimResults = true;
    r.onstart  = () => setListening(true);
    r.onend    = () => { setListening(false); setTranscript(''); };
    r.onresult = (e) => {
      let interim = '', final = '';
      for (let i = e.resultIndex; i < e.results.length; i++) {
        if (e.results[i].isFinal) final   += e.results[i][0].transcript;
        else                       interim += e.results[i][0].transcript;
      }
      setTranscript(interim || final);
      if (final) { setText(final.trim()); setTranscript(''); }
    };
    recognitionRef.current = r;
    r.start();
    setActiveMode('voice');
  };

  const stopVoice = () => {
    recognitionRef.current?.stop();
    setListening(false);
    setTranscript('');
  };

  // Texte → Voix
  const speakText = () => {
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR'; u.rate = 0.9;
    u.onstart = () => setSpeaking(true);
    u.onend   = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
    setActiveMode('listen');
  };

  // Traduction Moore
  const translateMoore = async () => {
    if (!text.trim()) return;
    setLoadingMoore(true); setMoore(null);
    setActiveMode('moore');
    try {
      const res = await api.post('/moore/translate', { text: text.trim() });
      setMoore(res.data);
    } catch { setMoore({ found: false }); }
    finally { setLoadingMoore(false); }
  };

  // Traduction multilingue
  const translateMulti = async (lang) => {
    if (!text.trim()) return;
    setLoadingTrans(true); setTranslation(null);
    try {
      const res = await api.post('/translate', {
        text: text.trim(),
        target_language: lang,
        source_language: 'fr',
      });
      setTranslation({ ...res.data, lang });
    } catch { setTranslation({ translated_text: 'Erreur', lang }); }
    finally { setLoadingTrans(false); }
  };

  // Texte → Alphabet des signes
  const showSigns = () => {
    if (!text.trim()) return;
    const letters = text.toUpperCase().replace(/[^A-Z]/g, '').split('');
    setSignLetters(letters);
    setCurrentLetterIdx(0);
    setShowSignModal(true);
    setActiveMode('sign');
  };

  // Animation automatique des lettres
  const playSigns = () => {
    if (isPlaying) {
      clearInterval(playIntervalRef.current);
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    setCurrentLetterIdx(0);
    let idx = 0;
    playIntervalRef.current = setInterval(() => {
      idx++;
      if (idx >= signLetters.length) {
        clearInterval(playIntervalRef.current);
        setIsPlaying(false);
        return;
      }
      setCurrentLetterIdx(idx);
    }, 1200);
  };

  useEffect(() => () => {
    clearInterval(playIntervalRef.current);
    window.speechSynthesis.cancel();
    recognitionRef.current?.stop();
  }, []);

  const S = {
    page:     { minHeight:'100vh', background: T.bg, fontFamily:'var(--font-sans)' },
    header:   { background: T.bgSidebar, borderBottom:`0.5px solid ${T.border}`, padding:'14px 20px', display:'flex', alignItems:'center', gap:12 },
    backBtn:  { width:36, height:36, borderRadius:12, background: T.bgMsg, border:`1px solid ${T.inputBorder}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 },
    content:  { maxWidth:640, margin:'0 auto', padding:'16px' },
    card:     { background: T.bgCard, border:`0.5px solid ${T.border}`, borderRadius:20, overflow:'hidden', marginBottom:14 },
    modeBtn:  (active, gradient, border) => ({ borderRadius:16, padding:'16px 12px', display:'flex', flexDirection:'column', alignItems:'center', gap:8, border:`1px solid ${active ? border : T.border}`, background: active ? `${gradient.replace('linear-gradient','linear-gradient').replace(')',',0.2)')}` : T.bgHover, cursor:'pointer', transition:'all 0.2s' }),
    modeIcon: (gradient) => ({ width:44, height:44, borderRadius:14, background:gradient, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22 }),
    textarea: { width:'100%', padding:'14px 16px', borderRadius:14, background: T.bgInput, border:`1px solid ${T.inputBorder}`, color: T.inputText, fontSize:15, outline:'none', resize:'none', lineHeight:1.6 },
    actionBtn:(gradient, disabled) => ({ flex:1, padding:'12px 8px', borderRadius:12, border:'none', color:'white', fontWeight:700, fontSize:12, cursor: disabled ? 'not-allowed' : 'pointer', background: disabled ? T.bgMsg : gradient, opacity: disabled ? 0.5 : 1, transition:'all 0.2s' }),
    resultBox:(color) => ({ background:`rgba(${color},0.1)`, border:`1px solid rgba(${color},0.25)`, borderRadius:14, padding:14, marginTop:12 }),
    overlay:  { position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:100, padding:20 },
    modal:    { background: T.bgSidebar, borderRadius:24, padding:24, width:'100%', maxWidth:500, border:`1px solid ${T.inputBorder}`, maxHeight:'90vh', overflowY:'auto' },
  };

  const hasText = text.trim().length > 0;

  return (
    <div style={S.page}>

      {/* Header */}
      <div style={S.header}>
        <button onClick={() => navigate('/')} style={S.backBtn}>
          <svg width="16" height="16" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
        </button>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:15, fontWeight:700, color: T.text }}>⚡ Mode Terrain</div>
          <div style={{ fontSize:11, color: T.textHint }}>Tous les outils en un seul endroit</div>
        </div>
        <div style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.25)', borderRadius:99, padding:'4px 12px', fontSize:11, fontWeight:700, color:'#FCA5A5' }}>
          RAPIDE
        </div>
      </div>

      <div style={S.content}>

        {/* Grille des modes */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
          {modes.map(m => (
            <div key={m.key}
              onClick={() => {
                if (m.key === 'voice') { listening ? stopVoice() : startVoice(); }
                else if (m.key === 'listen') speakText();
                else if (m.key === 'moore') translateMoore();
                else if (m.key === 'sign') showSigns();
              }}
              style={S.modeBtn(activeMode === m.key || (m.key === 'voice' && listening), m.gradient, m.border)}
            >
              <div style={S.modeIcon(m.gradient)}>{m.icon}</div>
              <div style={{ textAlign:'center' }}>
                <div style={{ fontSize:13, fontWeight:700, color: T.text }}>
                  {m.key === 'voice' && listening ? '⏹ Arrêter' : m.label}
                </div>
                <div style={{ fontSize:11, color: T.textMuted, marginTop:2 }}>{m.sub}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Zone de texte principale */}
        <div style={S.card}>
          <div style={{ padding:'12px 16px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'space-between' }}>
            <span style={{ fontSize:11, fontWeight:700, color: T.textMuted, textTransform:'uppercase', letterSpacing:'0.06em' }}>
              Zone de communication
            </span>
            {hasText && (
              <button onClick={() => { setText(''); setMoore(null); setTranslation(null); setActiveMode(null); }}
                style={{ fontSize:11, color:'rgba(239,68,68,0.6)', background:'none', border:'none', cursor:'pointer' }}>
                Effacer
              </button>
            )}
          </div>

          <div style={{ padding:14 }}>
            {/* Indicateur d'écoute */}
            {listening && (
              <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 12px', background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:10, marginBottom:10 }}>
                <div style={{ display:'flex', gap:3 }}>
                  {[1,2,3].map(i => (
                    <div key={i} style={{ width:3, height: i===2 ? 20 : 12, borderRadius:99, background:'#EF4444', animation:`soundBar${i} 0.8s ease-in-out infinite`, animationDelay:`${i*0.15}s` }}/>
                  ))}
                </div>
                <span style={{ fontSize:13, color: T.textMuted, flex:1, fontStyle: transcript ? 'normal' : 'italic' }}>
                  {transcript || 'Parlez maintenant...'}
                </span>
              </div>
            )}

            <textarea
              value={text}
              onChange={e => setText(e.target.value)}
              placeholder="Tapez ou parlez pour communiquer..."
              rows={3}
              style={S.textarea}
            />

            {/* Résultat Moore */}
            {loadingMoore && (
              <div style={{ ...S.resultBox('217,119,6'), textAlign:'center', fontSize:13, color:'rgba(217,119,6,0.7)' }}>
                Traduction en cours...
              </div>
            )}
            {moore && !loadingMoore && (
              <div style={S.resultBox('217,119,6')}>
                <div style={{ fontSize:10, fontWeight:700, color:'rgba(217,119,6,0.8)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>
                  🇧🇫 Traduction Mooré
                </div>
                {moore.found ? (
                  <>
                    <div style={{ fontSize:20, fontWeight:800, color: T.text }}>{moore.moore}</div>
                    {moore.phonetic && <div style={{ fontSize:12, color:'rgba(217,119,6,0.7)', marginTop:4 }}>/{moore.phonetic}/</div>}
                    <button onClick={() => { const u = new SpeechSynthesisUtterance(moore.phonetic || moore.moore); u.lang='fr-FR'; u.rate=0.7; window.speechSynthesis.speak(u); }}
                      style={{ marginTop:8, fontSize:11, color:'rgba(217,119,6,0.8)', background:'rgba(217,119,6,0.1)', border:'1px solid rgba(217,119,6,0.2)', borderRadius:8, padding:'4px 10px', cursor:'pointer' }}>
                      🔊 Écouter en Mooré
                    </button>
                  </>
                ) : (
                  <div style={{ fontSize:13, color:'rgba(217,119,6,0.6)' }}>Traduction non disponible pour ce texte</div>
                )}
              </div>
            )}

            {/* Résultat traduction */}
            {loadingTrans && (
              <div style={{ ...S.resultBox('79,70,229'), textAlign:'center', fontSize:13, color:'rgba(79,70,229,0.7)' }}>
                Traduction en cours...
              </div>
            )}
            {translation && !loadingTrans && (
              <div style={S.resultBox('168,85,247')}>
                <div style={{ fontSize:10, fontWeight:700, color:'rgba(168,85,247,0.8)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:6 }}>
                  🌍 Traduction — {translation.lang === 'en' ? 'Anglais' : translation.lang === 'es' ? 'Espagnol' : translation.lang}
                </div>
                <div style={{ fontSize:18, fontWeight:800, color: T.text }}>{translation.translated_text}</div>
                <button onClick={() => { const u = new SpeechSynthesisUtterance(translation.translated_text); u.lang = translation.lang === 'en' ? 'en-US' : 'es-ES'; window.speechSynthesis.speak(u); }}
                  style={{ marginTop:8, fontSize:11, color:'rgba(168,85,247,0.8)', background:'rgba(168,85,247,0.1)', border:'1px solid rgba(168,85,247,0.2)', borderRadius:8, padding:'4px 10px', cursor:'pointer' }}>
                  🔊 Écouter
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Actions rapides */}
        <div style={S.card}>
          <div style={{ padding:'10px 14px', borderBottom:`0.5px solid ${T.border}`, fontSize:11, fontWeight:700, color: T.textMuted, textTransform:'uppercase', letterSpacing:'0.06em' }}>
            Actions rapides
          </div>
          <div style={{ padding:12, display:'flex', flexDirection:'column', gap:8 }}>

            {/* Traduction multilingue */}
            <div>
              <div style={{ fontSize:11, color: T.textHint, marginBottom:6 }}>Traduire le texte en :</div>
              <div style={{ display:'flex', gap:6 }}>
                {[
                  { lang:'en', flag:'🇬🇧', label:'Anglais' },
                  { lang:'es', flag:'🇪🇸', label:'Espagnol' },
                  { lang:'ar', flag:'🇸🇦', label:'Arabe' },
                ].map(l => (
                  <button key={l.lang} onClick={() => translateMulti(l.lang)} disabled={!hasText}
                    style={{ flex:1, padding:'9px 6px', borderRadius:10, border:`0.5px solid ${T.border}`, background: T.bgHover, color: hasText ? T.textMuted : T.textHint, fontSize:12, fontWeight:600, cursor: hasText ? 'pointer' : 'not-allowed' }}>
                    {l.flag} {l.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Bouton lire à voix haute */}
            <button onClick={speakText} disabled={!hasText || speaking}
              style={S.actionBtn('linear-gradient(135deg,#059669,#047857)', !hasText || speaking)}>
              {speaking ? '🔊 Lecture en cours...' : '🔊 Lire à voix haute'}
            </button>

            {/* Bouton voir signes */}
            <button onClick={showSigns} disabled={!hasText}
              style={S.actionBtn('linear-gradient(135deg,#A855F7,#EC4899)', !hasText)}>
              🤟 Voir en langue des signes
            </button>

          </div>
        </div>

        <div style={{height:20}}/>
      </div>

      {/* Modal Langue des Signes */}
      {showSignModal && (
        <div style={S.overlay} onClick={() => { setShowSignModal(false); clearInterval(playIntervalRef.current); setIsPlaying(false); }}>
          <div style={S.modal} onClick={e => e.stopPropagation()}>

            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
              <div>
                <div style={{ fontSize:16, fontWeight:700, color: T.text }}>🤟 Langue des signes</div>
                <div style={{ fontSize:11, color: T.textMuted, marginTop:2 }}>
                  Alphabet ASL/LSF — lettre par lettre
                </div>
              </div>
              <button onClick={() => { setShowSignModal(false); clearInterval(playIntervalRef.current); setIsPlaying(false); }}
                style={{ width:30, height:30, borderRadius:8, background: T.bgMsg, border:'none', color: T.textMuted, cursor:'pointer', fontSize:16 }}>
                ✕
              </button>
            </div>

            {/* Lettre active grande */}
            <div style={{ textAlign:'center', marginBottom:16 }}>
              <div style={{ fontSize:64, fontWeight:900, color:'#F1F0FF', lineHeight:1, marginBottom:8 }}>
                {signLetters[currentLetterIdx]}
              </div>
              <div style={{ width:160, height:160, borderRadius:20, background:'rgba(255,255,255,0.06)', border:'1px solid rgba(168,85,247,0.3)', margin:'0 auto', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
                {/* Lettre active — remplacez le bloc image par : */}
               <div style={{ textAlign:'center', marginBottom:16 }}>
                    <div style={{ fontSize:64, fontWeight:900, color:'#F1F0FF', lineHeight:1, marginBottom:12 }}>
                  {signLetters[currentLetterIdx]}
                      </div>
                       <div style={{ display:'flex', justifyContent:'center' }}>
                        <HandSign letter={signLetters[currentLetterIdx]} size={220}/>
                        </div>
                       <div style={{ fontSize:12, color:'rgba(241,240,255,0.4)', marginTop:8 }}>
                         Lettre {currentLetterIdx + 1} sur {signLetters.length}
                          </div>
                         </div>
                <div style={{ display:'none', flexDirection:'column', alignItems:'center', gap:8 }}>
                  <span style={{ fontSize:48 }}>🤟</span>
                  <span style={{ fontSize:12, color:'rgba(241,240,255,0.4)' }}>Image non disponible</span>
                </div>
              </div>
              <div style={{ fontSize:12, color:'rgba(241,240,255,0.4)', marginTop:8 }}>
                Lettre {currentLetterIdx + 1} sur {signLetters.length}
              </div>
            </div>

            {/* Toutes les lettres */}
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:16, justifyContent:'center' }}>
              {signLetters.map((letter, i) => (
                <button key={i} onClick={() => setCurrentLetterIdx(i)}
                  style={{ width:36, height:36, borderRadius:10, border:`1px solid ${i === currentLetterIdx ? 'rgba(168,85,247,0.6)' : 'rgba(255,255,255,0.1)'}`, background: i === currentLetterIdx ? 'linear-gradient(135deg,rgba(79,70,229,0.4),rgba(168,85,247,0.4))' : 'rgba(255,255,255,0.04)', color:'#F1F0FF', fontWeight:700, fontSize:14, cursor:'pointer', transition:'all 0.2s' }}>
                  {letter}
                </button>
              ))}
            </div>

            {/* Contrôles navigation */}
            <div style={{ display:'flex', gap:8, marginBottom:12 }}>
              <button onClick={() => setCurrentLetterIdx(i => Math.max(0, i-1))} disabled={currentLetterIdx === 0}
                style={{ flex:1, padding:'10px', borderRadius:12, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.06)', color: currentLetterIdx === 0 ? 'rgba(241,240,255,0.2)' : 'rgba(241,240,255,0.7)', cursor: currentLetterIdx === 0 ? 'not-allowed' : 'pointer', fontWeight:600, fontSize:13 }}>
                ← Précédent
              </button>
              <button onClick={playSigns}
                style={{ flex:1, padding:'10px', borderRadius:12, border:'none', background: isPlaying ? 'linear-gradient(135deg,#EF4444,#DC2626)' : 'linear-gradient(135deg,#4F46E5,#7C3AED)', color:'white', cursor:'pointer', fontWeight:700, fontSize:13 }}>
                {isPlaying ? '⏹ Pause' : '▶ Animer'}
              </button>
              <button onClick={() => setCurrentLetterIdx(i => Math.min(signLetters.length-1, i+1))} disabled={currentLetterIdx === signLetters.length-1}
                style={{ flex:1, padding:'10px', borderRadius:12, border:'1px solid rgba(255,255,255,0.1)', background:'rgba(255,255,255,0.06)', color: currentLetterIdx === signLetters.length-1 ? 'rgba(241,240,255,0.2)' : 'rgba(241,240,255,0.7)', cursor: currentLetterIdx === signLetters.length-1 ? 'not-allowed' : 'pointer', fontWeight:600, fontSize:13 }}>
                Suivant →
              </button>
            </div>

            {/* Mots courants */}
            <div style={{ borderTop:'1px solid rgba(255,255,255,0.06)', paddingTop:14 }}>
              <div style={{ fontSize:11, fontWeight:700, color:'rgba(241,240,255,0.4)', textTransform:'uppercase', letterSpacing:'0.06em', marginBottom:10 }}>
                Mots courants en LSF
              </div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {Object.entries(LSF_WORDS).map(([word, data]) => (
                  <button key={word} onClick={() => setText(data.label)}
                    style={{ padding:'7px 14px', borderRadius:10, border:'1px solid rgba(168,85,247,0.25)', background:'rgba(168,85,247,0.1)', color:'rgba(168,85,247,0.9)', fontSize:12, fontWeight:600, cursor:'pointer' }}>
                    {data.label}
                  </button>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      <style>{`
        @keyframes soundBar1 { 0%,100%{height:6px} 50%{height:18px} }
        @keyframes soundBar2 { 0%,100%{height:10px} 50%{height:24px} }
        @keyframes soundBar3 { 0%,100%{height:6px} 50%{height:14px} }
      `}</style>
    </div>
  );
}