import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const ALPHABET = [
  { letter:'A', desc:'Poing fermé, pouce sur le côté',                    tip:'Le pouce ne couvre pas les doigts' },
  { letter:'B', desc:'4 doigts droits et serrés, pouce replié',           tip:'La paume fait face à l\'avant' },
  { letter:'C', desc:'Main courbée en forme de C',                        tip:'Comme tenir un verre' },
  { letter:'D', desc:'Index droit, autres forment un O avec le pouce',    tip:'Le D ressemble à sa forme écrite' },
  { letter:'E', desc:'Tous les doigts courbés vers la paume',             tip:'Les ongles touchent presque la paume' },
  { letter:'F', desc:'Index et pouce forment un cercle, 3 autres étendus',tip:'Comme le signe OK' },
  { letter:'G', desc:'Index et pouce pointent horizontalement',           tip:'Comme pointer du doigt' },
  { letter:'H', desc:'Index et majeur étendus horizontalement côte à côte',tip:'2 doigts à l\'horizontale' },
  { letter:'I', desc:'Seul l\'auriculaire étendu',                        tip:'Le petit doigt seul' },
  { letter:'K', desc:'Index et majeur en V, pouce entre les deux',        tip:'Pouce entre index et majeur' },
  { letter:'L', desc:'Index droit vers le haut, pouce étendu vers la gauche', tip:'Forme la lettre L' },
  { letter:'M', desc:'3 doigts repliés sur le pouce',                     tip:'Index, majeur, annulaire sur le pouce' },
  { letter:'N', desc:'2 doigts repliés sur le pouce',                     tip:'Index et majeur sur le pouce' },
  { letter:'O', desc:'Tous les doigts forment un O avec le pouce',        tip:'Comme le signe zéro' },
  { letter:'P', desc:'Comme K mais pointé vers le bas',                   tip:'K inversé vers le sol' },
  { letter:'Q', desc:'Index et pouce pointent vers le bas',               tip:'G inversé vers le sol' },
  { letter:'R', desc:'Index et majeur croisés',                           tip:'Les deux doigts se croisent' },
  { letter:'S', desc:'Poing fermé, pouce posé sur les doigts',            tip:'Différent de A — le pouce couvre les doigts' },
  { letter:'T', desc:'Pouce glissé entre index et majeur',                tip:'Poing avec pouce entre 2 doigts' },
  { letter:'U', desc:'Index et majeur étendus et collés',                 tip:'2 doigts droits et collés' },
  { letter:'V', desc:'Index et majeur étendus et écartés',                tip:'Signe de la victoire ou paix' },
  { letter:'W', desc:'Index, majeur et annulaire étendus et écartés',     tip:'3 doigts en éventail' },
  { letter:'X', desc:'Index légèrement courbé en crochet',               tip:'Comme faire signe de venir' },
  { letter:'Y', desc:'Pouce et auriculaire étendus',                      tip:'Signe rock ou "appelle-moi"' },
];

const NUMBERS = [
  { letter:'1',  desc:'Index seul étendu vers le haut',       tip:'Comme pointer vers le haut' },
  { letter:'2',  desc:'Index et majeur étendus en V',          tip:'Signe de la paix' },
  { letter:'3',  desc:'Pouce, index et majeur étendus',        tip:'3 doigts levés' },
  { letter:'4',  desc:'4 doigts étendus, pouce replié',        tip:'Tous sauf le pouce' },
  { letter:'5',  desc:'Tous les doigts étendus',               tip:'Main ouverte' },
  { letter:'6',  desc:'Pouce et auriculaire se touchent',      tip:'3 doigts du milieu droits' },
  { letter:'7',  desc:'Pouce et annulaire se touchent',        tip:'Index, majeur, auriculaire droits' },
  { letter:'8',  desc:'Pouce et majeur se touchent',           tip:'Index, annulaire, auriculaire droits' },
  { letter:'9',  desc:'Pouce et index se touchent',            tip:'Comme F mais index courbé' },
  { letter:'10', desc:'Pouce étendu, main qui tourne',         tip:'Pouce levé avec rotation du poignet' },
];

// Seulement 2 catégories — pas de mots courants
const CATEGORIES = [
  { key:'alphabet', label:'Alphabet ASL',  icon:'🤟', count: ALPHABET.length },
  { key:'numbers',  label:'Chiffres 1-10', icon:'🔢', count: NUMBERS.length },
];

