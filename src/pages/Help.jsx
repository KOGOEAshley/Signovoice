import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const FAQ = [
  {
    category: 'Communication',
    items: [
      { q: 'Comment envoyer un message vocal ?', a: 'Dans le chat, cliquez sur le bouton microphone (🎤) en bas à gauche de la zone de saisie. Parlez clairement, votre voix sera convertie en texte automatiquement.' },
      { q: 'Comment faire lire un message à voix haute ?', a: 'Cliquez sur le bouton 🔊 "Écouter" en haut à droite du chat. Le dernier message reçu sera lu à voix haute. Vous pouvez aussi cliquer sur l\'icône son à côté de chaque message.' },
      { q: 'Comment traduire un message ?', a: 'Cliquez sur 🌍 "Traduire" en haut du chat. Choisissez la langue cible (Anglais, Espagnol, Arabe ou Mooré) puis cliquez sur Traduire.' },
      { q: 'Comment démarrer une nouvelle conversation ?', a: 'Cliquez sur le bouton "+ Nouvelle conversation" dans la sidebar gauche. Choisissez l\'utilisateur avec qui vous souhaitez discuter.' },
    ]
  },
  {
    category: 'Langue des signes',
    items: [
      { q: 'Comment utiliser la reconnaissance de signes ?', a: 'Allez dans "Langue des signes" depuis la sidebar. Cliquez sur "Activer la caméra". Placez votre main face à la caméra sur un fond clair et bien éclairé. Maintenez chaque signe ~0.6 seconde pour le valider.' },
      { q: 'Quelles lettres sont reconnues ?', a: 'L\'application reconnaît les lettres A, B, C, D, E, F, G, H, I, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y de l\'alphabet ASL.' },
      { q: 'Comment voir les signes en images ?', a: 'Dans le Mode Terrain, tapez un texte et cliquez sur "Voir en langue des signes". Les images de l\'alphabet s\'afficheront lettre par lettre avec une animation.' },
    ]
  },
  {
    category: 'Module Mooré',
    items: [
      { q: 'Qu\'est-ce que le module Mooré ?', a: 'Le module Mooré permet de traduire des phrases du français vers le Mooré, la langue locale du Burkina Faso. Il contient un dictionnaire de phrases courantes organisées par catégories.' },
      { q: 'Comment traduire en Mooré ?', a: 'Allez dans "Module Mooré" depuis la sidebar. Tapez une phrase en français et cliquez sur "Traduire en Mooré". Vous pouvez aussi parcourir les catégories (Salutations, Urgences, Services...).' },
      { q: 'Comment entendre la prononciation Mooré ?', a: 'Après une traduction, cliquez sur le bouton 🔊 pour entendre la phonétique approximative du mot en Mooré.' },
    ]
  },
  {
    category: 'Mode Terrain',
    items: [
      { q: 'C\'est quoi le Mode Terrain ?', a: 'Le Mode Terrain est un espace tout-en-un qui regroupe tous les outils (voix, traduction, signes, Mooré) sur un seul écran. Idéal pour une communication rapide au marché, à l\'hôpital ou en administration.' },
      { q: 'Comment utiliser le Mode Terrain ?', a: 'Cliquez sur "Mode Terrain" dans la sidebar. Tapez ou parlez votre message, puis utilisez les boutons d\'action pour traduire, écouter, ou afficher en langue des signes.' },
    ]
  },
  {
    category: 'Compte et profil',
    items: [
      { q: 'Comment modifier mon profil ?', a: 'Cliquez sur votre avatar en haut à droite des conversations. Vous pouvez modifier votre nom, votre langue préférée et votre mot de passe.' },
      { q: 'Comment changer ma langue préférée ?', a: 'Allez dans votre profil, onglet "Préférences". Sélectionnez votre langue parmi Français, English, Español ou Mooré.' },
      { q: 'Comment supprimer une conversation ?', a: 'Allez dans "Historique" depuis la sidebar. Cliquez sur l\'icône poubelle à côté de la conversation à supprimer.' },
    ]
  },
];

