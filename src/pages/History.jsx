import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import api from '../config/api';
import Sidebar from '../components/Sidebar';

export default function History() {
  const { user }                          = useAuth();
  const navigate                          = useNavigate();
  const T                                 = useTheme();
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages]           = useState([]);
  const [activeConv, setActiveConv]       = useState(null);
  const [search, setSearch]               = useState('');
  const [loading, setLoading]             = useState(true);
  const [deleting, setDeleting]           = useState(null);
  const [view, setView]                   = useState('list');

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    setLoading(true);
    try {
      const res = await api.get('/conversations');
      setConversations(res.data);
    } finally { setLoading(false); }
  };

  const openConversation = async (conv) => {
    setActiveConv(conv);
    setView('detail');
    const res = await api.get(`/conversations/${conv.id}/messages`);
    setMessages(res.data);
  };

  const deleteConversation = async (convId) => {
    setDeleting(convId);
    try {
      await api.delete(`/conversations/${convId}`);
      setConversations(prev => prev.filter(c => c.id !== convId));
      if (activeConv?.id === convId) { setActiveConv(null); setView('list'); }
    } catch { alert('Erreur lors de la suppression'); }
    finally { setDeleting(null); }
  };

  const getOther = conv => conv.user_one_id === user?.id ? conv.user_two : conv.user_one;

  const filtered = conversations.filter(conv => {
    const other = getOther(conv);
    return other?.name?.toLowerCase().includes(search.toLowerCase());
  });

  const formatDate = (date) => {
    if (!date) return '—';
    const d = new Date(date);
    const now = new Date();
    const diff = now - d;
    if (diff < 86400000) return d.toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' });
    if (diff < 604800000) return d.toLocaleDateString('fr-FR', { weekday:'short' });
    return d.toLocaleDateString('fr-FR', { day:'numeric', month:'short' });
  };

  const formatFullDate = (date) => new Date(date).toLocaleDateString('fr-FR', {
    weekday:'long', day:'numeric', month:'long', year:'numeric', hour:'2-digit', minute:'2-digit'
  });

  const groupMessagesByDate = (msgs) => {
    const groups = {};
    msgs.forEach(msg => {
      const date = new Date(msg.created_at).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' });
      if (!groups[date]) groups[date] = [];
      groups[date].push(msg);
    });
    return groups;
  };

  const S = {
    page:       { minHeight:'100vh', background: T.bg, fontFamily:'var(--font-sans)' },
    header:     { background: T.bgSidebar, borderBottom:`0.5px solid ${T.border}`, padding:'14px 20px', display:'flex', alignItems:'center', gap:14 },
    backBtn:    { width:36, height:36, borderRadius:12, background: T.bgMsg, border:`1px solid ${T.inputBorder}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 },
    content:    { maxWidth:680, margin:'0 auto', padding:'20px 16px' },
    card:       { background: T.bgCard, border:`0.5px solid ${T.border}`, borderRadius:20, overflow:'hidden', marginBottom:16 },
    searchWrap: { padding:'12px 16px', borderBottom:`0.5px solid ${T.border}`, display:'flex', alignItems:'center', gap:10 },
    searchInp:  { flex:1, background:'transparent', border:'none', color: T.inputText, fontSize:14, outline:'none' },
    convItem:   (active) => ({ display:'flex', alignItems:'center', gap:12, padding:'14px 16px', borderBottom:`0.5px solid ${T.border}`, cursor:'pointer', transition:'all 0.2s', background: active ? 'rgba(168,85,247,0.1)' : 'transparent', borderLeft: active ? '3px solid rgba(168,85,247,0.6)' : '3px solid transparent' }),
    avatar:     { width:44, height:44, borderRadius:'50%', background:'linear-gradient(135deg,#4F46E5,#A855F7)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:16, color:'white', flexShrink:0 },
    delBtn:     { width:32, height:32, borderRadius:10, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.2)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0, transition:'all 0.2s' },
    msgBubble:  (mine) => ({ maxWidth:'75%', padding:'10px 14px', borderRadius: mine ? '16px 16px 4px 16px' : '16px 16px 16px 4px', fontSize:13, lineHeight:1.5, alignSelf: mine ? 'flex-end' : 'flex-start', background: mine ? 'linear-gradient(135deg,#4F46E5,#7C3AED)' : T.bgMsg, color: T.text, border: mine ? 'none' : `0.5px solid ${T.border}`, wordBreak:'break-word' }),
    dateSep:    { textAlign:'center', margin:'16px 0 8px', fontSize:11, color: T.textHint, position:'relative' },
  };

  return (
    
    <div style={S.page}>
        
      {/* Header */}
      <div style={S.header}>
        <button onClick={() => view === 'detail' ? setView('list') : navigate('/')} style={S.backBtn}>
          <svg width="16" height="16" fill="none" stroke="rgba(241,240,255,0.7)" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
        </button>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:15, fontWeight:700, color:'#F1F0FF' }}>
            {view === 'detail' && activeConv ? `Conv. avec ${getOther(activeConv)?.name}` : 'Historique'}
          </div>
          <div style={{ fontSize:11, color:'rgba(241,240,255,0.35)', marginTop:1 }}>
            {view === 'list' ? `${conversations.length} conversation${conversations.length > 1 ? 's' : ''}` : `${messages.length} message${messages.length > 1 ? 's' : ''}`}
          </div>
        </div>
        {view === 'detail' && activeConv && (
          <button
            onClick={() => { if (window.confirm('Supprimer cette conversation ?')) deleteConversation(activeConv.id); }}
            style={{ ...S.delBtn, width:'auto', padding:'6px 12px', fontSize:12, color:'#FCA5A5' }}
          >
            Supprimer
          </button>
        )}
      </div>

      <div style={S.content}>

        {/* Vue liste */}
        {view === 'list' && (
          <>
            {/* Barre de recherche */}
            <div style={S.card}>
              <div style={S.searchWrap}>
                <svg width="16" height="16" fill="none" stroke="rgba(241,240,255,0.3)" strokeWidth="2" viewBox="0 0 24 24">
                  <circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>
                </svg>
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Rechercher une conversation..."
                  style={S.searchInp}
                />
                {search && (
                  <button onClick={() => setSearch('')} style={{ background:'none', border:'none', cursor:'pointer', color:'rgba(241,240,255,0.3)' }}>✕</button>
                )}
              </div>

              {/* Stats rapides */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr', borderBottom:'1px solid rgba(255,255,255,0.06)' }}>
                {[
                  { label:'Conversations', value: conversations.length },
                  { label:'Ce mois',       value: conversations.filter(c => new Date(c.created_at) > new Date(Date.now() - 30*86400000)).length },
                  { label:'Aujourd\'hui',  value: conversations.filter(c => new Date(c.last_message_at) > new Date(Date.now() - 86400000)).length },
                ].map((stat, i) => (
                  <div key={i} style={{ padding:'12px 16px', borderRight: i < 2 ? '1px solid rgba(255,255,255,0.06)' : 'none', textAlign:'center' }}>
                    <div style={{ fontSize:20, fontWeight:800, color:'#F1F0FF' }}>{stat.value}</div>
                    <div style={{ fontSize:11, color:'rgba(241,240,255,0.35)', marginTop:2 }}>{stat.label}</div>
                  </div>
                ))}
              </div>

              {/* Liste des conversations */}
              {loading ? (
                <div style={{ padding:'30px', textAlign:'center', color:'rgba(241,240,255,0.3)', fontSize:13 }}>
                  Chargement...
                </div>
              ) : filtered.length === 0 ? (
                <div style={{ padding:'40px', textAlign:'center' }}>
                  <div style={{ fontSize:32, marginBottom:8 }}>💬</div>
                  <div style={{ fontSize:14, color:'rgba(241,240,255,0.4)', fontWeight:500 }}>
                    {search ? 'Aucune conversation trouvée' : 'Aucune conversation'}
                  </div>
                  <div style={{ fontSize:12, color:'rgba(241,240,255,0.25)', marginTop:4 }}>
                    {search ? 'Essayez un autre nom' : 'Démarrez une conversation depuis le chat'}
                  </div>
                </div>
              ) : filtered.map(conv => {
                const other = getOther(conv);
                return (
                  <div key={conv.id} style={S.convItem(activeConv?.id === conv.id)}>
                    <div style={S.avatar} onClick={() => openConversation(conv)}>
                      {other?.name?.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flex:1, minWidth:0 }} onClick={() => openConversation(conv)}>
                      <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:3 }}>
                        <div style={{ fontSize:14, fontWeight:600, color:'#F1F0FF', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                          {other?.name}
                        </div>
                        <div style={{ fontSize:11, color:'rgba(241,240,255,0.3)', flexShrink:0, marginLeft:8 }}>
                          {formatDate(conv.last_message_at || conv.created_at)}
                        </div>
                      </div>
                      <div style={{ fontSize:12, color:'rgba(241,240,255,0.35)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>
                        {other?.email}
                      </div>
                    </div>
                    <button
                      onClick={(e) => { e.stopPropagation(); if (window.confirm(`Supprimer la conversation avec ${other?.name} ?`)) deleteConversation(conv.id); }}
                      style={S.delBtn}
                      disabled={deleting === conv.id}
                    >
                      {deleting === conv.id ? (
                        <div style={{ width:12, height:12, border:'2px solid rgba(239,68,68,0.4)', borderTopColor:'#EF4444', borderRadius:'50%', animation:'spin 0.8s linear infinite' }}/>
                      ) : (
                        <svg width="13" height="13" fill="none" stroke="#EF4444" strokeWidth="2" viewBox="0 0 24 24">
                          <polyline points="3,6 5,6 21,6"/><path d="M19,6l-1,14a2,2,0,0,1-2,2H8a2,2,0,0,1-2-2L5,6"/><path d="M10,11v6"/><path d="M14,11v6"/><path d="M9,6V4h6v2"/>
                        </svg>
                      )}
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Vue détail */}
        {view === 'detail' && activeConv && (
          <div style={S.card}>
            {/* Info conversation */}
            <div style={{ padding:'14px 16px', borderBottom:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', gap:12 }}>
              <div style={S.avatar}>{getOther(activeConv)?.name?.charAt(0).toUpperCase()}</div>
              <div>
                <div style={{ fontSize:14, fontWeight:600, color:'#F1F0FF' }}>{getOther(activeConv)?.name}</div>
                <div style={{ fontSize:11, color:'rgba(241,240,255,0.35)' }}>
                  Conversation du {formatDate(activeConv.created_at)}
                </div>
              </div>
              <button
                onClick={() => navigate('/', { state: { openConv: activeConv } })}
                style={{ marginLeft:'auto', padding:'8px 14px', borderRadius:10, background:'linear-gradient(135deg,#4F46E5,#7C3AED)', border:'none', color:'white', fontSize:12, fontWeight:600, cursor:'pointer' }}
              >
                Reprendre
              </button>
            </div>

            {/* Messages groupés par date */}
            <div style={{ padding:'16px', display:'flex', flexDirection:'column', gap:0, maxHeight:500, overflowY:'auto' }}>
              {messages.length === 0 ? (
                <div style={{ textAlign:'center', color:'rgba(241,240,255,0.3)', fontSize:13, padding:'20px 0' }}>
                  Aucun message dans cette conversation
                </div>
              ) : (
                Object.entries(groupMessagesByDate(messages)).map(([date, msgs]) => (
                  <div key={date}>
                    <div style={S.dateSep}>
                      <span style={{ background:'rgba(26,21,53,0.9)', padding:'0 10px' }}>{date}</span>
                    </div>
                    <div style={{ display:'flex', flexDirection:'column', gap:8, marginBottom:8 }}>
                      {msgs.map(msg => (
                        <div key={msg.id} style={{ display:'flex', justifyContent: msg.sender_id === user?.id ? 'flex-end' : 'flex-start' }}>
                          <div style={S.msgBubble(msg.sender_id === user?.id)}>
                            {msg.type === 'voice' && (
                              <div style={{ fontSize:10, opacity:0.6, marginBottom:3, display:'flex', alignItems:'center', gap:4 }}>
                                <svg width="9" height="9" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                  <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
                                  <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
                                </svg>
                                Vocal
                              </div>
                            )}
                            <p style={{ margin:0 }}>{msg.content}</p>
                            <div style={{ fontSize:10, opacity:0.5, textAlign:'right', marginTop:4 }}>
                              {new Date(msg.created_at).toLocaleTimeString('fr-FR', { hour:'2-digit', minute:'2-digit' })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        <div style={{height:24}}/>
      </div>

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}