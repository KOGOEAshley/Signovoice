import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';

const FAQ = [
  {
    category: 'Mode Terrain',
    icon: '⚡',
    items: [
      {
        q: "C'est quoi le Mode Terrain ?",
        a: "Le Mode Terrain est l'outil principal de SignoVoice. Il regroupe tous les outils de communication sur un seul ecran — voix, traduction Moore, langue des signes et synthese vocale. Il est concu pour les situations du quotidien comme le marche, l'hopital ou l'administration."
      },
      {
        q: "Comment utiliser le bouton Parler ?",
        a: "Cliquez sur le bouton Parler (icone microphone). Parlez clairement en francais. Votre voix est convertie en texte automatiquement dans la zone de communication. Fonctionne uniquement sur Chrome."
      },
      {
        q: "Comment faire lire un texte a voix haute ?",
        a: "Tapez ou dictez un texte dans la zone de communication, puis cliquez sur le bouton Ecouter ou sur le bouton Lire a voix haute en bas de la page. Le texte sera lu a voix haute par la synthese vocale."
      },
      {
        q: "Comment traduire en Moore depuis le Mode Terrain ?",
        a: "Tapez votre texte en francais dans la zone de communication, puis cliquez sur le bouton Moore (drapeau du Burkina Faso). La traduction en Moore apparait directement sous la zone de texte avec la phonetique."
      },
      {
        q: "Comment voir un texte en langue des signes ?",
        a: "Tapez votre texte dans la zone de communication puis cliquez sur Voir en langue des signes. Un modal s'ouvre avec les images des signes de chaque lettre, lettre par lettre. Vous pouvez naviguer manuellement ou utiliser le bouton Animer pour defiler automatiquement."
      },
      {
        q: "Comment traduire en anglais, espagnol ou arabe ?",
        a: "Dans la section Actions rapides en bas du Mode Terrain, cliquez sur le bouton de la langue souhaitee (Anglais, Espagnol ou Arabe). La traduction apparait sous la zone de texte."
      },
    ]
  },
  {
    category: 'Langue des signes',
    icon: '🤟',
    items: [
      {
        q: "Comment utiliser la reconnaissance de signes par camera ?",
        a: "Allez dans Langue des signes depuis la sidebar. Cliquez sur Activer la camera. Placez votre main face a la camera sur un fond clair et bien eclaire. Maintenez chaque signe environ 0.6 seconde pour le valider. La lettre detectee s'allume en violet dans la grille."
      },
      {
        q: "Quelles lettres sont reconnues par la camera ?",
        a: "L'application reconnait les lettres A, B, C, D, E, F, G, H, I, K, L, M, N, O, P, Q, R, S, T, U, V, W, X, Y de l'alphabet ASL (American Sign Language). Les lettres J et Z necessitent un mouvement et ne sont pas supportees."
      },
      {
        q: "La camera ne detecte rien, que faire ?",
        a: "Verifiez que vous utilisez Chrome (recommande). Assurez-vous d'avoir autorise l'acces a la camera. Placez votre main sur un fond clair avec un bon eclairage. Evitez les fonds encombres ou sombres. La barre de confiance indique si le signe est bien detecte."
      },
      {
        q: "Comment lire le texte forme par les signes ?",
        a: "Les lettres validees apparaissent dans la zone Texte forme. Une fois votre mot ou phrase complete, cliquez sur Lire a voix haute pour entendre le texte lu par la synthese vocale."
      },
      {
        q: "Comment voir les images des signes sans camera ?",
        a: "Dans le Mode Terrain, tapez votre texte puis cliquez sur Voir en langue des signes. Vous pouvez aussi aller dans la page Apprendre pour voir les signes de l'alphabet et des chiffres lettre par lettre."
      },
    ]
  },
  {
    category: 'Module Moore',
    icon: '🇧🇫',
    items: [
      {
        q: "Qu'est-ce que le module Moore ?",
        a: "Le module Moore permet de traduire des phrases du francais vers le Moore, la langue locale du Burkina Faso. Il contient un dictionnaire de plus de 60 phrases courantes organisees par categories avec phonetique et lecture audio."
      },
      {
        q: "Comment traduire une phrase en Moore ?",
        a: "Allez dans Module Moore depuis la sidebar. Tapez une phrase en francais et cliquez sur Traduire en Moore. Vous pouvez aussi parcourir les categories (Salutations, Urgences, Services, Administration, Communication) pour trouver des phrases utiles."
      },
      {
        q: "Comment entendre la prononciation Moore ?",
        a: "Apres une traduction, cliquez sur le bouton audio (icone haut-parleur) pour entendre la phonetique approximative du mot en Moore. Ce bouton est disponible aussi dans la liste des phrases par categorie."
      },
      {
        q: "Quelles categories de phrases sont disponibles ?",
        a: "Le dictionnaire Moore contient 5 categories : Salutations (bonjour, merci, comment allez-vous...), Urgences (au secours, appelez le medecin...), Services (marche, taxi, prix...), Administration (document, signer...) et Communication (oui, non, je ne comprends pas...)."
      },
      {
        q: "Puis-je utiliser le Moore depuis le Mode Terrain ?",
        a: "Oui ! Dans le Mode Terrain, tapez votre texte puis cliquez sur le bouton Moore. La traduction apparait directement sans quitter l'ecran, ce qui est ideal pour une communication rapide."
      },
    ]
  },
  {
    category: 'Apprendre et Quiz',
    icon: '📚',
    items: [
      {
        q: "Comment apprendre l'alphabet des signes ?",
        a: "Allez dans Apprendre depuis la sidebar. Choisissez entre Alphabet ASL (24 lettres) et Chiffres 1-10. Chaque signe est illustre par une image avec une description et une astuce. Cliquez sur J'ai appris ce signe pour progresser."
      },
      {
        q: "Comment fonctionne la progression dans Apprendre ?",
        a: "Chaque signe que vous marquez comme appris est comptabilise. La barre de progression en haut indique votre avancement global. Les signes appris apparaissent en vert dans la grille en bas de la page."
      },
      {
        q: "Comment fonctionne le Quiz ?",
        a: "Le quiz contient 15 questions melangees — soit identifier la lettre a partir d'une image de signe, soit identifier l'image correspondant a une lettre. Chaque question a un chronometre de 15 secondes. Votre score est affiche a la fin avec le detail de chaque reponse."
      },
      {
        q: "Quelle est la difference entre les types de questions du quiz ?",
        a: "Il y a deux types : Image vers lettre (vous voyez un signe et choisissez la lettre correspondante) et Lettre vers image (vous voyez une lettre et choisissez le bon signe parmi 4 images). Les deux types sont melanges dans chaque session."
      },
      {
        q: "Puis-je recommencer le quiz ?",
        a: "Oui, a la fin du quiz cliquez sur Recommencer pour relancer une nouvelle session avec les questions melangees differemment. Cliquez sur Reviser pour aller revoir les signes dans la page Apprendre avant de retenter."
      },
    ]
  },
  {
    category: 'Ma progression',
    icon: '📊',
    items: [
      {
        q: "A quoi sert la page Ma progression ?",
        a: "La page Ma progression affiche un tableau de bord de votre apprentissage : progression dans l'alphabet ASL, dans les chiffres, dans les phrases Moore, historique de vos quiz avec les scores, et un score global general."
      },
      {
        q: "Les statistiques sont-elles sauvegardees ?",
        a: "Actuellement les statistiques sont basees sur votre session en cours. Elles se reinitialisant si vous rechargez la page. Une prochaine version sauvegardera votre progression en base de donnees pour un suivi permanent."
      },
    ]
  },
  {
    category: 'Compte et parametres',
    icon: '👤',
    items: [
      {
        q: "Comment modifier mon profil ?",
        a: "Cliquez sur votre avatar en haut a droite de l'ecran d'accueil. Vous pouvez modifier votre nom, votre langue preferee et votre mot de passe dans les trois onglets disponibles."
      },
      {
        q: "Comment changer le theme clair / sombre ?",
        a: "Dans la sidebar en bas, cliquez sur le bouton Mode clair ou Mode sombre. Le theme est sauvegarde automatiquement et s'applique a toutes les pages de l'application."
      },
      {
        q: "Comment me deconnecter ?",
        a: "Cliquez sur Deconnexion en bas de la sidebar a gauche. Vous serez redirige vers la page de connexion."
      },
    ]
  },
];