export default function Learn() {
  const navigate                  = useNavigate();
  const T                         = useTheme();
  const [category, setCategory]   = useState('alphabet');
  const [activeIdx, setActiveIdx] = useState(0);
  const [showTip, setShowTip]     = useState(false);
  const [learned, setLearned]     = useState(new Set());

  // Seulement alphabet ou chiffres
  const items   = category === 'alphabet' ? ALPHABET : NUMBERS;
  const current = items[activeIdx];

  const markLearned = () => {
    setLearned(prev => new Set([...prev, `${category}-${activeIdx}`]));
    if (activeIdx < items.length - 1) {
      setActiveIdx(activeIdx + 1);
      setShowTip(false);
    }
  };

  const isLearned = (idx) => learned.has(`${category}-${idx}`);
  const totalSigns = ALPHABET.length + NUMBERS.length;
  const progress   = Math.round((learned.size / totalSigns) * 100);

  // Chemin de l'image selon la catégorie
  // Alphabet : /signs/A.png  — Chiffres : /Signs/1.jpg
  const getImageSrc = (letter) =>
    category === 'numbers'
      ? `/Signs/${letter}.jpg`
      : `/signs/${letter}.png`;

  return (
    <div style={{ minHeight:'100vh', background: T.bg, fontFamily:'sans-serif' }}>

      {/* Header */}
      <div style={{ background: T.bgSidebar, borderBottom:`1px solid ${T.border}`, padding:'14px 20px', display:'flex', alignItems:'center', gap:14 }}>
        <button onClick={() => navigate('/')}
          style={{ width:36, height:36, borderRadius:12, background: T.bgHover, border:`1px solid ${T.border}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 }}>
          <svg width="16" height="16" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
        </button>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:15, fontWeight:700, color: T.text }}>📚 Apprendre les signes</div>
          <div style={{ fontSize:11, color: T.textHint }}>Alphabet ASL & Chiffres — lettre par lettre</div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:12, fontWeight:700, color:'#A855F7' }}>{progress}%</div>
          <div style={{ fontSize:10, color: T.textHint }}>complété</div>
        </div>
      </div>

      <div style={{ maxWidth:640, margin:'0 auto', padding:'16px' }}>

        {/* Barre de progression globale */}
        <div style={{ marginBottom:14 }}>
          <div style={{ height:6, borderRadius:99, background: T.bgHover }}>
            <div style={{ height:6, borderRadius:99, width:`${progress}%`, background:'linear-gradient(90deg,#4F46E5,#A855F7)', transition:'width 0.3s' }}/>
          </div>
          <div style={{ display:'flex', justifyContent:'space-between', marginTop:4 }}>
            <span style={{ fontSize:11, color: T.textHint }}>{learned.size} signes appris</span>
            <span style={{ fontSize:11, color: T.textHint }}>{totalSigns} au total</span>
          </div>
        </div>

        {/* Sélection catégorie — 2 boutons seulement */}
        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
          {CATEGORIES.map(cat => (
            <button key={cat.key}
              onClick={() => { setCategory(cat.key); setActiveIdx(0); setShowTip(false); }}
              style={{ padding:'14px 8px', borderRadius:14,
                border:`1px solid ${category === cat.key ? 'rgba(168,85,247,0.5)' : T.border}`,
                background: category === cat.key
                  ? 'linear-gradient(135deg,rgba(79,70,229,0.3),rgba(168,85,247,0.3))'
                  : T.bgCard,
                cursor:'pointer', textAlign:'center' }}>
              <div style={{ fontSize:26, marginBottom:6 }}>{cat.icon}</div>
              <div style={{ fontSize:13, fontWeight:600, color: category === cat.key ? '#E0D9FF' : T.textMuted }}>
                {cat.label}
              </div>
              <div style={{ fontSize:11, color: T.textHint, marginTop:2 }}>{cat.count} signes</div>
            </button>
          ))}
        </div>

        {/* Carte du signe actuel */}
        <div style={{ background: T.bgCard, border:`1px solid ${T.border}`, borderRadius:20, overflow:'hidden', marginBottom:14 }}>
          <div style={{ padding:'24px 20px', textAlign:'center' }}>

            {/* Image du signe */}
            <div style={{ width:220, height:220, borderRadius:20, margin:'0 auto 20px', background:'#FFFFFF', border:'2px solid rgba(168,85,247,0.4)', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', position:'relative' }}>
              <img
                src={getImageSrc(current.letter)}
                alt={`Signe ${current.letter}`}
                style={{ width:'100%', height:'100%', objectFit:'contain', padding:10 }}
                onError={e => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'flex';
                }}
              />
              {/* Fallback si image manquante */}
              <div style={{ display:'none', position:'absolute', inset:0, flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#F5F4FF' }}>
                <span style={{ fontSize:72, fontWeight:900, color:'#4F46E5' }}>{current.letter}</span>
                <span style={{ fontSize:11, color:'rgba(79,70,229,0.5)', marginTop:4 }}>Image non disponible</span>
              </div>
            </div>

            {/* Lettre / Chiffre */}
            <div style={{ fontSize:40, fontWeight:900, color: T.text, marginBottom:8 }}>
              {current.letter}
            </div>

            {/* Description */}
            <div style={{ fontSize:14, color: T.textMuted, lineHeight:1.6, marginBottom:12, maxWidth:360, margin:'0 auto 12px' }}>
              {current.desc}
            </div>

            {/* Astuce */}
            {showTip ? (
              <div style={{ background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.25)', borderRadius:12, padding:'10px 16px', fontSize:13, color:'rgba(168,85,247,0.9)', marginBottom:16 }}>
                💡 {current.tip}
              </div>
            ) : (
              <button onClick={() => setShowTip(true)}
                style={{ background:'rgba(168,85,247,0.1)', border:'1px solid rgba(168,85,247,0.2)', borderRadius:10, padding:'7px 16px', fontSize:12, color:'rgba(168,85,247,0.8)', cursor:'pointer', marginBottom:16 }}>
                💡 Voir l'astuce
              </button>
            )}

            {/* Progression */}
            <div style={{ fontSize:12, color: T.textHint, marginBottom:16 }}>
              {activeIdx + 1} / {items.length}
            </div>

            {/* Navigation */}
            <div style={{ display:'flex', gap:10 }}>
              <button
                onClick={() => { setActiveIdx(Math.max(0, activeIdx-1)); setShowTip(false); }}
                disabled={activeIdx === 0}
                style={{ flex:1, padding:'12px', borderRadius:12, border:`1px solid ${T.border}`, background: T.bgHover, color: activeIdx === 0 ? T.textHint : T.textMuted, cursor: activeIdx === 0 ? 'not-allowed' : 'pointer', fontWeight:600, fontSize:13 }}>
                ← Précédent
              </button>
              <button
                onClick={markLearned}
                style={{ flex:2, padding:'12px', borderRadius:12, border:'none',
                  background: isLearned(activeIdx) ? 'rgba(52,211,153,0.2)' : 'linear-gradient(135deg,#4F46E5,#7C3AED)',
                  color: isLearned(activeIdx) ? '#34D399' : 'white',
                  cursor:'pointer', fontWeight:700, fontSize:13 }}>
                {isLearned(activeIdx) ? '✓ Appris !' : 'J\'ai appris ce signe →'}
              </button>
            </div>
          </div>
        </div>

        {/* Grille de tous les signes de la catégorie */}
        <div style={{ background: T.bgCard, border:`1px solid ${T.border}`, borderRadius:20, overflow:'hidden', marginBottom:14 }}>
          <div style={{ padding:'12px 16px', borderBottom:`1px solid ${T.border}`, fontSize:12, fontWeight:700, color: T.textHint, textTransform:'uppercase', letterSpacing:'0.06em' }}>
            {category === 'alphabet' ? 'Alphabet ASL — A à Y' : 'Chiffres ASL — 1 à 10'}
          </div>
          <div style={{ padding:'12px', display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(54px,1fr))', gap:6 }}>
            {items.map((item, i) => (
              <button key={i}
                onClick={() => { setActiveIdx(i); setShowTip(false); }}
                style={{ padding:'8px 4px', borderRadius:10,
                  border:`1px solid ${i === activeIdx ? 'rgba(168,85,247,0.6)' : isLearned(i) ? 'rgba(52,211,153,0.3)' : T.border}`,
                  background: i === activeIdx
                    ? 'linear-gradient(135deg,rgba(79,70,229,0.4),rgba(168,85,247,0.4))'
                    : isLearned(i) ? 'rgba(52,211,153,0.1)' : T.bgHover,
                  cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:2,
                  transform: i === activeIdx ? 'scale(1.08)' : 'scale(1)', transition:'all 0.15s' }}>
                <span style={{ fontSize:14, fontWeight:800, color: i === activeIdx ? '#F1F0FF' : isLearned(i) ? '#34D399' : T.textMuted }}>
                  {item.letter}
                </span>
                {isLearned(i) && <span style={{ fontSize:9, color:'#34D399' }}>✓</span>}
              </button>
            ))}
          </div>
        </div>

        <div style={{height:20}}/>
      </div>
    </div>
  );
}
