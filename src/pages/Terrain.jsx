import { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';

const HandSign = ({ letter, size = 200 }) => {
  const [error, setError] = useState(false);
  return (
    <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:10 }}>
      <div style={{ width:size, height:size, borderRadius:20, background:'#FFFFFF', border:'0.5px solid #E8E6F8', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', position:'relative' }}>
        {!error ? (
          <img src={'/signs/' + letter + '.png'} alt={'Signe ' + letter}
            style={{ width:'100%', height:'100%', objectFit:'contain', padding:10 }}
            onError={function(){ setError(true); }}
          />
        ) : (
          <div style={{ textAlign:'center' }}>
            <div style={{ fontSize:64, fontWeight:500, color:'#4F46E5' }}>{letter}</div>
            <div style={{ fontSize:12, color:'#9590B0', marginTop:4 }}>Image manquante</div>
          </div>
        )}
      </div>
      <div style={{ background:'#4F46E5', borderRadius:10, padding:'5px 18px', display:'flex', alignItems:'center', gap:8 }}>
        <span style={{ fontSize:14, fontWeight:500, color:'white' }}>Lettre</span>
        <span style={{ fontSize:20, fontWeight:500, color:'white' }}>{letter}</span>
      </div>
    </div>
  );
};

const LSF_WORDS = {
  'bonjour': { label:'Bonjour' },
  'merci':   { label:'Merci'   },
  'aide':    { label:'Aide'    },
  'oui':     { label:'Oui'     },
  'non':     { label:'Non'     },
};

export default function Terrain() {
  const { user }                          = useAuth();
  const T                                 = useTheme();
  const recognitionRef                    = useRef(null);
  const playIntervalRef                   = useRef(null);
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

  const modes = [
    { key:'voice',  icon:'🎤', label:'Parler',  sub:'Voix vers Texte',  color:'#4F46E5' },
    { key:'listen', icon:'🔊', label:'Ecouter', sub:'Texte vers Voix',  color:'#7C3AED' },
    { key:'moore',  icon:'🇧🇫', label:'Moore',  sub:'Traduction',       color:'#D97706' },
    { key:'sign',   icon:'🤟', label:'Signes',  sub:'Texte vers Signes',color:'#A855F7' },
  ];

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Utilisez Chrome pour la reconnaissance vocale');
    const r = new SR();
    r.lang = user && user.preferred_language === 'en' ? 'en-US' : 'fr-FR';
    r.continuous = true; r.interimResults = true;
    r.onstart  = function(){ setListening(true); };
    r.onend    = function(){ setListening(false); setTranscript(''); };
    r.onresult = function(e) {
      var interim = '', final = '';
      for (var i = e.resultIndex; i < e.results.length; i++) {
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
    if (recognitionRef.current) recognitionRef.current.stop();
    setListening(false); setTranscript('');
  };

  const speakText = () => {
    if (!text.trim()) return;
    window.speechSynthesis.cancel();
    var u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR'; u.rate = 0.9;
    u.onstart = function(){ setSpeaking(true); };
    u.onend   = function(){ setSpeaking(false); };
    window.speechSynthesis.speak(u);
    setActiveMode('listen');
  };

  const translateMoore = async () => {
    if (!text.trim()) return;
    setLoadingMoore(true); setMoore(null); setActiveMode('moore');
    try {
      const res = await api.post('/moore/translate', { text: text.trim() });
      setMoore(res.data);
    } catch { setMoore({ found: false }); }
    finally { setLoadingMoore(false); }
  };

  const translateMulti = async (lang) => {
    if (!text.trim()) return;
    setLoadingTrans(true); setTranslation(null);
    try {
      const res = await api.post('/translate', { text: text.trim(), target_language: lang, source_language: 'fr' });
      setTranslation({ ...res.data, lang });
    } catch { setTranslation({ translated_text: 'Erreur', lang }); }
    finally { setLoadingTrans(false); }
  };

  const showSigns = () => {
    if (!text.trim()) return;
    var letters = text.toUpperCase().replace(/[^A-Z]/g, '').split('');
    setSignLetters(letters);
    setCurrentLetterIdx(0);
    setShowSignModal(true);
    setActiveMode('sign');
  };

  const playSigns = () => {
    if (isPlaying) {
      clearInterval(playIntervalRef.current);
      setIsPlaying(false);
      return;
    }
    setIsPlaying(true);
    setCurrentLetterIdx(0);
    var idx = 0;
    playIntervalRef.current = setInterval(function() {
      idx++;
      if (idx >= signLetters.length) { clearInterval(playIntervalRef.current); setIsPlaying(false); return; }
      setCurrentLetterIdx(idx);
    }, 1200);
  };

  useEffect(function() {
    return function() {
      clearInterval(playIntervalRef.current);
      window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const hasText = text.trim().length > 0;

  return (
    <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>
      <Sidebar/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Topbar */}
        <div style={{ padding:'12px 20px', background: T.bgSidebar, borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Mode Terrain</div>
            <div style={{ fontSize:11, color: T.textHint }}>Tous les outils en un seul endroit</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:10, fontWeight:500, padding:'3px 10px', borderRadius:99, background:'#FCEBEB', color:'#A32D2D' }}>RAPIDE</span>
            <button onClick={T.toggle} style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, cursor:'pointer', fontSize:14 }}>
              {T.dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        {/* Contenu scrollable */}
        <div style={{ flex:1, overflowY:'auto', padding:16 }}>
          <div style={{ maxWidth:640, margin:'0 auto' }}>

            {/* Grille modes */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
              {modes.map(function(m) {
                var isActive = activeMode === m.key || (m.key === 'voice' && listening);
                return (
                  <div key={m.key}
                    onClick={function(){
                      if (m.key === 'voice') { listening ? stopVoice() : startVoice(); }
                      else if (m.key === 'listen') speakText();
                      else if (m.key === 'moore') translateMoore();
                      else if (m.key === 'sign') showSigns();
                    }}
                    style={{ borderRadius:14, padding:'14px 10px', display:'flex', flexDirection:'column', alignItems:'center', gap:8,
                      border: '0.5px solid ' + (isActive ? m.color : T.border),
                      background: isActive ? T.bgHover : T.bgCard,
                      cursor:'pointer', transition:'all 0.2s' }}>
                    <div style={{ width:44, height:44, borderRadius:12, background: isActive ? m.color : T.bgHover, display:'flex', alignItems:'center', justifyContent:'center', fontSize:22, transition:'all 0.2s' }}>
                      {m.icon}
                    </div>
                    <div style={{ textAlign:'center' }}>
                      <div style={{ fontSize:13, fontWeight:500, color: isActive ? m.color : T.text }}>
                        {m.key === 'voice' && listening ? 'Arreter' : m.label}
                      </div>
                      <div style={{ fontSize:11, color: T.textHint, marginTop:2 }}>{m.sub}</div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Zone de texte */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'10px 14px', borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <span style={{ fontSize:11, fontWeight:500, color: T.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>
                  Zone de communication
                </span>
                {hasText && (
                  <button onClick={function(){ setText(''); setMoore(null); setTranslation(null); setActiveMode(null); }}
                    style={{ fontSize:11, color:'#E24B4A', background:'none', border:'none', cursor:'pointer' }}>
                    Effacer
                  </button>
                )}
              </div>
              <div style={{ padding:14 }}>

                {/* Indicateur ecoute */}
                {listening && (
                  <div style={{ display:'flex', alignItems:'center', gap:8, padding:'8px 12px', background:'#FCEBEB', border:'0.5px solid #F7C1C1', borderRadius:10, marginBottom:10 }}>
                    <div style={{ display:'flex', gap:3 }}>
                      {[1,2,3].map(function(i){
                        return <div key={i} style={{ width:3, height: i===2 ? 20 : 12, borderRadius:99, background:'#E24B4A', animation:'soundBar' + i + ' 0.8s ease-in-out infinite', animationDelay: (i * 0.15) + 's' }}/>;
                      })}
                    </div>
                    <span style={{ fontSize:13, color: T.textMuted, flex:1, fontStyle: transcript ? 'normal' : 'italic' }}>
                      {transcript || 'Parlez maintenant...'}
                    </span>
                  </div>
                )}

                <textarea
                  value={text}
                  onChange={function(e){ setText(e.target.value); }}
                  placeholder="Tapez ou parlez pour communiquer..."
                  rows={3}
                  style={{ width:'100%', padding:'12px 14px', borderRadius:12, background: T.bgInput, border:'0.5px solid ' + T.border, color: T.text, fontSize:14, outline:'none', resize:'none', lineHeight:1.6 }}
                />

                {/* Resultat Moore */}
                {loadingMoore && (
                  <div style={{ background:'#FEF9C3', border:'0.5px solid #FAC775', borderRadius:12, padding:12, marginTop:10, textAlign:'center', fontSize:13, color:'#854F0B' }}>
                    Traduction en cours...
                  </div>
                )}
                {moore && !loadingMoore && (
                  <div style={{ background: moore.found ? '#FEF9C3' : '#FCEBEB', border:'0.5px solid ' + (moore.found ? '#FAC775' : '#F7C1C1'), borderRadius:12, padding:14, marginTop:10 }}>
                    <div style={{ fontSize:10, fontWeight:500, color:'#854F0B', textTransform:'uppercase', letterSpacing:'.05em', marginBottom:6 }}>
                      Traduction Moore
                    </div>
                    {moore.found ? (
                      <div>
                        <div style={{ fontSize:20, fontWeight:500, color: T.text }}>{moore.moore}</div>
                        {moore.phonetic && <div style={{ fontSize:12, color:'#BA7517', marginTop:4 }}>/{moore.phonetic}/</div>}
                        <button onClick={function(){ var u = new SpeechSynthesisUtterance(moore.phonetic || moore.moore); u.lang='fr-FR'; u.rate=0.7; window.speechSynthesis.speak(u); }}
                          style={{ marginTop:8, fontSize:11, color:'#854F0B', background:'transparent', border:'0.5px solid #FAC775', borderRadius:8, padding:'4px 10px', cursor:'pointer' }}>
                          Ecouter en Moore
                        </button>
                      </div>
                    ) : (
                      <div style={{ fontSize:13, color:'#A32D2D' }}>Traduction non disponible</div>
                    )}
                  </div>
                )}

                {/* Resultat traduction */}
                {loadingTrans && (
                  <div style={{ background:'#EEF2FF', border:'0.5px solid #C4C0F0', borderRadius:12, padding:12, marginTop:10, textAlign:'center', fontSize:13, color:'#4F46E5' }}>
                    Traduction en cours...
                  </div>
                )}
                {translation && !loadingTrans && (
                  <div style={{ background:'#EEF2FF', border:'0.5px solid #C4C0F0', borderRadius:12, padding:14, marginTop:10 }}>
                    <div style={{ fontSize:10, fontWeight:500, color:'#4F46E5', textTransform:'uppercase', letterSpacing:'.05em', marginBottom:6 }}>
                      Traduction — {translation.lang === 'en' ? 'Anglais' : translation.lang === 'es' ? 'Espagnol' : translation.lang}
                    </div>
                    <div style={{ fontSize:18, fontWeight:500, color: T.text }}>{translation.translated_text}</div>
                    <button onClick={function(){ var u = new SpeechSynthesisUtterance(translation.translated_text); u.lang = translation.lang === 'en' ? 'en-US' : 'es-ES'; window.speechSynthesis.speak(u); }}
                      style={{ marginTop:8, fontSize:11, color:'#4F46E5', background:'transparent', border:'0.5px solid #C4C0F0', borderRadius:8, padding:'4px 10px', cursor:'pointer' }}>
                      Ecouter
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Actions rapides */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'10px 14px', borderBottom:'0.5px solid ' + T.border, fontSize:11, fontWeight:500, color: T.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>
                Actions rapides
              </div>
              <div style={{ padding:12, display:'flex', flexDirection:'column', gap:8 }}>
                <div>
                  <div style={{ fontSize:11, color: T.textHint, marginBottom:6 }}>Traduire le texte en :</div>
                  <div style={{ display:'flex', gap:6 }}>
                    {[
                      { lang:'en', flag:'🇬🇧', label:'Anglais' },
                      { lang:'es', flag:'🇪🇸', label:'Espagnol' },
                      { lang:'ar', flag:'🇸🇦', label:'Arabe' },
                    ].map(function(l) {
                      return (
                        <button key={l.lang} onClick={function(){ translateMulti(l.lang); }} disabled={!hasText}
                          style={{ flex:1, padding:'9px 6px', borderRadius:10, border:'0.5px solid ' + T.border, background: T.bgHover, color: hasText ? T.textMuted : T.textHint, fontSize:12, fontWeight:500, cursor: hasText ? 'pointer' : 'not-allowed' }}>
                          {l.flag} {l.label}
                        </button>
                      );
                    })}
                  </div>
                </div>
                <button onClick={speakText} disabled={!hasText || speaking}
                  style={{ padding:'11px', borderRadius:12, border:'none', color:'white', fontWeight:500, fontSize:13, cursor: !hasText || speaking ? 'not-allowed' : 'pointer', background: !hasText || speaking ? T.bgHover : '#059669' }}>
                  {speaking ? 'Lecture en cours...' : 'Lire a voix haute'}
                </button>
                <button onClick={showSigns} disabled={!hasText}
                  style={{ padding:'11px', borderRadius:12, border:'none', color:'white', fontWeight:500, fontSize:13, cursor: !hasText ? 'not-allowed' : 'pointer', background: !hasText ? T.bgHover : '#4F46E5' }}>
                  Voir en langue des signes
                </button>
              </div>
            </div>

            <div style={{ height:20 }}/>
          </div>
        </div>
      </div>

      {/* Modal Langue des Signes */}
      {showSignModal && (
        <div onClick={function(){ setShowSignModal(false); clearInterval(playIntervalRef.current); setIsPlaying(false); }}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.7)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:200, padding:20 }}>
          <div onClick={function(e){ e.stopPropagation(); }}
            style={{ background: T.bgCard, borderRadius:24, padding:24, width:'100%', maxWidth:480, border:'0.5px solid ' + T.border, maxHeight:'90vh', overflowY:'auto' }}>

            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
              <div>
                <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Langue des signes</div>
                <div style={{ fontSize:11, color: T.textHint, marginTop:2 }}>Alphabet ASL — lettre par lettre</div>
              </div>
              <button onClick={function(){ setShowSignModal(false); clearInterval(playIntervalRef.current); setIsPlaying(false); }}
                style={{ width:30, height:30, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, color: T.textMuted, cursor:'pointer', fontSize:14 }}>
                x
              </button>
            </div>

            {/* Lettre active */}
            <div style={{ textAlign:'center', marginBottom:16 }}>
              <HandSign letter={signLetters[currentLetterIdx]} size={180}/>
              <div style={{ fontSize:12, color: T.textHint, marginTop:10 }}>
                Lettre {currentLetterIdx + 1} sur {signLetters.length}
              </div>
            </div>

            {/* Toutes les lettres */}
            <div style={{ display:'flex', flexWrap:'wrap', gap:6, marginBottom:14, justifyContent:'center' }}>
              {signLetters.map(function(letter, i) {
                var isActive = i === currentLetterIdx;
                return (
                  <button key={i} onClick={function(){ setCurrentLetterIdx(i); }}
                    style={{ width:36, height:36, borderRadius:8, border:'0.5px solid ' + (isActive ? '#4F46E5' : T.border), background: isActive ? '#EEF2FF' : T.bgHover, color: isActive ? '#4F46E5' : T.textMuted, fontWeight:500, fontSize:14, cursor:'pointer', transition:'all 0.2s' }}>
                    {letter}
                  </button>
                );
              })}
            </div>

            {/* Navigation */}
            <div style={{ display:'flex', gap:8, marginBottom:12 }}>
              <button onClick={function(){ setCurrentLetterIdx(function(i){ return Math.max(0, i-1); }); }}
                disabled={currentLetterIdx === 0}
                style={{ flex:1, padding:'10px', borderRadius:10, border:'0.5px solid ' + T.border, background: T.bgHover, color: currentLetterIdx === 0 ? T.textHint : T.textMuted, cursor: currentLetterIdx === 0 ? 'not-allowed' : 'pointer', fontWeight:500, fontSize:13 }}>
                Precedent
              </button>
              <button onClick={playSigns}
                style={{ flex:1, padding:'10px', borderRadius:10, border:'none', background: isPlaying ? '#E24B4A' : '#4F46E5', color:'white', cursor:'pointer', fontWeight:500, fontSize:13 }}>
                {isPlaying ? 'Pause' : 'Animer'}
              </button>
              <button onClick={function(){ setCurrentLetterIdx(function(i){ return Math.min(signLetters.length-1, i+1); }); }}
                disabled={currentLetterIdx === signLetters.length-1}
                style={{ flex:1, padding:'10px', borderRadius:10, border:'0.5px solid ' + T.border, background: T.bgHover, color: currentLetterIdx === signLetters.length-1 ? T.textHint : T.textMuted, cursor: currentLetterIdx === signLetters.length-1 ? 'not-allowed' : 'pointer', fontWeight:500, fontSize:13 }}>
                Suivant
              </button>
            </div>

            {/* Mots courants */}
            <div style={{ borderTop:'0.5px solid ' + T.border, paddingTop:14 }}>
              <div style={{ fontSize:11, fontWeight:500, color: T.textMuted, textTransform:'uppercase', letterSpacing:'.05em', marginBottom:10 }}>
                Mots courants
              </div>
              <div style={{ display:'flex', gap:8, flexWrap:'wrap' }}>
                {Object.entries(LSF_WORDS).map(function(entry) {
                  var word = entry[0]; var data = entry[1];
                  return (
                    <button key={word} onClick={function(){ setText(data.label); }}
                      style={{ padding:'6px 14px', borderRadius:8, border:'0.5px solid ' + T.border, background: T.bgHover, color: T.textMuted, fontSize:12, fontWeight:500, cursor:'pointer' }}>
                      {data.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      <style>{'@keyframes soundBar1{0%,100%{height:6px}50%{height:18px}}@keyframes soundBar2{0%,100%{height:10px}50%{height:24px}}@keyframes soundBar3{0%,100%{height:6px}50%{height:14px}}'}</style>
    </div>
  );
}
