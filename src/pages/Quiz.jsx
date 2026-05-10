import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

const ALPHABET = ['A','B','C','D','E','F','G','H','I','K','L','M','N','O','P','R','S','U','V','W','X','Y'];

const QUESTIONS = ALPHABET.map(letter => ({
  letter,
  question: `A quelle lettre correspond ce signe ?`,
  image: `/signs/${letter}.png`,
  options: (() => {
    const wrong = ALPHABET.filter(l => l !== letter).sort(() => Math.random()-0.5).slice(0,3);
    return [...wrong, letter].sort(() => Math.random()-0.5);
  })(),
  type: 'image-to-letter',
}));

const REVERSE_QUESTIONS = ALPHABET.slice(0,10).map(letter => ({
  letter,
  question: `Quelle image correspond à la lettre "${letter}" ?`,
  type: 'letter-to-image',
  options: (() => {
    const wrong = ALPHABET.filter(l => l !== letter).sort(() => Math.random()-0.5).slice(0,3);
    return [...wrong, letter].sort(() => Math.random()-0.5);
  })(),
}));

const ALL_QUESTIONS = [...QUESTIONS, ...REVERSE_QUESTIONS].sort(() => Math.random()-0.5).slice(0,15);

export default function Quiz() {
  const navigate                        = useNavigate();
  const T                               = useTheme();
  const [questions]                     = useState(ALL_QUESTIONS);
  const [currentIdx, setCurrentIdx]     = useState(0);
  const [selected, setSelected]         = useState(null);
  const [score, setScore]               = useState(0);
  const [answers, setAnswers]           = useState([]);
  const [finished, setFinished]         = useState(false);
  const [timeLeft, setTimeLeft]         = useState(15);
  const [timerActive, setTimerActive]   = useState(true);

  const current = questions[currentIdx];

  // Timer
  useEffect(() => {
    if (!timerActive || finished || selected !== null) return;
    if (timeLeft === 0) { handleAnswer(null); return; }
    const t = setTimeout(() => setTimeLeft(p => p-1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, timerActive, selected, finished]);

  const handleAnswer = useCallback((answer) => {
    if (selected !== null) return;
    setSelected(answer);
    setTimerActive(false);
    const correct = answer === current.letter;
    if (correct) setScore(s => s+1);
    setAnswers(prev => [...prev, { letter: current.letter, selected: answer, correct }]);

    setTimeout(() => {
      if (currentIdx < questions.length - 1) {
        setCurrentIdx(i => i+1);
        setSelected(null);
        setTimeLeft(15);
        setTimerActive(true);
      } else {
        setFinished(true);
      }
    }, 1500);
  }, [selected, current, currentIdx, questions.length]);

  const restart = () => {
    setCurrentIdx(0); setSelected(null); setScore(0);
    setAnswers([]); setFinished(false); setTimeLeft(15); setTimerActive(true);
  };

  const pct = Math.round((score / questions.length) * 100);

  const S = {
    page:    { minHeight:'100vh', background: T.bg, fontFamily:'sans-serif' },
    header:  { background: T.bgSidebar, borderBottom:`0.5px solid ${T.border}`, padding:'14px 20px', display:'flex', alignItems:'center', gap:14 },
    backBtn: { width:36, height:36, borderRadius:12, background: T.bgMsg, border:`1px solid ${T.inputBorder}`, display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', flexShrink:0 },
    content: { maxWidth:560, margin:'0 auto', padding:'16px' },
    card:    { background: T.bgCard, border:`0.5px solid ${T.border}`, borderRadius:20, overflow:'hidden', marginBottom:14 },
  };

  // ─── Résultats finaux ───────────────────────────────────────────────
  if (finished) {
    const medal = pct >= 80 ? '🥇' : pct >= 60 ? '🥈' : pct >= 40 ? '🥉' : '📚';
    const msg   = pct >= 80 ? 'Excellent !' : pct >= 60 ? 'Bien joué !' : pct >= 40 ? 'Pas mal !' : 'Continue à t\'entraîner !';
    return (
      <div style={S.page}>
        <div style={S.header}>
          <button onClick={() => navigate('/')} style={S.backBtn}>
            <svg width="16" height="16" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
              <polyline points="15,18 9,12 15,6"/>
            </svg>
          </button>
          <div style={{ fontSize:15, fontWeight:700, color: T.text }}>🏆 Résultats du quiz</div>
        </div>
        <div style={S.content}>
          <div style={{ ...S.card, textAlign:'center', padding:'32px 24px' }}>
            <div style={{ fontSize:64, marginBottom:12 }}>{medal}</div>
            <div style={{ fontSize:28, fontWeight:900, color: T.text, marginBottom:6 }}>{msg}</div>
            <div style={{ fontSize:48, fontWeight:900, background:'linear-gradient(135deg,#4F46E5,#A855F7)', WebkitBackgroundClip:'text', WebkitTextFillColor:'transparent', backgroundClip:'text', marginBottom:4 }}>
              {score}/{questions.length}
            </div>
            <div style={{ fontSize:14, color: T.textMuted, marginBottom:24 }}>{pct}% de bonnes réponses</div>

            {/* Barre score */}
            <div style={{ height:10, borderRadius:99, background: T.bgMsg, marginBottom:24 }}>
              <div style={{ height:10, borderRadius:99, width:`${pct}%`, background: pct>=80 ? 'linear-gradient(90deg,#34D399,#059669)' : pct>=60 ? 'linear-gradient(90deg,#F59E0B,#D97706)' : 'linear-gradient(90deg,#EF4444,#DC2626)', transition:'width 0.5s' }}/>
            </div>

            <div style={{ display:'flex', gap:10 }}>
              <button onClick={restart}
                style={{ flex:1, padding:'13px', borderRadius:14, background:'linear-gradient(135deg,#4F46E5,#7C3AED)', border:'none', color:'white', fontWeight:700, fontSize:14, cursor:'pointer' }}>
                🔄 Recommencer
              </button>
              <button onClick={() => navigate('/learn')}
                style={{ flex:1, padding:'13px', borderRadius:14, background:'rgba(168,85,247,0.15)', border:'1px solid rgba(168,85,247,0.3)', color:'rgba(168,85,247,0.9)', fontWeight:700, fontSize:14, cursor:'pointer' }}>
                📚 Réviser
              </button>
            </div>
          </div>

          {/* Détail des réponses */}
          <div style={S.card}>
            <div style={{ padding:'12px 16px', borderBottom:`0.5px solid ${T.border}`, fontSize:12, fontWeight:700, color: T.textMuted, textTransform:'uppercase', letterSpacing:'0.06em' }}>
              Détail des réponses
            </div>
            <div style={{ padding:'12px', display:'flex', flexDirection:'column', gap:6 }}>
              {answers.map((a, i) => (
                <div key={i} style={{ display:'flex', alignItems:'center', gap:10, padding:'8px 10px', borderRadius:10, background: a.correct ? 'rgba(52,211,153,0.08)' : 'rgba(239,68,68,0.08)', border:`0.5px solid ${a.correct ? 'rgba(52,211,153,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
                  <span style={{ fontSize:16 }}>{a.correct ? '✅' : '❌'}</span>
                  <span style={{ fontSize:13, color: T.textMuted, flex:1 }}>
                    Lettre <strong style={{color: T.text}}>{a.letter}</strong>
                    {!a.correct && a.selected && ` — vous avez répondu "${a.selected}"`}
                    {!a.correct && !a.selected && ' — temps écoulé'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ─── Question en cours ──────────────────────────────────────────────
  return (
    <div style={S.page}>
      <div style={S.header}>
        <button onClick={() => navigate('/')} style={S.backBtn}>
          <svg width="16" height="16" fill="none" stroke={T.textMuted} strokeWidth="2" viewBox="0 0 24 24">
            <polyline points="15,18 9,12 15,6"/>
          </svg>
        </button>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:15, fontWeight:700, color: T.text }}>🎯 Quiz — Langue des signes</div>
          <div style={{ fontSize:11, color: T.textHint }}>Question {currentIdx+1} / {questions.length}</div>
        </div>
        <div style={{ textAlign:'right' }}>
          <div style={{ fontSize:18, fontWeight:900, color: timeLeft <= 5 ? '#EF4444' : '#34D399' }}>{timeLeft}s</div>
          <div style={{ fontSize:10, color: T.textHint }}>Score : {score}</div>
        </div>
      </div>

      <div style={S.content}>

        {/* Barre de progression */}
        <div style={{ marginBottom:14 }}>
          <div style={{ height:5, borderRadius:99, background: T.bgMsg }}>
            <div style={{ height:5, borderRadius:99, width:`${((currentIdx)/questions.length)*100}%`, background:'linear-gradient(90deg,#4F46E5,#A855F7)', transition:'width 0.3s' }}/>
          </div>
          {/* Timer bar */}
          <div style={{ height:4, borderRadius:99, background: T.bgHover, marginTop:4 }}>
            <div style={{ height:4, borderRadius:99, width:`${(timeLeft/15)*100}%`, background: timeLeft <= 5 ? '#EF4444' : '#34D399', transition:'width 1s linear' }}/>
          </div>
        </div>

        <div style={S.card}>
          <div style={{ padding:'20px' }}>

            {/* Question */}
            <div style={{ fontSize:15, fontWeight:600, color: T.text, textAlign:'center', marginBottom:20 }}>
              {current.question}
            </div>

            {/* Image du signe (pour image-to-letter) */}
            {current.type === 'image-to-letter' && (
              <div style={{ width:180, height:180, borderRadius:18, margin:'0 auto 20px', background:'#fff', border:'2px solid rgba(168,85,247,0.4)', display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
                <img src={current.image} alt="signe" style={{ width:'100%', height:'100%', objectFit:'contain', padding:8 }}
                  onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}/>
                <div style={{ display:'none', width:'100%', height:'100%', alignItems:'center', justifyContent:'center' }}>
                  <span style={{ fontSize:72, fontWeight:900, color:'#4F46E5' }}>{current.letter}</span>
                </div>
              </div>
            )}

            {/* Choix */}
            {current.type === 'image-to-letter' ? (
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {current.options.map(opt => {
                  const isSelected = selected === opt;
                  const isCorrect  = opt === current.letter;
                  let bg = T.bgHover;
                  let border = T.inputBorder;
                  let color = T.textMuted;
                  if (selected !== null) {
                    if (isCorrect)         { bg = 'rgba(52,211,153,0.2)'; border = '#34D399'; color = '#34D399'; }
                    else if (isSelected)   { bg = 'rgba(239,68,68,0.2)'; border = '#EF4444'; color = '#EF4444'; }
                  }
                  return (
                    <button key={opt} onClick={() => handleAnswer(opt)} disabled={selected !== null}
                      style={{ padding:'16px', borderRadius:14, border:`2px solid ${border}`, background:bg, color, fontSize:24, fontWeight:900, cursor: selected !== null ? 'default' : 'pointer', transition:'all 0.2s' }}>
                      {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:10 }}>
                {current.options.map(opt => {
                  const isSelected = selected === opt;
                  const isCorrect  = opt === current.letter;
                  let border = T.inputBorder;
                  let bg = T.bgHover;
                  if (selected !== null) {
                    if (isCorrect)       { bg = 'rgba(52,211,153,0.2)'; border = '#34D399'; }
                    else if (isSelected) { bg = 'rgba(239,68,68,0.2)'; border = '#EF4444'; }
                  }
                  return (
                    <button key={opt} onClick={() => handleAnswer(opt)} disabled={selected !== null}
                      style={{ padding:'8px', borderRadius:14, border:`2px solid ${border}`, background:bg, cursor: selected !== null ? 'default' : 'pointer', transition:'all 0.2s', overflow:'hidden' }}>
                      <div style={{ width:'100%', height:100, background:'#fff', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', overflow:'hidden' }}>
                        <img src={`/signs/${opt}.png`} alt={opt} style={{ width:'100%', height:'100%', objectFit:'contain', padding:6 }}
                          onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }}/>
                        <div style={{ display:'none', width:'100%', height:'100%', alignItems:'center', justifyContent:'center' }}>
                          <span style={{ fontSize:42, fontWeight:900, color:'#4F46E5' }}>{opt}</span>
                        </div>
                      </div>
                      <div style={{ fontSize:13, fontWeight:700, color: T.textMuted, marginTop:6 }}>{opt}</div>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Feedback */}
            {selected !== null && (
              <div style={{ marginTop:14, padding:'10px 14px', borderRadius:12, textAlign:'center', fontSize:14, fontWeight:700, background: selected === current.letter ? 'rgba(52,211,153,0.15)' : 'rgba(239,68,68,0.15)', color: selected === current.letter ? '#34D399' : '#FCA5A5', border:`1px solid ${selected === current.letter ? 'rgba(52,211,153,0.3)' : 'rgba(239,68,68,0.3)'}` }}>
                {selected === current.letter ? '✅ Correct !' : `❌ La bonne réponse était "${current.letter}"`}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}