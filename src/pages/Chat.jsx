import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../config/api';
import echo from '../config/echo';

export default function Chat() {
  const { user, logout }                        = useAuth();
  const navigate                                = useNavigate();
  const T                                       = useTheme();
  const [conversations, setConvs]               = useState([]);
  const [activeConv, setActiveConv]             = useState(null);
  const [messages, setMessages]                 = useState([]);
  const [input, setInput]                       = useState('');
  const [listening, setListening]               = useState(false);
  const [transcript, setTranscript]             = useState('');
  const [showNewConv, setShowNewConv]           = useState(false);
  const [users, setUsers]                       = useState([]);
  const [translation, setTranslation]           = useState(null);
  const [translating, setTranslating]           = useState(false);
  const [targetLang, setTargetLang]             = useState('en');
  const [showTranslateModal, setShowTranslateModal] = useState(false);
  const [selectedMessage, setSelectedMessage]   = useState(null);
  const [speaking, setSpeaking]                 = useState(false);
  const [showConvList, setShowConvList]         = useState(true);
  const [notifCount, setNotifCount]             = useState(0);
  const recognitionRef                          = useRef(null);
  const messagesEndRef                          = useRef(null);

  useEffect(() => {
    api.get('/conversations').then(res => setConvs(res.data));
  }, []);

  useEffect(() => {
    if (!activeConv) return;
    api.get(`/conversations/${activeConv.id}/messages`).then(res => setMessages(res.data));
    const channel = echo.join(`conversation.${activeConv.id}`)
      .listen('.message.sent', e => {
        setMessages(prev => [...prev, e]);
        setNotifCount(p => p + 1);
      });
    return () => echo.leave(`conversation.${activeConv.id}`);
  }, [activeConv]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (content, type = 'text') => {
    window.speechSynthesis.cancel();
    if (!content.trim() || !activeConv) return;
    const res = await api.post(`/conversations/${activeConv.id}/messages`, { content, type });
    setMessages(prev => [...prev, res.data]);
    setInput('');
  };

  const startListening = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) return alert('Utilisez Chrome');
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
      if (final) { sendMessage(final.trim(), 'voice'); setTranscript(''); }
    };
    recognitionRef.current = r;
    r.start();
  };

  const stopListening = () => {
    recognitionRef.current?.stop();
    setListening(false); setTranscript('');
  };

  const speakMessage = (text) => {
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    u.onstart = () => setSpeaking(true);
    u.onend   = () => setSpeaking(false);
    window.speechSynthesis.speak(u);
  };

  const translateMessage = async (content) => {
    setTranslating(true); setTranslation(null);
    try {
      const res = await api.post('/translate', { text: content, target_language: targetLang, source_language: 'fr' });
      setTranslation(res.data);
    } catch { setTranslation({ translated_text: 'Erreur', source: 'none' }); }
    finally { setTranslating(false); }
  };

  const startNewConv = async () => {
  try {
    const res = await api.get('/users');
    const filtered = res.data.filter(u => u.id !== user?.id);
    setUsers(filtered);
    setShowNewConv(true);
  } catch (err) {
    console.error('Erreur chargement users:', err);
    alert('Impossible de charger les utilisateurs. Vérifiez que le serveur Laravel tourne.');
  }
};

  const openConversation = async (userId) => {
    const res = await api.post('/conversations/find-or-create', { user_id: userId });
    setActiveConv(res.data);
    setShowNewConv(false);
    const convs = await api.get('/conversations');
    setConvs(convs.data);
  };

  const getOther = conv => conv.user_one_id === user?.id ? conv.user_two : conv.user_one;

  const formatTime = (date) => {
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    if (diff < 86400000) return d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' });
    if (diff < 604800000) return d.toLocaleDateString('fr-FR', { weekday:'short' });
    return d.toLocaleDateString('fr-FR', { day:'numeric', month:'short' });
  };

  const langOptions = [
    { code:'en', label:'Anglais', flag:'🇬🇧' },
    { code:'es', label:'Espagnol', flag:'🇪🇸' },
    { code:'ar', label:'Arabe', flag:'🇸🇦' },
    { code:'moore', label:'Mooré', flag:'🇧🇫' },
  ];

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const navItems = [
    { icon:'⚡', label:'Mode Terrain',        path:'/terrain' },
    { icon:'🌍', label:'Module Mooré',         path:'/moore' },
    { icon:'📚', label:'Apprendre les signes', path:'/learn' },
    { icon:'🎯', label:'Quiz',                 path:'/quiz' },
    { icon:'📋', label:'Historique',           path:'/history' },
    { icon:'🤟', label:'Langue des signes',    path:'/sign-language' },
  ];

  return (
    <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>

      {/* ── Sidebar gauche ── */}
      <div style={{ width:240, background: T.bgSidebar, borderRight:`1px solid ${T.border}`, display:'flex', flexDirection:'column', flexShrink:0 }}>

        {/* Logo + toggle */}
        <div style={{ padding:'16px 16px 14px', borderBottom:`1px solid ${T.border}` }}>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <div style={{ width:40, height:40, borderRadius:12, background:'linear-gradient(135deg,#4F46E5,#A855F7)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
              <svg width="20" height="20" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              </svg>
            </div>
            <div style={{ flex:1 }}>
              <div style={{ fontSize:15, fontWeight:800, color: T.text }}>SignoVoice</div>
              <div style={{ fontSize:10, color:'rgba(168,85,247,0.8)', fontWeight:500 }}>Expert Learning</div>
            </div>
            <button
              onClick={() => setShowConvList(p => !p)}
              title={showConvList ? 'Masquer les conversations' : 'Afficher les conversations'}
              style={{ width:30, height:30, borderRadius:8, background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.3)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 }}>
              <svg width="14" height="14" fill="none" stroke="rgba(168,85,247,0.9)" strokeWidth="2" viewBox="0 0 24 24">
                {showConvList
                  ? <><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></>
                  : <><line x1="3" y1="6" x2="15" y2="6"/><line x1="3" y1="12" x2="15" y2="12"/><line x1="3" y1="18" x2="15" y2="18"/><polyline points="18,9 21,12 18,15"/></>
                }
              </svg>
            </button>
          </div>
        </div>

        {/* Navigation */}
        <div style={{ flex:1, padding:'12px 10px', display:'flex', flexDirection:'column', gap:2, overflowY:'auto' }}>
          {navItems.map(item => (
            <button key={item.path} onClick={() => navigate(item.path)}
              style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:12, border:'none', background:'transparent', cursor:'pointer', transition:'all 0.15s', width:'100%', textAlign:'left' }}
              onMouseEnter={e => e.currentTarget.style.background = T.bgHover}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <span style={{ fontSize:18, width:24, textAlign:'center' }}>{item.icon}</span>
              <span style={{ fontSize:13, fontWeight:500, color: T.textMuted }}>{item.label}</span>
            </button>
          ))}
        </div>

        {/* Nouvelle conversation */}
        <div style={{ padding:'12px 10px', borderTop:`1px solid ${T.border}` }}>
          <button onClick={startNewConv}
            style={{ display:'flex', alignItems:'center', gap:10, padding:'11px 14px', borderRadius:12, background:'linear-gradient(135deg,#4F46E5,#7C3AED)', border:'none', color:'white', cursor:'pointer', width:'100%', fontWeight:700, fontSize:13 }}>
            <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
              <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
            </svg>
            Nouvelle conversation
          </button>
        </div>

        {/* Aide + Déconnexion */}
        <div style={{ padding:'8px 10px 16px', display:'flex', flexDirection:'column', gap:2 }}>
          <button onClick={() => navigate('/help')}
            style={{ display:'flex', alignItems:'center', gap:12, padding:'9px 12px', borderRadius:12, border:'none', background:'transparent', cursor:'pointer', width:'100%', textAlign:'left' }}
            onMouseEnter={e => e.currentTarget.style.background = T.bgHover}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ fontSize:16 }}>❓</span>
            <span style={{ fontSize:13, color: T.textMuted }}>Aide</span>
          </button>
          <button onClick={() => { logout(); navigate('/login'); }}
            style={{ display:'flex', alignItems:'center', gap:12, padding:'9px 12px', borderRadius:12, border:'none', background:'transparent', cursor:'pointer', width:'100%', textAlign:'left' }}
            onMouseEnter={e => e.currentTarget.style.background = T.bgHover}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <svg width="16" height="16" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
              <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/>
              <polyline points="16,17 21,12 16,7"/>
              <line x1="21" y1="12" x2="9" y2="12"/>
            </svg>
            <span style={{ fontSize:13, color: T.textMuted }}>Déconnexion</span>
          </button>
        </div>
      </div>

      {/* ── Liste conversations (conditionnelle) ── */}
      {showConvList && (
        <div style={{ width:300, background: T.bgSidebar, borderRight:`1px solid ${T.border}`, display:'flex', flexDirection:'column', flexShrink:0 }}>
          <div style={{ padding:'16px 14px 12px' }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
              <span style={{ fontSize:14, fontWeight:700, color: T.text }}>Conversations récentes</span>
              <div style={{ display:'flex', gap:8 }}>

                {/* Cloche */}
                <button onClick={() => setNotifCount(0)} title="Marquer comme lu"
                  style={{ position:'relative', width:32, height:32, borderRadius:8, background: T.bgHover, border:`1px solid ${T.border}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                  <svg width="14" height="14" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
                  </svg>
                  {notifCount > 0 && (
                    <div style={{ position:'absolute', top:-4, right:-4, width:16, height:16, borderRadius:'50%', background:'#EF4444', fontSize:9, fontWeight:700, color:'white', display:'flex', alignItems:'center', justifyContent:'center' }}>
                      {notifCount}
                    </div>
                  )}
                </button>

                {/* Bouton thème */}
                <button onClick={T.toggle} title={T.dark ? 'Mode clair' : 'Mode sombre'}
                  style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:`1px solid ${T.border}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                  {T.dark ? (
                    <svg width="14" height="14" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
                      <circle cx="12" cy="12" r="5"/>
                      <line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/>
                      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/>
                      <line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/>
                      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/>
                    </svg>
                  ) : (
                    <svg width="14" height="14" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
                      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>
                    </svg>
                  )}
                </button>

                {/* Avatar */}
                <div onClick={() => navigate('/profile')}
                  style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#7C3AED,#EC4899)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:700, color:'white', cursor:'pointer' }}>
                  {initials}
                </div>
              </div>
            </div>

            {/* Recherche */}
            <div style={{ display:'flex', alignItems:'center', gap:8, background: T.bgHover, borderRadius:12, padding:'9px 14px', border:`1px solid ${T.border}` }}>
              <svg width="14" height="14" fill="none" stroke={T.textHint} strokeWidth="2" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
              </svg>
              <input placeholder="Rechercher une conversation..."
                style={{ background:'transparent', border:'none', color: T.text, fontSize:13, outline:'none', flex:1 }}/>
            </div>
          </div>

          {/* Liste */}
          <div style={{ flex:1, overflowY:'auto', padding:'0 8px' }}>
            {conversations.length === 0 ? (
              <div style={{ padding:'30px', textAlign:'center', color: T.textHint, fontSize:13 }}>Aucune conversation</div>
            ) : conversations.map(conv => {
              const other  = getOther(conv);
              const active = activeConv?.id === conv.id;
              return (
                <div key={conv.id} onClick={() => setActiveConv(conv)}
                  style={{ display:'flex', alignItems:'center', gap:10, padding:'11px 10px', borderRadius:14, cursor:'pointer', marginBottom:2, transition:'all 0.15s', background: active ? 'rgba(79,70,229,0.2)' : 'transparent', borderLeft: active ? '3px solid #7C3AED' : '3px solid transparent' }}
                  onMouseEnter={e => { if (!active) e.currentTarget.style.background = T.bgHover; }}
                  onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
                >
                  <div style={{ position:'relative', flexShrink:0 }}>
                    <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,#4F46E5,#A855F7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700, color:'white' }}>
                      {other?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ position:'absolute', bottom:1, right:1, width:10, height:10, borderRadius:'50%', background:'#34D399', border:`2px solid ${T.bgSidebar}` }}/>
                  </div>
                  <div style={{ flex:1, minWidth:0 }}>
                    <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center' }}>
                      <span style={{ fontSize:13, fontWeight:600, color: T.text, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis', maxWidth:130 }}>
                        {other?.name}
                      </span>
                      <span style={{ fontSize:10, color: T.textHint, flexShrink:0, marginLeft:4 }}>
                        {formatTime(conv.last_message_at || conv.created_at)}
                      </span>
                    </div>
                    <div style={{ fontSize:11, color: T.textMuted, marginTop:2, whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                      Cliquez pour discuter
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ── Zone principale ── */}
      {activeConv ? (
        <div style={{ flex:1, display:'flex', flexDirection:'column', minWidth:0, position:'relative', background: T.bg }}>

          {/* Header */}
          <div style={{ padding:'14px 20px', background: T.bgSidebar, borderBottom:`1px solid ${T.border}`, display:'flex', alignItems:'center', gap:12 }}>
            <div style={{ position:'relative' }}>
              <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,#4F46E5,#A855F7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:14, fontWeight:700, color:'white' }}>
                {getOther(activeConv)?.name?.charAt(0).toUpperCase()}
              </div>
              <div style={{ position:'absolute', bottom:1, right:1, width:10, height:10, borderRadius:'50%', background:'#34D399', border:`2px solid ${T.bgSidebar}` }}/>
            </div>
            <div>
              <div style={{ fontSize:14, fontWeight:700, color: T.text }}>{getOther(activeConv)?.name}</div>
              <div style={{ fontSize:11, color:'#34D399' }}>● En ligne</div>
            </div>
            <div style={{ marginLeft:'auto', display:'flex', gap:8 }}>
              <button onClick={() => { if (!messages.length) return; setSelectedMessage(messages[messages.length-1]); setShowTranslateModal(true); setTranslation(null); }}
                style={{ padding:'7px 14px', borderRadius:10, background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.25)', color:'rgba(168,85,247,0.9)', fontSize:12, fontWeight:600, cursor:'pointer' }}>
                🌍 Traduire
              </button>
              <button onClick={() => messages.length > 0 && speakMessage(messages[messages.length-1].content)}
                style={{ padding:'7px 14px', borderRadius:10, background:'rgba(79,70,229,0.15)', border:'1px solid rgba(79,70,229,0.25)', color:'rgba(148,138,255,0.9)', fontSize:12, fontWeight:600, cursor:'pointer' }}>
                🔊 Écouter
              </button>
            </div>
          </div>

          {/* Messages */}
          <div style={{ flex:1, overflowY:'auto', padding:'20px', display:'flex', flexDirection:'column', gap:14 }}>
            {messages.map(msg => {
              const mine = msg.sender_id === user?.id;
              return (
                <div key={msg.id} style={{ display:'flex', justifyContent: mine ? 'flex-end' : 'flex-start', gap:8, alignItems:'flex-end' }}>
                  {!mine && (
                    <div style={{ width:30, height:30, borderRadius:'50%', background:'linear-gradient(135deg,#4F46E5,#A855F7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:11, fontWeight:700, color:'white', flexShrink:0 }}>
                      {getOther(activeConv)?.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div style={{ maxWidth:'65%' }}>
                    {msg.type === 'voice' && (
                      <div style={{ fontSize:10, color: T.textHint, marginBottom:3, display:'flex', alignItems:'center', gap:4 }}>
                        <svg width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                          <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                          <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                        </svg>
                        Message vocal
                      </div>
                    )}
                    <div style={{ padding:'10px 14px', borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px', fontSize:14, lineHeight:1.5, background: mine ? 'linear-gradient(135deg,#4F46E5,#7C3AED)' : T.bgMsg, color: mine ? 'white' : T.text, border: mine ? 'none' : `1px solid ${T.border}` }}>
                      {msg.content}
                    </div>
                    <div style={{ fontSize:10, color: T.textHint, marginTop:4, textAlign: mine ? 'right' : 'left', display:'flex', gap:6, justifyContent: mine ? 'flex-end' : 'flex-start', alignItems:'center' }}>
                      {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' })}
                      {!mine && (
                        <button onClick={() => speakMessage(msg.content)}
                          style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(168,85,247,0.6)', padding:0, display:'flex' }}>
                          <svg width="11" height="11" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                            <polygon points="11,5 6,9 2,9 2,15 6,15 11,19 11,5"/>
                            <path d="M15.54 8.46a5 5 0 0 1 0 7.07"/>
                          </svg>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef}/>
          </div>

          {/* Indicateur écoute */}
          {listening && (
            <div style={{ padding:'10px 20px', background:'rgba(239,68,68,0.08)', borderTop:'1px solid rgba(239,68,68,0.15)', display:'flex', alignItems:'center', gap:10 }}>
              <div style={{ display:'flex', gap:3 }}>
                {[1,2,3].map(i => (
                  <div key={i} style={{ width:3, borderRadius:99, background:'#EF4444', animation:`soundBar${i} 0.8s ease-in-out infinite`, animationDelay:`${i*0.15}s`, height: i===2 ? 20 : 12 }}/>
                ))}
              </div>
              <span style={{ fontSize:13, color: T.textMuted, flex:1, fontStyle: transcript ? 'normal' : 'italic' }}>
                {transcript || 'Parlez maintenant...'}
              </span>
              <button onClick={stopListening} style={{ fontSize:11, color:'rgba(239,68,68,0.7)', background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', borderRadius:8, padding:'4px 8px', cursor:'pointer' }}>
                Annuler
              </button>
            </div>
          )}

          {/* Zone de saisie */}
          <div style={{ padding:'12px 20px', background: T.bgSidebar, borderTop:`1px solid ${T.border}`, display:'flex', gap:10, alignItems:'center' }}>
            <button onClick={listening ? stopListening : startListening}
              style={{ width:42, height:42, borderRadius:12, border:'none', background: listening ? 'linear-gradient(135deg,#EF4444,#DC2626)' : T.bgHover, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 }}>
              <svg width="16" height="16" fill="none" stroke={listening ? 'white' : T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
                <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
              </svg>
            </button>
            <input value={input} onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
              placeholder="Écrire un message..."
              style={{ flex:1, padding:'11px 16px', borderRadius:12, background: T.bgInput, border:`1px solid ${T.inputBorder}`, color: T.text, fontSize:14, outline:'none' }}/>
            <button onClick={() => sendMessage(input)}
              style={{ width:42, height:42, borderRadius:12, background:'linear-gradient(135deg,#4F46E5,#7C3AED)', border:'none', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 }}>
              <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
                <line x1="22" y1="2" x2="11" y2="13"/><polygon points="22,2 15,22 11,13 2,9 22,2"/>
              </svg>
            </button>
          </div>

        </div>

      ) : (
        /* ── Panneau vide ── */
        <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'space-between', padding:'40px 20px 30px', background: T.bg }}>
          <div style={{ flex:1, display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', gap:20, textAlign:'center' }}>
            <div style={{ width:120, height:120, borderRadius:28, background:'linear-gradient(135deg,rgba(79,70,229,0.3),rgba(168,85,247,0.3))', display:'flex', alignItems:'center', justifyContent:'center', border:'1px solid rgba(168,85,247,0.2)' }}>
              <svg width="52" height="52" fill="none" stroke="rgba(168,85,247,0.6)" strokeWidth="1.5" viewBox="0 0 24 24">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize:22, fontWeight:800, color: T.text, marginBottom:10 }}>Prêt à communiquer ?</div>
              <div style={{ fontSize:13, color: T.textMuted, maxWidth:320, lineHeight:1.7 }}>
                Sélectionnez une conversation ou commencez une nouvelle session d'apprentissage.
              </div>
            </div>
            <div style={{ display:'flex', gap:12, marginTop:8 }}>
              <button onClick={startNewConv}
                style={{ display:'flex', alignItems:'center', gap:8, padding:'12px 22px', borderRadius:14, background:'linear-gradient(135deg,#4F46E5,#7C3AED)', border:'none', color:'white', fontWeight:700, fontSize:14, cursor:'pointer' }}>
                <svg width="16" height="16" fill="none" stroke="white" strokeWidth="2.5" viewBox="0 0 24 24">
                  <line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>
                </svg>
                Nouvelle conversation
              </button>
              <button onClick={() => navigate('/learn')}
                style={{ padding:'12px 22px', borderRadius:14, background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.3)', color:'rgba(168,85,247,0.9)', fontWeight:700, fontSize:14, cursor:'pointer' }}>
                Explorer les cours
              </button>
            </div>
          </div>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', gap:16, width:'100%', maxWidth:400 }}>
            {[
              { value: conversations.length, label:'CONVERSATIONS' },
              { value: messages.length || '0', label:'MESSAGES' },
              { value: '100%', label:'PRÉCISION' },
            ].map((stat, i) => (
              <div key={i} style={{ textAlign:'center' }}>
                <div style={{ fontSize:28, fontWeight:900, color: T.text }}>{stat.value}</div>
                <div style={{ fontSize:10, fontWeight:600, color: T.textHint, letterSpacing:'0.08em', marginTop:2 }}>{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      <style>{`
        @keyframes soundBar1 { 0%,100%{height:6px} 50%{height:18px} }
        @keyframes soundBar2 { 0%,100%{height:10px} 50%{height:24px} }
        @keyframes soundBar3 { 0%,100%{height:6px} 50%{height:14px} }
      `}</style>

      {/* ── Modal nouvelle conversation (position:fixed — toujours visible) ── */}
      {showNewConv && (
        <div onClick={() => setShowNewConv(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'center', justifyContent:'center', zIndex:200, padding:20 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: T.bgCard, borderRadius:24, padding:24, width:'100%', maxWidth:420, border:`1px solid ${T.border}` }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:16 }}>
              <h3 style={{ fontSize:16, fontWeight:700, color: T.text }}>Nouvelle conversation</h3>
              <button onClick={() => setShowNewConv(false)}
                style={{ width:30, height:30, borderRadius:8, background: T.bgHover, border:`1px solid ${T.border}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
                <svg width="14" height="14" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                </svg>
              </button>
            </div>
            {users.length === 0 ? (
              <div style={{ textAlign:'center', color: T.textHint, fontSize:13, padding:'20px 0' }}>
                Aucun autre utilisateur disponible
              </div>
            ) : (
              <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                {users.map(u => (
                  <div key={u.id} onClick={() => openConversation(u.id)}
                    style={{ display:'flex', alignItems:'center', gap:12, padding:'12px 14px', borderRadius:14, cursor:'pointer', background: T.bgHover, border:`1px solid ${T.border}`, transition:'all 0.15s' }}
                    onMouseEnter={e => e.currentTarget.style.background = 'rgba(168,85,247,0.15)'}
                    onMouseLeave={e => e.currentTarget.style.background = T.bgHover}
                  >
                    <div style={{ width:40, height:40, borderRadius:'50%', background:'linear-gradient(135deg,#4F46E5,#A855F7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:15, fontWeight:700, color:'white', flexShrink:0 }}>
                      {u.name.charAt(0).toUpperCase()}
                    </div>
                    <div>
                      <div style={{ fontSize:14, fontWeight:600, color: T.text }}>{u.name}</div>
                      <div style={{ fontSize:12, color: T.textMuted }}>{u.email}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Modal traduction (position:fixed — toujours visible) ── */}
      {showTranslateModal && selectedMessage && (
        <div onClick={() => setShowTranslateModal(false)}
          style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.75)', display:'flex', alignItems:'flex-end', justifyContent:'center', zIndex:200 }}>
          <div onClick={e => e.stopPropagation()}
            style={{ background: T.bgCard, borderRadius:'24px 24px 0 0', padding:24, width:'100%', maxWidth:500, border:`1px solid ${T.border}` }}>
            <div style={{ width:36, height:4, background: T.border, borderRadius:99, margin:'0 auto 20px' }}/>
            <h3 style={{ fontSize:16, fontWeight:700, color: T.text, marginBottom:8 }}>Traduire le message</h3>
            <div style={{ background: T.bgHover, borderRadius:12, padding:'10px 14px', fontSize:13, color: T.textMuted, marginBottom:16, border:`1px solid ${T.border}` }}>
              "{selectedMessage.content}"
            </div>
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8, marginBottom:16 }}>
              {langOptions.map(lang => (
                <button key={lang.code} onClick={() => setTargetLang(lang.code)}
                  style={{ display:'flex', alignItems:'center', gap:8, padding:'10px 14px', borderRadius:12, cursor:'pointer', fontSize:13, fontWeight:600,
                    background: targetLang === lang.code ? 'linear-gradient(135deg,rgba(79,70,229,0.4),rgba(168,85,247,0.4))' : T.bgHover,
                    border: targetLang === lang.code ? '1px solid rgba(168,85,247,0.6)' : `1px solid ${T.border}`,
                    color: targetLang === lang.code ? '#E0D9FF' : T.textMuted }}>
                  <span style={{fontSize:18}}>{lang.flag}</span>{lang.label}
                </button>
              ))}
            </div>
            {translation && (
              <div style={{ background:'linear-gradient(135deg,rgba(79,70,229,0.2),rgba(168,85,247,0.2))', borderRadius:14, padding:'14px 16px', marginBottom:16, border:'1px solid rgba(168,85,247,0.25)' }}>
                <div style={{ fontSize:18, fontWeight:700, color: T.text }}>{translation.translated_text}</div>
                {translation.phonetic && <div style={{ fontSize:12, color:'rgba(168,85,247,0.7)', marginTop:4 }}>/{translation.phonetic}/</div>}
              </div>
            )}
            <button onClick={() => translateMessage(selectedMessage.content)} disabled={translating}
              style={{ width:'100%', padding:'14px', borderRadius:14, background:'linear-gradient(135deg,#4F46E5,#7C3AED)', border:'none', color:'white', fontWeight:700, fontSize:14, cursor:'pointer' }}>
              {translating ? 'Traduction...' : 'Traduire'}
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
