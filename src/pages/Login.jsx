import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login }         = useAuth();
  const navigate          = useNavigate();
  const [form, setForm]   = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await login(form.email, form.password);
      navigate('/');
    } catch {
      setError('Email ou mot de passe incorrect');
    } finally { setLoading(false); }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background: 'linear-gradient(135deg, #0F0C29 0%, #1A1040 50%, #0F0C29 100%)' }}>

      {/* Cercles décoratifs */}
      <div style={{ position:'fixed', top:'-10%', right:'-5%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)', pointerEvents:'none' }}/>
      <div style={{ position:'fixed', bottom:'-10%', left:'-5%', width:350, height:350, borderRadius:'50%', background:'radial-gradient(circle, rgba(79,70,229,0.15) 0%, transparent 70%)', pointerEvents:'none' }}/>

      <div className="w-full max-w-md fade-in">

        {/* Logo */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background:'linear-gradient(135deg, #4F46E5, #A855F7)' }}>
            <svg className="w-8 h-8" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold gradient-text">SignoVoice</h1>
          <p style={{ color:'rgba(241,240,255,0.5)', fontSize:14, marginTop:6 }}>
            Communication sans frontières
          </p>
        </div>

        {/* Card */}
        <div className="glass-card p-8">
          <h2 className="text-xl font-bold mb-1" style={{ color:'#F1F0FF' }}>Connexion</h2>
          <p style={{ color:'rgba(241,240,255,0.5)', fontSize:13, marginBottom:24 }}>
            Bon retour parmi nous 👋
          </p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm"
              style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.3)', color:'#FCA5A5' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'rgba(241,240,255,0.5)', display:'block', marginBottom:6 }}>
                Adresse email
              </label>
              <input
                type="email"
                placeholder="vous@exemple.com"
                value={form.email}
                onChange={e => setForm({...form, email: e.target.value})}
                className="input-dark"
                style={{ width:'100%', padding:'12px 16px', fontSize:14 }}
                required
              />
            </div>
            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'rgba(241,240,255,0.5)', display:'block', marginBottom:6 }}>
                Mot de passe
              </label>
              <input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={e => setForm({...form, password: e.target.value})}
                className="input-dark"
                style={{ width:'100%', padding:'12px 16px', fontSize:14 }}
                required
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="btn-gradient"
              style={{ width:'100%', padding:'14px', fontSize:15, marginTop:6 }}
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </button>
          </form>

          <div style={{ textAlign:'center', marginTop:20, fontSize:13, color:'rgba(241,240,255,0.4)' }}>
            Pas encore de compte ?{' '}
            <Link to="/register" style={{ color:'#A855F7', fontWeight:600, textDecoration:'none' }}>
              S'inscrire
            </Link>
          </div>
          <div style={{ textAlign:'center', marginTop:10 }}>
            <button onClick={() => navigate('/home')}
             style={{ background:'none', border:'none', color:'rgba(168,85,247,0.6)', fontSize:12, cursor:'pointer' }}>
               ← Voir la présentation de l'app
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}