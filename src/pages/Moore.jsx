import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../config/api';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';

export default function Moore() {
  const navigate                            = useNavigate();
  const T                                   = useTheme();
  const [input, setInput]                   = useState('');
  const [result, setResult]                 = useState(null);
  const [categories, setCategories]         = useState([]);
  const [activeCategory, setActiveCategory] = useState(null);
  const [phrases, setPhrases]               = useState([]);
  const [loading, setLoading]               = useState(false);
  const [speaking, setSpeaking]             = useState(null);

  useEffect(() => {
    api.get('/moore/categories').then(res => setCategories(res.data));
  }, []);

  useEffect(() => {
    if (!activeCategory) return;
    api.get('/moore/dictionary?category=' + activeCategory).then(res => setPhrases(res.data));
  }, [activeCategory]);

  const translate = async () => {
    if (!input.trim()) return;
    setLoading(true); setResult(null);
    try {
      const res = await api.post('/moore/translate', { text: input });
      setResult(res.data);
    } catch {
      setResult({ found: false, message: 'Erreur de connexion' });
    } finally {
      setLoading(false);
    }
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
    salutations:    { icon:'👋', color:'#4F46E5' },
    communication:  { icon:'💬', color:'#7C3AED' },
    urgences:       { icon:'🚨', color:'#DC2626' },
    services:       { icon:'🏪', color:'#EA580C' },
    administration: { icon:'🏛️', color:'#0F766E' },
  };

  return (
    <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>
      <Sidebar/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Topbar */}
        <div style={{ padding:'12px 20px', background: T.bgSidebar, borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:32, height:32, borderRadius:10, background:'#4F46E5', display:'flex', alignItems:'center', justifyContent:'center' }}>
              <span style={{ fontSize:16 }}>🇧🇫</span>
            </div>
            <div>
              <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Module Moore</div>
              <div style={{ fontSize:11, color: T.textHint }}>Traduction Francais vers Moore</div>
            </div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:8 }}>
            <span style={{ fontSize:11, padding:'4px 10px', borderRadius:99, background:'#EEF2FF', color:'#4F46E5', fontWeight:500 }}>
              FR → Moore
            </span>
            <button onClick={T.toggle}
              style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, cursor:'pointer', fontSize:14 }}>
              {T.dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        {/* Contenu scrollable */}
        <div style={{ flex:1, overflowY:'auto', padding:16 }}>
          <div style={{ maxWidth:640, margin:'0 auto' }}>

            {/* Zone traduction */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, padding:20, marginBottom:16 }}>
              <div style={{ fontSize:12, fontWeight:500, color: T.textMuted, marginBottom:10 }}>
                Entrez une phrase en francais
              </div>
              <textarea
                value={input}
                onChange={function(e){ setInput(e.target.value); }}
                onKeyDown={function(e){ if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); translate(); } }}
                placeholder="Ex: Bonjour, comment allez-vous ?"
                rows={2}
                style={{ width:'100%', padding:'12px 14px', borderRadius:12, background: T.bgInput, border:'0.5px solid ' + T.border, color: T.text, fontSize:14, outline:'none', marginBottom:12, resize:'none', lineHeight:1.5 }}
              />
              <button onClick={translate} disabled={loading || !input.trim()}
                style={{ width:'100%', padding:'12px', borderRadius:12, background: loading || !input.trim() ? T.bgHover : '#4F46E5', border:'none', color: loading || !input.trim() ? T.textHint : 'white', fontWeight:500, fontSize:14, cursor: loading || !input.trim() ? 'not-allowed' : 'pointer' }}>
                {loading ? 'Traduction en cours...' : 'Traduire en Moore'}
              </button>

              {/* Resultat */}
              {result && (
                <div style={{ background: result.found ? '#EEF2FF' : '#FCEBEB', border:'0.5px solid ' + (result.found ? '#C4C0F0' : '#F7C1C1'), borderRadius:14, padding:16, marginTop:12 }}>
                  {result.found ? (
                    <div>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:10 }}>
                        <span style={{ fontSize:11, fontWeight:500, color:'#4F46E5', textTransform:'uppercase', letterSpacing:'.05em' }}>
                          Traduction trouvee
                        </span>
                        <span style={{ fontSize:10, background:'#EEF2FF', color:'#4F46E5', padding:'2px 8px', borderRadius:99, border:'0.5px solid #C4C0F0' }}>
                          {result.category}
                        </span>
                      </div>
                      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:12 }}>
                        <div>
                          <div style={{ fontSize:12, color: T.textMuted, marginBottom:4 }}>{result.french}</div>
                          <div style={{ fontSize:26, fontWeight:500, color: T.text, lineHeight:1.2 }}>{result.moore}</div>
                          {result.phonetic && (
                            <div style={{ fontSize:12, color:'#4F46E5', marginTop:4 }}>/{result.phonetic}/</div>
                          )}
                        </div>
                        <div style={{ display:'flex', gap:8, flexShrink:0 }}>
                          <button onClick={function(){ speak(result.french, 'fr'); }}
                            style={{ width:34, height:34, borderRadius:10, background: speaking === 'fr' ? '#EEF2FF' : T.bgHover, border:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                            <svg width="14" height="14" fill="none" stroke="#4F46E5" strokeWidth="2" viewBox="0 0 24 24">
                              <polygon points="11,5 6,9 2,9 2,15 6,15 11,19 11,5"/>
                              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                            </svg>
                          </button>
                          {result.phonetic && (
                            <button onClick={function(){ speak(result.phonetic, 'moore'); }}
                              style={{ width:34, height:34, borderRadius:10, background: speaking === 'moore' ? '#EEF2FF' : T.bgHover, border:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                              <svg width="14" height="14" fill="none" stroke="#4F46E5" strokeWidth="2" viewBox="0 0 24 24">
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
                      <div style={{ width:36, height:36, borderRadius:10, background:'#FCEBEB', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
                        <svg width="16" height="16" fill="none" stroke="#E24B4A" strokeWidth="2" viewBox="0 0 24 24">
                          <circle cx="12" cy="12" r="10"/>
                          <line x1="12" y1="8" x2="12" y2="12"/>
                          <line x1="12" y1="16" x2="12.01" y2="16"/>
                        </svg>
                      </div>
                      <div>
                        <div style={{ fontSize:13, fontWeight:500, color:'#A32D2D' }}>Traduction non disponible</div>
                        <div style={{ fontSize:11, color:'#E24B4A', marginTop:2 }}>Essayez avec une phrase plus simple</div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Categories */}
            <div style={{ marginBottom:14 }}>
              <div style={{ fontSize:11, fontWeight:500, color: T.textMuted, letterSpacing:'.05em', textTransform:'uppercase', marginBottom:10 }}>
                Phrases par categorie
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {categories.map(function(cat) {
                  var cfg    = catConfig[cat.key] || { icon:'📝', color:'#4F46E5' };
                  var active = activeCategory === cat.key;
                  return (
                    <div key={cat.key}
                      onClick={function(){ setActiveCategory(active ? null : cat.key); }}
                      style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 14px', borderRadius:12, cursor:'pointer',
                        border: '0.5px solid ' + (active ? '#4F46E5' : T.border),
                        background: active ? '#EEF2FF' : T.bgCard,
                        transition:'all 0.2s' }}>
                      <div style={{ width:36, height:36, borderRadius:10, background: active ? '#4F46E5' : T.bgHover, display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0, transition:'all 0.2s' }}>
                        <span style={{ fontSize:18 }}>{cfg.icon}</span>
                      </div>
                      <div style={{ minWidth:0 }}>
                        <div style={{ fontSize:12, fontWeight:500, color: active ? '#4F46E5' : T.textMuted, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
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
              <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:16 }}>
                <div style={{ padding:'12px 16px', borderBottom:'0.5px solid ' + T.border, fontSize:11, fontWeight:500, color: T.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>
                  {(categories.find(function(c){ return c.key === activeCategory; }) || {}).label}
                </div>
                <div style={{ padding:12, display:'flex', flexDirection:'column', gap:8 }}>
                  {phrases.map(function(phrase) {
                    return (
                      <div key={phrase.id}
                        style={{ background: T.bgHover, border:'0.5px solid ' + T.border, borderRadius:12, padding:'12px 14px', display:'flex', alignItems:'center', gap:12 }}>
                        <div style={{ flex:1, minWidth:0 }}>
                          <div style={{ fontSize:11, color: T.textHint, marginBottom:2 }}>{phrase.french}</div>
                          <div style={{ fontSize:15, fontWeight:500, color: T.text }}>{phrase.moore}</div>
                          {phrase.phonetic && (
                            <div style={{ fontSize:11, color:'#4F46E5', marginTop:2 }}>/{phrase.phonetic}/</div>
                          )}
                        </div>
                        <div style={{ display:'flex', gap:6, flexShrink:0 }}>
                          <button
                            onClick={function(){ setInput(phrase.french); setResult(null); }}
                            title="Utiliser cette phrase"
                            style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                            <svg width="13" height="13" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
                              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                              <path d="M18.5 2.5a2.12 2.12 0 0 1 3 3L12 15l-4 1 1-4Z"/>
                            </svg>
                          </button>
                          <button
                            onClick={function(){ speak(phrase.french, phrase.id); }}
                            style={{ width:32, height:32, borderRadius:8, background: speaking === phrase.id ? '#EEF2FF' : T.bgHover, border:'0.5px solid ' + (speaking === phrase.id ? '#4F46E5' : T.border), display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                            <svg width="13" height="13" fill="none" stroke="#4F46E5" strokeWidth="2" viewBox="0 0 24 24">
                              <polygon points="11,5 6,9 2,9 2,15 6,15 11,19 11,5"/>
                              <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                            </svg>
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            <div style={{ height:24 }}/>
          </div>
        </div>
      </div>
    </div>
  );
}
