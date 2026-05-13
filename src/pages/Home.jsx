import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Home() {
  const navigate  = useNavigate();
  const { user, logout } = useAuth();
  const T         = useTheme();

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const features = [
    { icon:'⚡', title:'Mode Terrain', desc:'Tous les outils en un seul endroit pour communiquer rapidement', badge:'Accès rapide', badgeBg:'#4F46E5', badgeColor:'white', bg:'#EEF2FF', border:'#C4C0F0', path:'/terrain', featured:true },
    { icon:'🌍', title:'Module Mooré', desc:'Traduction français ↔ Mooré avec phonétique', badge:'🇧🇫 Exclusif', badgeBg:'#EAF3DE', badgeColor:'#3B6D11', bg:'#FFFFFF', border: T.border, path:'/moore', featured:false },
    { icon:'🤟', title:'Langue des signes', desc:'Détection par caméra — alphabet ASL en temps réel', badge:'Caméra', badgeBg:'#FBEAF0', badgeColor:'#993556', bg:'#FFFFFF', border: T.border, path:'/sign-language', featured:false },
    { icon:'📚', title:'Apprendre & Quiz', desc:'Apprenez l\'alphabet ASL et testez vos connaissances', badge:'65% complété', badgeBg:'#FAEEDA', badgeColor:'#854F0B', bg:'#FFFFFF', border: T.border, path:'/learn', featured:false },
    { icon:'📊', title:'Ma progression', desc:'Suivez votre avancement dans l apprentissage des signes', badge:'Nouveau', badgeBg:'#EEF2FF', badgeColor:'#4F46E5', path:'/progress' },
  ];

  const navItems = [
    { icon:'🏠', label:'Accueil',            path:'/',             active:true  },
    { icon:'⚡', label:'Mode Terrain',        path:'/terrain',      active:false },
    { icon:'🌍', label:'Module Mooré',        path:'/moore',        active:false },
    { icon:'📚', label:'Apprendre',           path:'/learn',        active:false },
    { icon:'🎯', label:'Quiz',                path:'/quiz',         active:false },
    { icon:'🤟', label:'Langue des signes',   path:'/sign-language',active:false },
    
  ];

  return (
    <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>

      {/* Sidebar */}
      <div style={{ width:220, background: T.bgSidebar, borderRight:`0.5px solid ${T.border}`, display:'flex', flexDirection:'column', flexShrink:0 }}>
        <div style={{ padding:'16px', borderBottom:`0.5px solid ${T.border}`, display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:36, height:36, borderRadius:10, background:'#4F46E5', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <svg width="18" height="18" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            </svg>
          </div>
          <div>
            <div style={{ fontSize:14, fontWeight:500, color: T.text }}>SignoVoice</div>
            <div style={{ fontSize:10, color:'#A855F7' }}>Expert Learning</div>
          </div>
        </div>

        <div style={{ flex:1, padding:'10px 8px', display:'flex', flexDirection:'column', gap:2, overflowY:'auto' }}>
          {navItems.map(item => (
            <button key={item.path} onClick={() => navigate(item.path)}
              style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:8, border:'none', background: item.active ? '#F0EFFF' : 'transparent', cursor:'pointer', width:'100%', textAlign:'left', transition:'all .15s' }}
              onMouseEnter={e => { if (!item.active) e.currentTarget.style.background = T.bgHover; }}
              onMouseLeave={e => { if (!item.active) e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{ fontSize:16, width:22, textAlign:'center' }}>{item.icon}</span>
              <span style={{ fontSize:13, color: item.active ? '#4F46E5' : T.textMuted, fontWeight: item.active ? 500 : 400 }}>{item.label}</span>
            </button>
          ))}
        </div>

        <div style={{ padding:'10px 8px', borderTop:`0.5px solid ${T.border}`, display:'flex', flexDirection:'column', gap:2 }}>
          <button onClick={() => navigate('/help')}
            style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:8, border:'none', background:'transparent', cursor:'pointer', width:'100%' }}
            onMouseEnter={e => e.currentTarget.style.background = T.bgHover}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ fontSize:16 }}>❓</span>
            <span style={{ fontSize:13, color: T.textMuted }}>Aide</span>
          </button>
          <button onClick={() => { logout(); navigate('/login'); }}
            style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:8, border:'none', background:'transparent', cursor:'pointer', width:'100%' }}
            onMouseEnter={e => e.currentTarget.style.background = T.bgHover}
            onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
          >
            <span style={{ fontSize:16 }}>🚪</span>
            <span style={{ fontSize:13, color: T.textMuted }}>Déconnexion</span>
          </button>
        </div>
      </div>

      {/* Contenu principal */}
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Top bar */}
        <div style={{ padding:'12px 20px', background: T.bgSidebar, borderBottom:`0.5px solid ${T.border}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Bonjour, {user?.name?.split(' ')[0]} 👋</div>
            <div style={{ fontSize:11, color: T.textHint, marginTop:1 }}>Que souhaitez-vous faire aujourd'hui ?</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <button onClick={T.toggle}
              style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:`0.5px solid ${T.border}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' }}>
              <span style={{ fontSize:14 }}>{T.dark ? '☀️' : '🌙'}</span>
            </button>
            <div onClick={() => navigate('/profile')}
              style={{ width:32, height:32, borderRadius:'50%', background:'linear-gradient(135deg,#4F46E5,#A855F7)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:12, fontWeight:500, color:'white', cursor:'pointer' }}>
              {initials}
            </div>
          </div>
        </div>

        {/* Cards */}
        <div style={{ flex:1, overflowY:'auto', padding:16, display:'grid', gridTemplateColumns:'1fr 1fr', gap:12, alignContent:'start' }}>
          {features.map((f, i) => (
            <div key={i} onClick={() => navigate(f.path)}
              style={{ background: f.bg, borderRadius:12, border:`0.5px solid ${f.border}`, padding:16, cursor:'pointer', transition:'all .2s' }}
              onMouseEnter={e => { e.currentTarget.style.transform='translateY(-2px)'; e.currentTarget.style.boxShadow='0 4px 12px rgba(79,70,229,0.1)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; }}
            >
              <div style={{ fontSize:28, marginBottom:10 }}>{f.icon}</div>
              <div style={{ fontSize:13, fontWeight:500, color:'#1A1535', marginBottom:4 }}>{f.title}</div>
              <div style={{ fontSize:11, color:'#9590B0', lineHeight:1.5, marginBottom:10 }}>{f.desc}</div>
              <span style={{ fontSize:10, fontWeight:500, padding:'2px 8px', borderRadius:99, background: f.badgeBg, color: f.badgeColor }}>
                {f.badge}
              </span>
            </div>
          ))}
        </div>

        {/* Stats */}
        <div style={{ display:'flex', borderTop:`0.5px solid ${T.border}`, background: T.bgSidebar }}>
          {[
            { val:'24', label:'SIGNES APPRIS' },
            { val:'65%', label:'PROGRESSION' },
            { val:'60+', label:'PHRASES MOORÉ' },
            { val:'100%', label:'PRÉCISION' },
          ].map((s, i) => (
            <div key={i} style={{ flex:1, padding:'10px 14px', textAlign:'center', borderRight: i<3 ? `0.5px solid ${T.border}` : 'none' }}>
              <div style={{ fontSize:18, fontWeight:500, color:'#4F46E5' }}>{s.val}</div>
              <div style={{ fontSize:10, color: T.textHint, marginTop:2, letterSpacing:'.04em' }}>{s.label}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}