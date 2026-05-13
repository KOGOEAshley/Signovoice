import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';

const ALPHABET = [
  { letter:'A', desc:'Poing ferme, pouce sur le cote',                     tip:'Le pouce ne couvre pas les doigts' },
  { letter:'B', desc:'4 doigts droits et serres, pouce replie',            tip:'La paume fait face a l avant' },
  { letter:'C', desc:'Main courbee en forme de C',                         tip:'Comme tenir un verre' },
  { letter:'D', desc:'Index droit, autres forment un O avec le pouce',     tip:'Le D ressemble a sa forme ecrite' },
  { letter:'E', desc:'Tous les doigts courbes vers la paume',              tip:'Les ongles touchent presque la paume' },
  { letter:'F', desc:'Index et pouce forment un cercle, 3 autres etendus', tip:'Comme le signe OK' },
  { letter:'G', desc:'Index et pouce pointent horizontalement',            tip:'Comme pointer du doigt' },
  { letter:'H', desc:'Index et majeur etendus horizontalement cote a cote',tip:'2 doigts a l horizontale' },
  { letter:'I', desc:'Seul l auriculaire etendu',                          tip:'Le petit doigt seul' },
  { letter:'K', desc:'Index et majeur en V, pouce entre les deux',         tip:'Pouce entre index et majeur' },
  { letter:'L', desc:'Index droit vers le haut, pouce etendu vers la gauche', tip:'Forme la lettre L' },
  { letter:'M', desc:'3 doigts replies sur le pouce',                      tip:'Index, majeur, annulaire sur le pouce' },
  { letter:'N', desc:'2 doigts replies sur le pouce',                      tip:'Index et majeur sur le pouce' },
  { letter:'O', desc:'Tous les doigts forment un O avec le pouce',         tip:'Comme le signe zero' },
  { letter:'P', desc:'Comme K mais pointe vers le bas',                    tip:'K inverse vers le sol' },
  { letter:'Q', desc:'Index et pouce pointent vers le bas',                tip:'G inverse vers le sol' },
  { letter:'R', desc:'Index et majeur croises',                            tip:'Les deux doigts se croisent' },
  { letter:'S', desc:'Poing ferme, pouce pose sur les doigts',             tip:'Different de A — le pouce couvre les doigts' },
  { letter:'T', desc:'Pouce glisse entre index et majeur',                 tip:'Poing avec pouce entre 2 doigts' },
  { letter:'U', desc:'Index et majeur etendus et colles',                  tip:'2 doigts droits et colles' },
  { letter:'V', desc:'Index et majeur etendus et ecartes',                 tip:'Signe de la victoire ou paix' },
  { letter:'W', desc:'Index, majeur et annulaire etendus et ecartes',      tip:'3 doigts en eventail' },
  { letter:'X', desc:'Index legerement courbe en crochet',                tip:'Comme faire signe de venir' },
  { letter:'Y', desc:'Pouce et auriculaire etendus',                       tip:'Signe rock ou appelle-moi' },
];

const NUMBERS = [
  { letter:'1',  desc:'Index seul etendu vers le haut',  tip:'Comme pointer vers le haut' },
  { letter:'2',  desc:'Index et majeur etendus en V',     tip:'Signe de la paix' },
  { letter:'3',  desc:'Pouce, index et majeur etendus',   tip:'3 doigts leves' },
  { letter:'4',  desc:'4 doigts etendus, pouce replie',   tip:'Tous sauf le pouce' },
  { letter:'5',  desc:'Tous les doigts etendus',          tip:'Main ouverte' },
  { letter:'6',  desc:'Pouce et auriculaire se touchent', tip:'3 doigts du milieu droits' },
  { letter:'7',  desc:'Pouce et annulaire se touchent',   tip:'Index, majeur, auriculaire droits' },
  { letter:'8',  desc:'Pouce et majeur se touchent',      tip:'Index, annulaire, auriculaire droits' },
  { letter:'9',  desc:'Pouce et index se touchent',       tip:'Comme F mais index courbe' },
  { letter:'10', desc:'Pouce etendu, main qui tourne',    tip:'Pouce leve avec rotation du poignet' },
];

