import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';

export default function Sidebar() {
  const navigate    = useNavigate();
  const location    = useLocation();
  const { logout }  = useAuth();
  const T           = useTheme();

  const navItems = [
    { icon:'🏠', label:'Accueil',            path:'/'              },
    { icon:'⚡', label:'Mode Terrain',        path:'/terrain'       },
    { icon:'🌍', label:'Module Mooré',        path:'/moore'         },
    { icon:'📚', label:'Apprendre',           path:'/learn'         },
    { icon:'🎯', label:'Quiz',                path:'/quiz'          },
    { icon:'🤟', label:'Langue des signes',   path:'/sign-language' },
    { icon:'📋', label:'Historique',          path:'/history'       },
  ];

  return (
    <div style={{ width:220, background: T.bgSidebar, borderRight:`0.5px solid ${T.border}`, display:'flex', flexDirection:'column', flexShrink:0, height:'100vh' }}>
      {/* Logo */}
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

      {/* Navigation */}
      <div style={{ flex:1, padding:'10px 8px', display:'flex', flexDirection:'column', gap:2, overflowY:'auto' }}>
        {navItems.map(item => {
          const active = location.pathname === item.path;
          return (
            <button key={item.path} onClick={() => navigate(item.path)}
              style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 10px', borderRadius:8, border:'none', background: active ? '#F0EFFF' : 'transparent', cursor:'pointer', width:'100%', textAlign:'left', transition:'all .15s' }}
              onMouseEnter={e => { if (!active) e.currentTarget.style.background = T.bgHover; }}
              onMouseLeave={e => { if (!active) e.currentTarget.style.background = 'transparent'; }}
            >
              <span style={{ fontSize:16, width:22, textAlign:'center' }}>{item.icon}</span>
              <span style={{ fontSize:13, color: active ? '#4F46E5' : T.textMuted, fontWeight: active ? 500 : 400 }}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Aide + Déconnexion */}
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
  );
}