export default function Help() {
  const T                       = useTheme();
  const [openCat, setOpenCat]   = useState(0);
  const [openItem, setOpenItem] = useState(null);

  return (
    <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>
      <Sidebar/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Topbar */}
        <div style={{ padding:'12px 20px', background: T.bgSidebar, borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Centre d aide</div>
            <div style={{ fontSize:11, color: T.textHint }}>Questions frequentes — SignoVoice</div>
          </div>
          <button onClick={T.toggle} style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, cursor:'pointer', fontSize:14 }}>
            {T.dark ? '☀️' : '🌙'}
          </button>
        </div>

        {/* Contenu */}
        <div style={{ flex:1, overflowY:'auto', padding:16 }}>
          <div style={{ maxWidth:700, margin:'0 auto' }}>

            {/* Hero */}
            <div style={{ background:'#EEF2FF', border:'0.5px solid #C4C0F0', borderRadius:16, padding:'24px 20px', textAlign:'center', marginBottom:16 }}>
              <div style={{ fontSize:36, marginBottom:10 }}>🤟</div>
              <div style={{ fontSize:18, fontWeight:500, color:'#1A1535', marginBottom:6 }}>
                Comment pouvons-nous vous aider ?
              </div>
              <div style={{ fontSize:13, color:'#9590B0', lineHeight:1.7, maxWidth:480, margin:'0 auto' }}>
                SignoVoice est une application de communication inclusive pour les personnes sourdes, muettes et entendantes au Burkina Faso.
              </div>
            </div>

            {/* Categories */}
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(140px,1fr))', gap:8, marginBottom:16 }}>
              {FAQ.map(function(cat, i) {
                var active = openCat === i;
                return (
                  <button key={i} onClick={function(){ setOpenCat(i); setOpenItem(null); }}
                    style={{ padding:'12px 8px', borderRadius:12,
                      border:'0.5px solid ' + (active ? '#4F46E5' : T.border),
                      background: active ? '#EEF2FF' : T.bgCard,
                      cursor:'pointer', textAlign:'center' }}>
                    <div style={{ fontSize:22, marginBottom:6 }}>{cat.icon}</div>
                    <div style={{ fontSize:11, fontWeight:500, color: active ? '#4F46E5' : T.textMuted, lineHeight:1.4 }}>
                      {cat.category}
                    </div>
                    <div style={{ fontSize:10, color: T.textHint, marginTop:3 }}>
                      {cat.items.length} questions
                    </div>
                  </button>
                );
              })}
            </div>

            {/* FAQ items */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:16 }}>
              {FAQ[openCat].items.map(function(item, i) {
                var isOpen = openItem === i;
                return (
                  <div key={i} style={{ borderBottom: i < FAQ[openCat].items.length-1 ? '0.5px solid ' + T.border : 'none' }}>
                    <button
                      onClick={function(){ setOpenItem(isOpen ? null : i); }}
                      style={{ width:'100%', padding:'14px 18px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, background:'transparent', border:'none', cursor:'pointer', textAlign:'left' }}>
                      <span style={{ fontSize:13, fontWeight:500, color: T.text, lineHeight:1.4 }}>{item.q}</span>
                      <svg width="16" height="16" fill="none" stroke={T.textHint} strokeWidth="2" viewBox="0 0 24 24"
                        style={{ flexShrink:0, transform: isOpen ? 'rotate(180deg)' : 'none', transition:'transform 0.2s' }}>
                        <polyline points="6,9 12,15 18,9"/>
                      </svg>
                    </button>
                    {isOpen && (
                      <div style={{ padding:'0 18px 14px', fontSize:13, color: T.textMuted, lineHeight:1.8, background: T.bgHover }}>
                        {item.a}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Contact equipe */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, padding:'18px 20px', textAlign:'center', marginBottom:16 }}>
              <div style={{ fontSize:14, fontWeight:500, color: T.text, marginBottom:4 }}>
                Vous ne trouvez pas votre reponse ?
              </div>
              <div style={{ fontSize:12, color: T.textHint, marginBottom:14 }}>
                Contactez l'equipe SignoVoice — Groupe 13
              </div>
              <div style={{ display:'flex', gap:10, justifyContent:'center', flexWrap:'wrap' }}>
                {[
                  { name:'Ashley KOGOE',  role:'Frontend' },
                  { name:'Ted Kienou',    role:'Backend'  },
                  { name:'Yasmine Z.',    role:'Design'   },
                ].map(function(m, i) {
                  return (
                    <div key={i} style={{ padding:'8px 16px', borderRadius:10, background:'#EEF2FF', border:'0.5px solid #C4C0F0' }}>
                      <div style={{ fontSize:12, fontWeight:500, color:'#4F46E5' }}>{m.name}</div>
                      <div style={{ fontSize:10, color:'#9590B0', marginTop:2 }}>{m.role}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div style={{ height:20 }}/>
          </div>
        </div>
      </div>
    </div>
  );
}
