import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../config/api';
import { useTheme } from '../context/ThemeContext';

export default function Profile() {
  const { user, logout }              = useAuth();
  const navigate                      = useNavigate();
  const [tab, setTab]                 = useState('infos');
  const [form, setForm]               = useState({ name:'', preferred_language:'fr' });
  const [pwForm, setPwForm]           = useState({ current_password:'', password:'', password_confirmation:'' });
  const [success, setSuccess]         = useState('');
  const [error, setError]             = useState('');
  const [saving, setSaving]           = useState(false);
  const T = useTheme();

  useEffect(() => {
    if (user) setForm({ name: user.name, preferred_language: user.preferred_language || 'fr' });
  }, [user]);

  const saveProfile = async () => {
    setSaving(true); setSuccess(''); setError('');
    try {
      await api.put('/auth/profile', form);
      setSuccess('Profil mis à jour !');
    } catch { setError('Erreur lors de la mise à jour'); }
    finally { setSaving(false); }
  };

  const savePassword = async () => {
    setSaving(true); setSuccess(''); setError('');
    try {
      await api.put('/auth/change-password', pwForm);
      setSuccess('Mot de passe modifié !');
      setPwForm({ current_password:'', password:'', password_confirmation:'' });
    } catch (err) { setError(err.response?.data?.message || 'Mot de passe actuel incorrect'); }
    finally { setSaving(false); }
  };

  const languages = [
    { code:'fr',    label:'Français',  flag:'🇫🇷' },
    { code:'en',    label:'English',   flag:'🇬🇧' },
    { code:'es',    label:'Español',   flag:'🇪🇸' },
    { code:'moore', label:'Mooré',     flag:'🇧🇫' },
  ];

  const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2);

  const S = {
    page:    { minHeight:'100vh', background: T.bg, fontFamily:'var(--font-sans)' },
    header:  { background: T.bgSidebar, borderBottom:`0.5px solid ${T.border}`, padding:'14px 20px', display:'flex', alignItems:'center', gap:14 },
    backBtn: { width:36, height:36, borderRadius:12, background: T.bgMsg, border:`1px solid ${T.inputBorder}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer' },
    content: { maxWidth:560, margin:'0 auto', padding:'20px 16px' },
    card:    { background: T.bgCard, border:`0.5px solid ${T.border}`, borderRadius:20, padding:20, marginBottom:16 },
    input:   { width:'100%', padding:'12px 16px', borderRadius:14, background: T.bgInput, border:`1px solid ${T.inputBorder}`, color: T.inputText, fontSize:14, outline:'none' },
    label:   { fontSize:12, fontWeight:600, color: T.textMuted, display:'block', marginBottom:6 },
    btn:     { width:'100%', padding:'13px', borderRadius:14, background:'linear-gradient(135deg,#4F46E5,#7C3AED)', border:'none', color:'white', fontWeight:700, fontSize:14, cursor:'pointer', marginTop:8 },
  };

  return (
    <div style={S.page}>

      {/* Header */}
      <div style={S.header}>
        <button onClick={() => navigate('/')} style={S.backBtn}>
          <svg width="16" height="16" fill="none" stroke="rgba(241,240,255,0.7)" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
        </button>
        <span style={{ fontSize:15, fontWeight:700, color:'#F1F0FF' }}>Mon profil</span>
        <button onClick={() => { logout(); navigate('/login'); }}
          style={{ marginLeft:'auto', fontSize:11, color:'rgba(241,240,255,0.4)', background:'rgba(255,255,255,0.06)', border:'none', borderRadius:8, padding:'5px 10px', cursor:'pointer' }}>
          Déconnexion
        </button>
      </div>

      <div style={S.content}>

        {/* Avatar */}
        <div style={{ textAlign:'center', padding:'28px 0 20px' }}>
          <div style={{ width:80, height:80, borderRadius:'50%', background:'linear-gradient(135deg,#4F46E5,#A855F7,#EC4899)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 12px', fontSize:28, fontWeight:800, color:'white' }}>
            {initials}
          </div>
          <div style={{ fontSize:18, fontWeight:700, color:'#F1F0FF' }}>{user?.name}</div>
          <div style={{ fontSize:13, color:'rgba(241,240,255,0.4)', marginTop:4 }}>{user?.email}</div>
          <div style={{ display:'inline-block', marginTop:8, background:'rgba(52,211,153,0.15)', border:'1px solid rgba(52,211,153,0.3)', color:'#34D399', fontSize:11, fontWeight:600, padding:'3px 12px', borderRadius:99 }}>
            ● Actif
          </div>
        </div>

        {/* Onglets */}
        <div style={{ display:'flex', background:'rgba(255,255,255,0.04)', borderRadius:14, padding:4, marginBottom:16, border:'1px solid rgba(255,255,255,0.08)' }}>
          {[
            { key:'infos',       label:'Informations' },
            { key:'password',    label:'Mot de passe' },
            { key:'preferences', label:'Préférences' },
          ].map(t => (
            <button key={t.key} onClick={() => { setTab(t.key); setSuccess(''); setError(''); }}
              style={{ flex:1, padding:'10px 8px', borderRadius:10, border:'none', cursor:'pointer', fontSize:12, fontWeight:600, transition:'all 0.2s', background: tab === t.key ? 'linear-gradient(135deg,#4F46E5,#7C3AED)' : 'transparent', color: tab === t.key ? 'white' : 'rgba(241,240,255,0.4)' }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Alertes */}
        {success && (
          <div style={{ background:'rgba(52,211,153,0.1)', border:'1px solid rgba(52,211,153,0.25)', borderRadius:12, padding:'12px 16px', fontSize:13, color:'#34D399', marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" viewBox="0 0 24 24"><polyline points="20,6 9,17 4,12"/></svg>
            {success}
          </div>
        )}
        {error && (
          <div style={{ background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)', borderRadius:12, padding:'12px 16px', fontSize:13, color:'#FCA5A5', marginBottom:14, display:'flex', alignItems:'center', gap:8 }}>
            <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
            {error}
          </div>
        )}

        {/* Onglet Informations */}
        {tab === 'infos' && (
          <div style={S.card}>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              <div>
                <label style={S.label}>Nom complet</label>
                <input value={form.name} onChange={e => setForm({...form, name:e.target.value})} style={S.input}/>
              </div>
              <div>
                <label style={S.label}>Adresse email</label>
                <input value={user?.email || ''} disabled style={{ ...S.input, opacity:0.4, cursor:'not-allowed' }}/>
                <div style={{ fontSize:11, color:'rgba(241,240,255,0.3)', marginTop:4 }}>L'email ne peut pas être modifié</div>
              </div>
              <div>
                <label style={S.label}>Membre depuis</label>
                <div style={{ padding:'12px 16px', borderRadius:14, background:'rgba(255,255,255,0.04)', border:'1px solid rgba(255,255,255,0.07)', fontSize:14, color:'rgba(241,240,255,0.5)' }}>
                  {user?.created_at ? new Date(user.created_at).toLocaleDateString('fr-FR', { day:'numeric', month:'long', year:'numeric' }) : '—'}
                </div>
              </div>
              <button onClick={saveProfile} disabled={saving} style={S.btn}>
                {saving ? 'Enregistrement...' : 'Enregistrer les modifications'}
              </button>
            </div>
          </div>
        )}

        {/* Onglet Mot de passe */}
        {tab === 'password' && (
          <div style={S.card}>
            <div style={{ background:'rgba(168,85,247,0.1)', border:'1px solid rgba(168,85,247,0.2)', borderRadius:12, padding:'10px 14px', fontSize:12, color:'rgba(168,85,247,0.8)', marginBottom:16, display:'flex', alignItems:'center', gap:8 }}>
              <svg width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                <rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/>
              </svg>
              Choisissez un mot de passe d'au moins 8 caractères.
            </div>
            <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
              {[
                { key:'current_password',      label:'Mot de passe actuel' },
                { key:'password',              label:'Nouveau mot de passe' },
                { key:'password_confirmation', label:'Confirmer le nouveau' },
              ].map(f => (
                <div key={f.key}>
                  <label style={S.label}>{f.label}</label>
                  <input type="password" placeholder="••••••••" value={pwForm[f.key]} onChange={e => setPwForm({...pwForm, [f.key]:e.target.value})} style={S.input}/>
                </div>
              ))}
              <button onClick={savePassword} disabled={saving} style={S.btn}>
                {saving ? 'Modification...' : 'Changer le mot de passe'}
              </button>
            </div>
          </div>
        )}

        {/* Onglet Préférences */}
        {tab === 'preferences' && (
          <div style={{ display:'flex', flexDirection:'column', gap:14 }}>
            <div style={S.card}>
              <div style={{ fontSize:12, fontWeight:600, color:'rgba(241,240,255,0.4)', marginBottom:12 }}>Langue préférée</div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                {languages.map(lang => {
                  const active = form.preferred_language === lang.code;
                  return (
                    <button key={lang.code} onClick={() => setForm({...form, preferred_language:lang.code})}
                      style={{ display:'flex', alignItems:'center', gap:10, padding:'12px 14px', borderRadius:14, cursor:'pointer', transition:'all 0.2s', background: active ? 'linear-gradient(135deg,rgba(79,70,229,0.3),rgba(168,85,247,0.3))' : 'rgba(255,255,255,0.04)', border: active ? '1px solid rgba(168,85,247,0.5)' : '1px solid rgba(255,255,255,0.08)' }}>
                      <span style={{fontSize:22}}>{lang.flag}</span>
                      <span style={{ fontSize:13, fontWeight:600, color: active ? '#E0D9FF' : 'rgba(241,240,255,0.5)' }}>{lang.label}</span>
                      {active && (
                        <svg style={{marginLeft:'auto'}} width="14" height="14" fill="none" stroke="rgba(168,85,247,0.8)" strokeWidth="2.5" viewBox="0 0 24 24">
                          <polyline points="20,6 9,17 4,12"/>
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
              <button onClick={saveProfile} disabled={saving} style={S.btn}>
                {saving ? 'Sauvegarde...' : 'Sauvegarder les préférences'}
              </button>
            </div>

            <button onClick={() => { logout(); navigate('/login'); }}
              style={{ width:'100%', padding:'13px', borderRadius:14, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.25)', color:'#FCA5A5', fontWeight:700, fontSize:14, cursor:'pointer' }}>
              Se déconnecter
            </button>
          </div>
        )}

        <div style={{height:24}}/>
      </div>
    </div>
  );
}