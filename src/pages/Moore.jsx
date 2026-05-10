import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';
import { useTheme } from '../context/ThemeContext';

export default function Moore() {
  const navigate                          = useNavigate();
  const [input, setInput]                 = useState('');
  const [result, setResult]               = useState(null);
  const [categories, setCategories]       = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [phrases, setPhrases]             = useState([]);
  const [loading, setLoading]             = useState(false);
  const [speaking, setSpeaking]           = useState(null);
  const T = useTheme();

  useEffect(() => {
    api.get('/moore/categories').then(res => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (!activeCategory) return;
    api.get(`/moore/dictionary?category=${activeCategory}`).then(res => setPhrases(res.data));
  }, [activeCategory]);

  const translate = async () => {
    if (!input.trim()) return;
    setLoading(true); setResult(null);
    try {
      const res = await api.post('/moore/translate', { text: input });
      setResult(res.data);
    } catch {
      setResult({ found: false, message: 'Erreur de connexion' });
    } finally { setLoading(false); }
  };

  const speak = (text, id) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR'; u.rate = 0.75;
    u.onstart = () => setSpeaking(id);
    u.onend   = () => setSpeaking(null);
    window.speechSynthesis.speak(u);
  };

  const catConfig = {
    salutations:    { icon:'👋', gradient:'linear-gradient(135deg,#4F46E5,#7C3AED)' },
    communication:  { icon:'💬', gradient:'linear-gradient(135deg,#7C3AED,#A855F7)' },
    urgences:       { icon:'🚨', gradient:'linear-gradient(135deg,#DC2626,#EF4444)' },
    services:       { icon:'🏪', gradient:'linear-gradient(135deg,#EA580C,#F97316)' },
    administration: { icon:'🏛️', gradient:'linear-gradient(135deg,#0F766E,#14B8A6)' },
  };

  const S = {
    page:     { minHeight:'100vh', background: T.bg, fontFamily:'var(--font-sans)' },
    header:   { background: T.bgSidebar, borderBottom:`0.5px solid ${T.border}`, padding:'14px 20px', display:'flex', alignItems:'center', gap:14 },
    backBtn:  { width:36, height:36, borderRadius:12, background: T.bgMsg, border:`1px solid ${T.inputBorder}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' },
    content:  { maxWidth:640, margin:'0 auto', padding:'20px 16px' },
    card:     { background: T.bgCard, border:`0.5px solid ${T.border}`, borderRadius:20, padding:20, marginBottom:16 },
    langBadge:{ display:'flex', alignItems:'center', gap:6, background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.25)', borderRadius:99, padding:'4px 12px', fontSize:12, fontWeight:600, color:'rgba(168,85,247,0.9)' },
    input:    { width:'100%', padding:'13px 16px', borderRadius:14, background: T.bgInput, border:`1px solid ${T.inputBorder}`, color: T.inputText, fontSize:14, outline:'none', marginBottom:12 },
    btn:      { width:'100%', padding:'13px', borderRadius:14, background:'linear-gradient(135deg,#4F46E5,#7C3AED)', border:'none', color:'white', fontWeight:700, fontSize:14, cursor:'pointer' },
    result:   (found) => ({ background: found ? 'linear-gradient(135deg,rgba(79,70,229,0.15),rgba(168,85,247,0.15))' : 'rgba(239,68,68,0.1)', border: `1px solid ${found ? 'rgba(168,85,247,0.25)' : 'rgba(239,68,68,0.25)'}`, borderRadius:16, padding:16, marginTop:12 }),
    catGrid:  { display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 },
    catBtn:   (active, gradient) => ({ display:'flex', alignItems:'center', gap:10, padding:'12px 14px', borderRadius:16, cursor:'pointer', border: active ? '1px solid rgba(168,85,247,0.5)' : `0.5px solid ${T.border}`, background: active ? 'rgba(168,85,247,0.15)' : T.bgHover, transition:'all 0.2s' }),
    catIcon:  (gradient) => ({ width:36, height:36, borderRadius:10, background:gradient, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }),
    phraseCard:{ background: T.bgHover, border:`0.5px solid ${T.border}`, borderRadius:14, padding:'12px 14px', display:'flex', alignItems:'center', gap:12, marginBottom:8 },
    speakBtn: (active) => ({ width:34, height:34, borderRadius:10, background: active ? 'rgba(168,85,247,0.3)' : 'rgba(168,85,247,0.1)', border:'1px solid rgba(168,85,247,0.25)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0, transition:'all 0.2s' }),
    secTitle: { fontSize:11, fontWeight:700, color: T.textHint, letterSpacing:'0.08em', textTransform:'uppercase', marginBottom:12 },
  };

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
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <div style={{ width:32, height:32, borderRadius:10, background:'linear-gradient(135deg,#4F46E5,#A855F7)', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{fontSize:16}}>🇧🇫</span>
            </div>
            <div>
              <div style={{ fontSize:15, fontWeight:700, color: T.text }}>Module Mooré</div>
              <div style={{ fontSize:11, color: T.textMuted }}>Traduction Français ↔ Mooré</div>
            </div>
          </div>
        </div>
        <div style={S.langBadge}>
          <span>🇫🇷</span> FR <span style={{opacity:0.5}}>→</span> <span>🇧🇫</span> Mooré
        </div>
      </div>

      <div style={S.content}>

        {/* Zone traduction */}
        <div style={S.card}>
          <div style={{ fontSize:12, fontWeight:600, color: T.textMuted, marginBottom:10 }}>
            Entrez une phrase en français
          </div>
          <textarea
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && (e.preventDefault(), translate())}
            placeholder="Ex: Bonjour, comment allez-vous ?"
            rows={2}
            style={{ ...S.input, resize:'none', lineHeight:1.5 }}
          />
          <button onClick={translate} disabled={loading || !input.trim()} style={S.btn}>
            {loading ? 'Traduction en cours...' : '🔍 Traduire en Mooré'}
          </button>

          {/* Résultat */}
          {result && (
            <div style={S.result(result.found)}>
              {result.found ? (
                <div>
                  <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
                    <span style={{ fontSize:11, fontWeight:600, color:'rgba(168,85,247,0.8)', textTransform:'uppercase', letterSpacing:'0.06em' }}>
                      Traduction trouvée
                    </span>
                    <span style={{ fontSize:10, background:'rgba(168,85,247,0.2)', color:'rgba(168,85,247,0.9)', padding:'2px 8px', borderRadius:99, border:'1px solid rgba(168,85,247,0.25)' }}>
                      {result.category}
                    </span>
                  </div>
                  <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12 }}>
                    <div>
                      <div style={{ fontSize:12, color: T.textMuted, marginBottom:4 }}>{result.french}</div>
                      <div style={{ fontSize:26, fontWeight:800, color: T.text, lineHeight:1.2 }}>{result.moore}</div>
                      {result.phonetic && (
                        <div style={{ fontSize:12, color:'rgba(168,85,247,0.7)', marginTop:4 }}>/{result.phonetic}/</div>
                      )}
                    </div>
                    <div style={{ display:'flex', gap:8, flexShrink:0 }}>
                      <button onClick={() => speak(result.french, 'fr')} style={S.speakBtn(speaking === 'fr')}>
                        <svg width="14" height="14" fill="none" stroke="rgba(168,85,247,0.8)" strokeWidth="2" viewBox="0 0 24 24">
                          <polygon points="11,5 6,9 2,9 2,15 6,15 11,19 11,5"/>
                          <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                        </svg>
                      </button>
                      {result.phonetic && (
                        <button onClick={() => speak(result.phonetic, 'moore')} style={S.speakBtn(speaking === 'moore')}>
                          <svg width="14" height="14" fill="none" stroke="rgba(168,85,247,0.8)" strokeWidth="2" viewBox="0 0 24 24">
                            <polygon points="11,5 6,9 2,9 2,15 6,15 11,19 11,5"/>
                            <path d="M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"/>
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:36, height:36, borderRadius:10, background:'rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                    <svg width="16" height="16" fill="none" stroke="#EF4444" strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
                    </svg>
                  </div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:600, color:'#FCA5A5' }}>Traduction non disponible</div>
                    <div style={{ fontSize:11, color:'rgba(252,165,165,0.6)', marginTop:2 }}>Essayez avec une phrase plus simple</div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Catégories */}
        <div style={{ marginBottom:14 }}>
          <div style={S.secTitle}>Phrases par catégorie</div>
          <div style={S.catGrid}>
            {categories.map(cat => {
              const cfg = catConfig[cat.key] || { icon:'📝', gradient:'linear-gradient(135deg,#4F46E5,#7C3AED)' };
              const active = activeCategory === cat.key;
              return (
                <div key={cat.key} onClick={() => setActiveCategory(active ? null : cat.key)} style={S.catBtn(active, cfg.gradient)}>
                  <div style={S.catIcon(cfg.gradient)}>
                    <span style={{fontSize:18}}>{cfg.icon}</span>
                  </div>
                  <div style={{ minWidth:0 }}>
                    <div style={{ fontSize:12, fontWeight:600, color: active ? '#E0D9FF' : T.textMuted, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                      {cat.label}
                    </div>
                    <div style={{ fontSize:11, color: T.textHint }}>{cat.count} phrases</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Liste des phrases */}
        {activeCategory && phrases.length > 0 && (
          <div style={S.card}>
            <div style={S.secTitle}>
              {categories.find(c => c.key === activeCategory)?.label}
            </div>
            {phrases.map(phrase => (
              <div key={phrase.id} style={S.phraseCard}>
                <div style={{ flex:1, minWidth:0 }}>
                  <div style={{ fontSize:11, color: T.textHint, marginBottom:2 }}>{phrase.french}</div>
                  <div style={{ fontSize:15, fontWeight:700, color: T.text }}>{phrase.moore}</div>
                  {phrase.phonetic && (
                    <div style={{ fontSize:11, color:'rgba(168,85,247,0.6)', marginTop:2 }}>/{phrase.phonetic}/</div>
                  )}
                </div>
                <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                  <button
                    onClick={() => { setInput(phrase.french); setResult(null); window.scrollTo(0,0); }}
                    style={{ width:34, height:34, borderRadius:10, background: T.bgHover, border:`1px solid ${T.inputBorder}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}
                    title="Utiliser cette phrase"
                  >
                    <svg width="13" height="13" fill="none" stroke={T.textHint} strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                      <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/>
                    </svg>
                  </button>
                  <button onClick={() => speak(phrase.french, phrase.id)} style={S.speakBtn(speaking === phrase.id)}>
                    <svg width="13" height="13" fill="none" stroke="rgba(168,85,247,0.8)" strokeWidth="2" viewBox="0 0 24 24">
                      <polygon points="11,5 6,9 2,9 2,15 6,15 11,19 11,5"/>
                      <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        <div style={{height:24}}/>
      </div>
    </div>
  );
}