export default function Help() {
  const navigate             = useNavigate();
  const T                    = useTheme();
  const [openCat, setOpenCat] = useState(0);
  const [openItem, setOpenItem] = useState(null);

  return (
    <div style={{ minHeight:'100vh', background:'#0D0B1E', fontFamily:'sans-serif' }}>

      {/* Header */}
      <div style={{ background:'linear-gradient(135deg,#1A1535,#241E45)', borderBottom:'1px solid rgba(255,255,255,0.06)', padding:'14px 20px', display:'flex', alignItems:'center', gap:14 }}>
        <button onClick={() => navigate('/')}
          style={{ width:36, height:36, borderRadius:12, background:'rgba(255,255,255,0.08)', border:'1px solid rgba(255,255,255,0.1)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 }}>
          <svg width="16" height="16" fill="none" stroke="rgba(241,240,255,0.7)" strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
        </button>
        <div>
          <div style={{ fontSize:15, fontWeight:700, color:'#F1F0FF' }}>❓ Centre d'aide</div>
          <div style={{ fontSize:11, color:'rgba(241,240,255,0.35)' }}>Questions fréquentes — SignoVoice</div>
        </div>
      </div>

      <div style={{ maxWidth:700, margin:'0 auto', padding:'24px 16px' }}>

        {/* Hero */}
        <div style={{ background:'linear-gradient(135deg,rgba(79,70,229,0.2),rgba(168,85,247,0.2))', border:'1px solid rgba(168,85,247,0.2)', borderRadius:20, padding:'28px 24px', textAlign:'center', marginBottom:24 }}>
          <div style={{ fontSize:40, marginBottom:12 }}>🤟</div>
          <div style={{ fontSize:20, fontWeight:800, color:'#F1F0FF', marginBottom:8 }}>Comment pouvons-nous vous aider ?</div>
          <div style={{ fontSize:13, color:'rgba(241,240,255,0.5)', lineHeight:1.7 }}>
            SignoVoice est une application de communication pour les personnes sourdes, muettes et entendantes.<br/>
            Retrouvez ici toutes les réponses à vos questions.
          </div>
        </div>

        {/* Catégories */}
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fit,minmax(130px,1fr))', gap:10, marginBottom:24 }}>
          {FAQ.map((cat, i) => (
            <button key={i} onClick={() => setOpenCat(i)}
              style={{ padding:'14px 10px', borderRadius:14, border:`1px solid ${openCat === i ? 'rgba(168,85,247,0.5)' : 'rgba(255,255,255,0.08)'}`, background: openCat === i ? 'linear-gradient(135deg,rgba(79,70,229,0.3),rgba(168,85,247,0.3))' : 'rgba(255,255,255,0.04)', cursor:'pointer', textAlign:'center' }}>
              <div style={{ fontSize:11, fontWeight:600, color: openCat === i ? '#E0D9FF' : 'rgba(241,240,255,0.5)', lineHeight:1.4 }}>{cat.category}</div>
              <div style={{ fontSize:10, color:'rgba(241,240,255,0.25)', marginTop:4 }}>{cat.items.length} questions</div>
            </button>
          ))}
        </div>

        {/* FAQ items */}
        <div style={{ background:'rgba(26,21,53,0.8)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:20, overflow:'hidden', marginBottom:24 }}>
          {FAQ[openCat].items.map((item, i) => (
            <div key={i} style={{ borderBottom: i < FAQ[openCat].items.length-1 ? '1px solid rgba(255,255,255,0.06)' : 'none' }}>
              <button onClick={() => setOpenItem(openItem === i ? null : i)}
                style={{ width:'100%', padding:'16px 20px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, background:'transparent', border:'none', cursor:'pointer', textAlign:'left' }}>
                <span style={{ fontSize:14, fontWeight:600, color:'#F1F0FF', lineHeight:1.4 }}>{item.q}</span>
                <svg width="16" height="16" fill="none" stroke="rgba(241,240,255,0.4)" strokeWidth="2" viewBox="0 0 24 24"
                  style={{ flexShrink:0, transform: openItem === i ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }}>
                  <polyline points="6,9 12,15 18,9"/>
                </svg>
              </button>
              {openItem === i && (
                <div style={{ padding:'0 20px 16px', fontSize:13, color:'rgba(241,240,255,0.6)', lineHeight:1.8, background:'rgba(168,85,247,0.05)' }}>
                  {item.a}
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Contact */}
        <div style={{ background:'rgba(26,21,53,0.8)', border:'1px solid rgba(255,255,255,0.08)', borderRadius:20, padding:'20px 24px', textAlign:'center' }}>
          <div style={{ fontSize:15, fontWeight:700, color:'#F1F0FF', marginBottom:6 }}>Vous ne trouvez pas votre réponse ?</div>
          <div style={{ fontSize:13, color:'rgba(241,240,255,0.4)', marginBottom:16 }}>Contactez l'équipe SignoVoice — Groupe 13</div>
          <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap' }}>
            {[
              { name:'Ashley KOGOE', role:'Frontend' },
              { name:'Ted Kienou',   role:'Backend' },
              { name:'Yasmine Z.',   role:'Design' },
            ].map((m, i) => (
              <div key={i} style={{ padding:'8px 16px', borderRadius:10, background:'rgba(168,85,247,0.1)', border:'1px solid rgba(168,85,247,0.2)' }}>
                <div style={{ fontSize:12, fontWeight:600, color:'rgba(168,85,247,0.9)' }}>{m.name}</div>
                <div style={{ fontSize:10, color:'rgba(241,240,255,0.3)' }}>{m.role}</div>
              </div>
            ))}
          </div>
        </div>

        <div style={{height:24}}/>
      </div>
    </div>
  );
}