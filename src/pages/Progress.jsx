import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import Sidebar from '../components/Sidebar';

const ALPHABET = ['A','B','C','D','E','F','G','H','I','K','L','M','N','O','P','Q','R','S','T','U','V','W','X','Y'];
const NUMBERS  = ['1','2','3','4','5','6','7','8','9','10'];

// Donnees simulees — dans une vraie app ces données viendraient du localStorage ou de l'API
const QUIZ_HISTORY = [
  { date:'Aujourd hui',   score:12, total:15, pct:80, medal:'🥇' },
  { date:'Hier',          score:9,  total:15, pct:60, medal:'🥈' },
  { date:'Il y a 2 jours',score:6,  total:15, pct:40, medal:'🥉' },
  { date:'Il y a 3 jours',score:11, total:15, pct:73, medal:'🥇' },
  { date:'Il y a 4 jours',score:5,  total:15, pct:33, medal:'📚' },
];

const MOORE_CATEGORIES = [
  { label:'Salutations',    count:12, learned:10, icon:'👋' },
  { label:'Urgences',       count:10, learned:6,  icon:'🚨' },
  { label:'Services',       count:15, learned:8,  icon:'🏪' },
  { label:'Administration', count:8,  learned:3,  icon:'🏛️' },
  { label:'Communication',  count:10, learned:7,  icon:'💬' },
];