const CATEGORIES = [
  { key:'alphabet', label:'Alphabet ASL',  icon:'🤟', count: ALPHABET.length },
  { key:'numbers',  label:'Chiffres 1-10', icon:'🔢', count: NUMBERS.length },
];

export default function Learn() {
  const T                         = useTheme();
  const [category, setCategory]   = useState('alphabet');
  const [activeIdx, setActiveIdx] = useState(0);
  const [showTip, setShowTip]     = useState(false);
  const [learned, setLearned]     = useState(new Set());

  const items   = category === 'alphabet' ? ALPHABET : NUMBERS;
  const current = items[activeIdx];

  const markLearned = () => {
    setLearned(prev => new Set([...prev, category + '-' + activeIdx]));
    if (activeIdx < items.length - 1) {
      setActiveIdx(activeIdx + 1);
      setShowTip(false);
    }
  };

  const isLearned  = function(idx) { return learned.has(category + '-' + idx); };
  const totalSigns = ALPHABET.length + NUMBERS.length;
  const progress   = Math.round((learned.size / totalSigns) * 100);

  const getImageSrc = function(letter) {
    return category === 'numbers' ? '/Signs/' + letter + '.jpg' : '/signs/' + letter + '.png';
  };

  return (
    <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>
      <Sidebar/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Topbar */}
        <div style={{ padding:'12px 20px', background: T.bgSidebar, borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Apprendre les signes</div>
            <div style={{ fontSize:11, color: T.textHint }}>Alphabet ASL et Chiffres</div>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:10 }}>
            <span style={{ fontSize:12, fontWeight:500, color:'#4F46E5' }}>{progress}% complete</span>
            <button onClick={T.toggle}
              style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, cursor:'pointer', fontSize:14 }}>
              {T.dark ? '☀️' : '🌙'}
            </button>
          </div>
        </div>

        {/* Contenu scrollable */}
        <div style={{ flex:1, overflowY:'auto', padding:16 }}>
          <div style={{ maxWidth:600, margin:'0 auto' }}>

            {/* Barre de progression */}
            <div style={{ marginBottom:14 }}>
              <div style={{ height:6, borderRadius:99, background: T.bgHover, overflow:'hidden' }}>
                <div style={{ height:6, borderRadius:99, width: progress + '%', background:'#4F46E5', transition:'width 0.3s' }}/>
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', marginTop:4 }}>
                <span style={{ fontSize:11, color: T.textHint }}>{learned.size} signes appris</span>
                <span style={{ fontSize:11, color: T.textHint }}>{totalSigns} au total</span>
              </div>
            </div>

            {/* Categorie */}
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10, marginBottom:14 }}>
              {CATEGORIES.map(function(cat) {
                var active = category === cat.key;
                return (
                  <button key={cat.key}
                    onClick={function(){ setCategory(cat.key); setActiveIdx(0); setShowTip(false); }}
                    style={{ padding:'14px 8px', borderRadius:12,
                      border: '0.5px solid ' + (active ? '#4F46E5' : T.border),
                      background: active ? '#EEF2FF' : T.bgCard,
                      cursor:'pointer', textAlign:'center' }}>
                    <div style={{ fontSize:24, marginBottom:6 }}>{cat.icon}</div>
                    <div style={{ fontSize:13, fontWeight:500, color: active ? '#4F46E5' : T.textMuted }}>
                      {cat.label}
                    </div>
                    <div style={{ fontSize:11, color: T.textHint, marginTop:2 }}>{cat.count} signes</div>
                  </button>
                );
              })}
            </div>

            {/* Carte signe actuel */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'24px 20px', textAlign:'center' }}>

                {/* Image */}
                <div style={{ width:200, height:200, borderRadius:16, margin:'0 auto 16px', background:'#FFFFFF', border:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden', position:'relative' }}>
                  <img
                    src={getImageSrc(current.letter)}
                    alt={'Signe ' + current.letter}
                    style={{ width:'100%', height:'100%', objectFit:'contain', padding:10 }}
                    onError={function(e){
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                  <div style={{ display:'none', position:'absolute', inset:0, flexDirection:'column', alignItems:'center', justifyContent:'center', background:'#F8F7FF' }}>
                    <span style={{ fontSize:72, fontWeight:500, color:'#4F46E5' }}>{current.letter}</span>
                    <span style={{ fontSize:11, color:'#9590B0', marginTop:4 }}>Image non disponible</span>
                  </div>
                </div>

                {/* Lettre */}
                <div style={{ fontSize:36, fontWeight:500, color: T.text, marginBottom:8 }}>
                  {current.letter}
                </div>

                {/* Description */}
                <div style={{ fontSize:14, color: T.textMuted, lineHeight:1.6, maxWidth:360, margin:'0 auto 12px' }}>
                  {current.desc}
                </div>

                {/* Astuce */}
                {showTip ? (
                  <div style={{ background:'#EEF2FF', border:'0.5px solid #C4C0F0', borderRadius:10, padding:'10px 16px', fontSize:13, color:'#4F46E5', marginBottom:16 }}>
                    💡 {current.tip}
                  </div>
                ) : (
                  <button onClick={function(){ setShowTip(true); }}
                    style={{ background:'#EEF2FF', border:'0.5px solid #C4C0F0', borderRadius:8, padding:'7px 16px', fontSize:12, color:'#4F46E5', cursor:'pointer', marginBottom:16 }}>
                    💡 Voir l astuce
                  </button>
                )}

                {/* Progression */}
                <div style={{ fontSize:12, color: T.textHint, marginBottom:14 }}>
                  {activeIdx + 1} / {items.length}
                </div>

                {/* Boutons navigation */}
                <div style={{ display:'flex', gap:10 }}>
                  <button
                    onClick={function(){ setActiveIdx(Math.max(0, activeIdx - 1)); setShowTip(false); }}
                    disabled={activeIdx === 0}
                    style={{ flex:1, padding:'11px', borderRadius:10, border:'0.5px solid ' + T.border, background: T.bgHover,
                      color: activeIdx === 0 ? T.textHint : T.textMuted,
                      cursor: activeIdx === 0 ? 'not-allowed' : 'pointer', fontWeight:500, fontSize:13 }}>
                    Precedent
                  </button>
                  <button
                    onClick={markLearned}
                    style={{ flex:2, padding:'11px', borderRadius:10, border:'none',
                      background: isLearned(activeIdx) ? '#EAF3DE' : '#4F46E5',
                      color: isLearned(activeIdx) ? '#3B6D11' : 'white',
                      cursor:'pointer', fontWeight:500, fontSize:13 }}>
                    {isLearned(activeIdx) ? 'Appris !' : 'J ai appris ce signe'}
                  </button>
                </div>
              </div>
            </div>

            {/* Grille signes */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'12px 16px', borderBottom:'0.5px solid ' + T.border, fontSize:11, fontWeight:500, color: T.textMuted, textTransform:'uppercase', letterSpacing:'.05em' }}>
                {category === 'alphabet' ? 'Alphabet ASL' : 'Chiffres ASL 1 a 10'}
              </div>
              <div style={{ padding:12, display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(52px,1fr))', gap:6 }}>
                {items.map(function(item, i) {
                  var isActive = i === activeIdx;
                  var isDone   = isLearned(i);
                  return (
                    <button key={i}
                      onClick={function(){ setActiveIdx(i); setShowTip(false); }}
                      style={{ padding:'8px 4px', borderRadius:8,
                        border: '0.5px solid ' + (isActive ? '#4F46E5' : isDone ? '#C0DD97' : T.border),
                        background: isActive ? '#EEF2FF' : isDone ? '#EAF3DE' : T.bgHover,
                        cursor:'pointer', display:'flex', flexDirection:'column', alignItems:'center', gap:2,
                        transform: isActive ? 'scale(1.08)' : 'scale(1)', transition:'all 0.15s' }}>
                      <span style={{ fontSize:13, fontWeight:500, color: isActive ? '#4F46E5' : isDone ? '#3B6D11' : T.textMuted }}>
                        {item.letter}
                      </span>
                      {isDone && (
                        <span style={{ fontSize:9, color:'#3B6D11' }}>✓</span>
                      )}
                    </button>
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
