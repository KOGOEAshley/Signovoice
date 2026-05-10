import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { register }    = useAuth();
  const navigate        = useNavigate();
  const [form, setForm] = useState({ name:'', email:'', password:'', password_confirmation:'', preferred_language:'fr' });
  const [error, setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de l\'inscription');
    } finally { setLoading(false); }
  };

  const languages = [
    { code:'fr', label:'Français', flag:'🇫🇷' },
    { code:'en', label:'English',  flag:'🇬🇧' },
    { code:'es', label:'Español',  flag:'🇪🇸' },
    { code:'moore', label:'Mooré', flag:'🇧🇫' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4"
      style={{ background:'linear-gradient(135deg, #0F0C29 0%, #1A1040 50%, #0F0C29 100%)' }}>

      <div style={{ position:'fixed', top:'-10%', right:'-5%', width:400, height:400, borderRadius:'50%', background:'radial-gradient(circle, rgba(168,85,247,0.15) 0%, transparent 70%)', pointerEvents:'none' }}/>
      <div style={{ position:'fixed', bottom:'-10%', left:'-5%', width:350, height:350, borderRadius:'50%', background:'radial-gradient(circle, rgba(79,70,229,0.15) 0%, transparent 70%)', pointerEvents:'none' }}/>

      <div className="w-full max-w-md fade-in">

        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center"
            style={{ background:'linear-gradient(135deg, #4F46E5, #A855F7)' }}>
            <svg className="w-8 h-8" fill="none" stroke="white" strokeWidth="2" viewBox="0 0 24 24">
              <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"/>
              <path d="M19 10v2a7 7 0 0 1-14 0v-2"/>
            </svg>
          </div>
          <h1 className="text-3xl font-bold gradient-text">SignoVoice</h1>
          <p style={{ color:'rgba(241,240,255,0.5)', fontSize:14, marginTop:6 }}>Créez votre compte gratuit</p>
        </div>

        <div className="glass-card p-8">
          <h2 className="text-xl font-bold mb-1" style={{ color:'#F1F0FF' }}>Inscription</h2>
          <p style={{ color:'rgba(241,240,255,0.5)', fontSize:13, marginBottom:24 }}>
            Rejoignez la communauté SignoVoice 🇧🇫
          </p>

          {error && (
            <div className="mb-4 px-4 py-3 rounded-xl text-sm"
              style={{ background:'rgba(239,68,68,0.15)', border:'1px solid rgba(239,68,68,0.3)', color:'#FCA5A5' }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display:'flex', flexDirection:'column', gap:14 }}>
            {[
              { key:'name',                  type:'text',     label:'Nom complet',          placeholder:'Ashley KOGOE' },
              { key:'email',                 type:'email',    label:'Adresse email',         placeholder:'vous@exemple.com' },
              { key:'password',              type:'password', label:'Mot de passe',          placeholder:'••••••••' },
              { key:'password_confirmation', type:'password', label:'Confirmer le mot de passe', placeholder:'••••••••' },
            ].map(f => (
              <div key={f.key}>
                <label style={{ fontSize:12, fontWeight:600, color:'rgba(241,240,255,0.5)', display:'block', marginBottom:6 }}>
                  {f.label}
                </label>
                <input
                  type={f.type}
                  placeholder={f.placeholder}
                  value={form[f.key]}
                  onChange={e => setForm({...form, [f.key]: e.target.value})}
                  className="input-dark"
                  style={{ width:'100%', padding:'12px 16px', fontSize:14 }}
                  required
                />
              </div>
            ))}

            <div>
              <label style={{ fontSize:12, fontWeight:600, color:'rgba(241,240,255,0.5)', display:'block', marginBottom:8 }}>
                Langue préférée
              </label>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                {languages.map(lang => (
                  <button
                    key={lang.code}
                    type="button"
                    onClick={() => setForm({...form, preferred_language: lang.code})}
                    style={{
                      display:'flex', alignItems:'center', gap:8, padding:'10px 14px',
                      borderRadius:12, cursor:'pointer', transition:'all 0.2s', fontSize:13, fontWeight:600,
                      background: form.preferred_language === lang.code ? 'linear-gradient(135deg, rgba(79,70,229,0.4), rgba(168,85,247,0.4))' : 'rgba(255,255,255,0.05)',
                      border: form.preferred_language === lang.code ? '1px solid rgba(168,85,247,0.6)' : '1px solid rgba(255,255,255,0.08)',
                      color: form.preferred_language === lang.code ? '#E0D9FF' : 'rgba(241,240,255,0.5)',
                    }}
                  >
                    <span style={{fontSize:18}}>{lang.flag}</span>{lang.label}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-gradient"
              style={{ width:'100%', padding:'14px', fontSize:15, marginTop:6 }}
            >
              {loading ? 'Création...' : 'Créer mon compte'}
            </button>
          </form>

          <div style={{ textAlign:'center', marginTop:20, fontSize:13, color:'rgba(241,240,255,0.4)' }}>
            Déjà inscrit ?{' '}
            <Link to="/login" style={{ color:'#A855F7', fontWeight:600, textDecoration:'none' }}>
              Se connecter
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}