export default function Progress() {
  const T = useTheme();
  const [learnedAlpha] = useState(new Set(['A','B','C','D','E','F','G','H','I','K','L','M','N','O','P','R','S']));
  const [learnedNums]  = useState(new Set(['1','2','3','4','5','6','7']));

  const alphaProgress = Math.round((learnedAlpha.size / ALPHABET.length) * 100);
  const numProgress   = Math.round((learnedNums.size  / NUMBERS.length)  * 100);
  const mooreTotal    = MOORE_CATEGORIES.reduce(function(a, c){ return a + c.count; }, 0);
  const mooreLearned  = MOORE_CATEGORIES.reduce(function(a, c){ return a + c.learned; }, 0);
  const mooreProgress = Math.round((mooreLearned / mooreTotal) * 100);
  const globalProgress= Math.round((alphaProgress + numProgress + mooreProgress) / 3);
  const bestQuiz      = Math.max.apply(null, QUIZ_HISTORY.map(function(q){ return q.pct; }));
  const avgQuiz       = Math.round(QUIZ_HISTORY.reduce(function(a,q){ return a+q.pct; },0) / QUIZ_HISTORY.length);

  return (
    <div style={{ display:'flex', height:'100vh', background: T.bg, fontFamily:'sans-serif', overflow:'hidden' }}>
      <Sidebar/>
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>

        {/* Topbar */}
        <div style={{ padding:'12px 20px', background: T.bgSidebar, borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
          <div>
            <div style={{ fontSize:15, fontWeight:500, color: T.text }}>Ma progression</div>
            <div style={{ fontSize:11, color: T.textHint }}>Suivi de votre apprentissage SignoVoice</div>
          </div>
          <button onClick={T.toggle} style={{ width:32, height:32, borderRadius:8, background: T.bgHover, border:'0.5px solid ' + T.border, cursor:'pointer', fontSize:14 }}>
            {T.dark ? '☀️' : '🌙'}
          </button>
        </div>

        {/* Contenu */}
        <div style={{ flex:1, overflowY:'auto', padding:16 }}>
          <div style={{ maxWidth:700, margin:'0 auto' }}>

            {/* Score global */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, padding:20, marginBottom:14 }}>
              <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:14 }}>
                <div>
                  <div style={{ fontSize:13, fontWeight:500, color: T.textMuted, marginBottom:4 }}>Progression globale</div>
                  <div style={{ fontSize:36, fontWeight:500, color:'#4F46E5' }}>{globalProgress}%</div>
                </div>
                <div style={{ width:80, height:80, borderRadius:'50%', border:'6px solid #EEF2FF', display:'flex', alignItems:'center', justifyContent:'center', position:'relative' }}>
                  <svg width="80" height="80" style={{ position:'absolute', top:0, left:0, transform:'rotate(-90deg)' }}>
                    <circle cx="40" cy="40" r="34" fill="none" stroke="#EEF2FF" strokeWidth="6"/>
                    <circle cx="40" cy="40" r="34" fill="none" stroke="#4F46E5" strokeWidth="6"
                      strokeDasharray={2 * Math.PI * 34}
                      strokeDashoffset={2 * Math.PI * 34 * (1 - globalProgress / 100)}
                      strokeLinecap="round"/>
                  </svg>
                  <span style={{ fontSize:16, fontWeight:500, color:'#4F46E5', position:'relative', zIndex:1 }}>{globalProgress}%</span>
                </div>
              </div>

              {/* Stats rapides */}
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr 1fr 1fr', gap:10 }}>
                {[
                  { val: learnedAlpha.size + learnedNums.size, label:'Signes appris', color:'#4F46E5', bg:'#EEF2FF' },
                  { val: mooreLearned,                          label:'Phrases Moore', color:'#3B6D11', bg:'#EAF3DE' },
                  { val: QUIZ_HISTORY.length,                   label:'Quiz passes',   color:'#854F0B', bg:'#FAEEDA' },
                  { val: bestQuiz + '%',                        label:'Meilleur score',color:'#993556', bg:'#FBEAF0' },
                ].map(function(s, i) {
                  return (
                    <div key={i} style={{ background: s.bg, borderRadius:12, padding:'12px 10px', textAlign:'center' }}>
                      <div style={{ fontSize:22, fontWeight:500, color: s.color }}>{s.val}</div>
                      <div style={{ fontSize:11, color: T.textMuted, marginTop:3 }}>{s.label}</div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Progression Alphabet ASL */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'14px 16px', borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:34, height:34, borderRadius:10, background:'#EEF2FF', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🤟</div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:500, color: T.text }}>Alphabet ASL</div>
                    <div style={{ fontSize:11, color: T.textHint }}>{learnedAlpha.size} / {ALPHABET.length} lettres apprises</div>
                  </div>
                </div>
                <span style={{ fontSize:15, fontWeight:500, color:'#4F46E5' }}>{alphaProgress}%</span>
              </div>
              <div style={{ padding:14 }}>
                <div style={{ height:6, borderRadius:99, background: T.bgHover, overflow:'hidden', marginBottom:12 }}>
                  <div style={{ height:6, borderRadius:99, width: alphaProgress + '%', background:'#4F46E5', transition:'width 0.5s' }}/>
                </div>
                <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(40px,1fr))', gap:5 }}>
                  {ALPHABET.map(function(letter) {
                    var done = learnedAlpha.has(letter);
                    return (
                      <div key={letter} style={{ height:36, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:500,
                        background: done ? '#EEF2FF' : T.bgHover,
                        border: '0.5px solid ' + (done ? '#C4C0F0' : T.border),
                        color: done ? '#4F46E5' : T.textHint }}>
                        {done ? letter : <span style={{ opacity:0.3 }}>{letter}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Progression Chiffres */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'14px 16px', borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:34, height:34, borderRadius:10, background:'#FAEEDA', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🔢</div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:500, color: T.text }}>Chiffres ASL</div>
                    <div style={{ fontSize:11, color: T.textHint }}>{learnedNums.size} / {NUMBERS.length} chiffres appris</div>
                  </div>
                </div>
                <span style={{ fontSize:15, fontWeight:500, color:'#854F0B' }}>{numProgress}%</span>
              </div>
              <div style={{ padding:14 }}>
                <div style={{ height:6, borderRadius:99, background: T.bgHover, overflow:'hidden', marginBottom:12 }}>
                  <div style={{ height:6, borderRadius:99, width: numProgress + '%', background:'#D97706', transition:'width 0.5s' }}/>
                </div>
                <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                  {NUMBERS.map(function(num) {
                    var done = learnedNums.has(num);
                    return (
                      <div key={num} style={{ width:48, height:36, borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:500,
                        background: done ? '#FAEEDA' : T.bgHover,
                        border: '0.5px solid ' + (done ? '#FAC775' : T.border),
                        color: done ? '#854F0B' : T.textHint }}>
                        {done ? num : <span style={{ opacity:0.3 }}>{num}</span>}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Progression Moore */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'14px 16px', borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:34, height:34, borderRadius:10, background:'#EAF3DE', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🇧🇫</div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:500, color: T.text }}>Module Moore</div>
                    <div style={{ fontSize:11, color: T.textHint }}>{mooreLearned} / {mooreTotal} phrases explorees</div>
                  </div>
                </div>
                <span style={{ fontSize:15, fontWeight:500, color:'#3B6D11' }}>{mooreProgress}%</span>
              </div>
              <div style={{ padding:14 }}>
                <div style={{ height:6, borderRadius:99, background: T.bgHover, overflow:'hidden', marginBottom:12 }}>
                  <div style={{ height:6, borderRadius:99, width: mooreProgress + '%', background:'#639922', transition:'width 0.5s' }}/>
                </div>
                <div style={{ display:'flex', flexDirection:'column', gap:8 }}>
                  {MOORE_CATEGORIES.map(function(cat) {
                    var pct = Math.round((cat.learned / cat.count) * 100);
                    return (
                      <div key={cat.label} style={{ display:'flex', alignItems:'center', gap:10 }}>
                        <span style={{ fontSize:16, width:24, textAlign:'center' }}>{cat.icon}</span>
                        <div style={{ flex:1 }}>
                          <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                            <span style={{ fontSize:12, color: T.textMuted }}>{cat.label}</span>
                            <span style={{ fontSize:11, color: T.textHint }}>{cat.learned}/{cat.count}</span>
                          </div>
                          <div style={{ height:5, borderRadius:99, background: T.bgHover, overflow:'hidden' }}>
                            <div style={{ height:5, borderRadius:99, width: pct + '%', background:'#639922', transition:'width 0.5s' }}/>
                          </div>
                        </div>
                        <span style={{ fontSize:11, fontWeight:500, color:'#3B6D11', width:32, textAlign:'right' }}>{pct}%</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Historique Quiz */}
            <div style={{ background: T.bgCard, border:'0.5px solid ' + T.border, borderRadius:16, overflow:'hidden', marginBottom:14 }}>
              <div style={{ padding:'14px 16px', borderBottom:'0.5px solid ' + T.border, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
                <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                  <div style={{ width:34, height:34, borderRadius:10, background:'#FBEAF0', display:'flex', alignItems:'center', justifyContent:'center', fontSize:18 }}>🎯</div>
                  <div>
                    <div style={{ fontSize:13, fontWeight:500, color: T.text }}>Historique des quiz</div>
                    <div style={{ fontSize:11, color: T.textHint }}>Moyenne : {avgQuiz}% sur {QUIZ_HISTORY.length} quiz</div>
                  </div>
                </div>
              </div>
              <div style={{ padding:12, display:'flex', flexDirection:'column', gap:6 }}>
                {QUIZ_HISTORY.map(function(q, i) {
                  return (
                    <div key={i} style={{ display:'flex', alignItems:'center', gap:12, padding:'10px 12px', borderRadius:10, background: T.bgHover, border:'0.5px solid ' + T.border }}>
                      <span style={{ fontSize:22 }}>{q.medal}</span>
                      <div style={{ flex:1 }}>
                        <div style={{ display:'flex', justifyContent:'space-between', marginBottom:4 }}>
                          <span style={{ fontSize:12, color: T.textMuted }}>{q.date}</span>
                          <span style={{ fontSize:12, fontWeight:500, color: q.pct>=80 ? '#3B6D11' : q.pct>=60 ? '#854F0B' : '#A32D2D' }}>
                            {q.score}/{q.total} — {q.pct}%
                          </span>
                        </div>
                        <div style={{ height:5, borderRadius:99, background: T.bg, overflow:'hidden' }}>
                          <div style={{ height:5, borderRadius:99, width: q.pct + '%', background: q.pct>=80 ? '#639922' : q.pct>=60 ? '#D97706' : '#E24B4A', transition:'width 0.5s' }}/>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Conseil */}
            <div style={{ background:'#EEF2FF', border:'0.5px solid #C4C0F0', borderRadius:12, padding:'12px 16px', display:'flex', gap:10, alignItems:'flex-start', marginBottom:14 }}>
              <svg width="16" height="16" fill="none" stroke="#4F46E5" strokeWidth="2" viewBox="0 0 24 24" style={{flexShrink:0,marginTop:1}}>
                <circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>
              </svg>
              <div style={{ fontSize:12, color:'#4A4565', lineHeight:1.7 }}>
                Ces statistiques sont basees sur votre session actuelle. Dans une prochaine version, elles seront sauvegardees en base de donnees pour un suivi permanent.
              </div>
            </div>

            <div style={{ height:20 }}/>
          </div>
        </div>
      </div>
    </div>
  );
}
