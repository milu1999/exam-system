import { useParams, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';

function ExamPage() {
  const { filename } = useParams();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [questions, setQuestions] = useState([]);
  const [userAnswers, setUserAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [scoreInfo, setScoreInfo] = useState(null);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [eyeCareMode, setEyeCareMode] = useState(false);

  const timerRef = useRef(null);

  useEffect(() => {
    if (!submitted && !loading) {
      timerRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      clearInterval(timerRef.current);
    }
    return () => clearInterval(timerRef.current);
  }, [submitted, loading]);

  const formatTime = (sec) => {
    const m = Math.floor(sec / 60).toString().padStart(2, '0');
    const s = (sec % 60).toString().padStart(2, '0');
    return `${m}:${s}`;
  };

  const loadQuestions = () => {
    setLoading(true);
    setSubmitted(false);
    setScoreInfo(null);
    setUserAnswers({});
    setTimeElapsed(0);
    fetch(`http://127.0.0.1:5000/api/exam/${filename}`)
      .then(res => res.json())
      .then(data => {
        const shuffled = data.questions.sort(() => 0.5 - Math.random());
        setQuestions(shuffled.slice(0, 5));
        setLoading(false);
      })
      .catch(err => {
        console.error('加载题库失败:', err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadQuestions();
  }, [filename]);

  const handleAnswerChange = (questionId, value) => {
    setUserAnswers(prev => ({
      ...prev,
      [questionId]: value
    }));
  };

  const handleSubmit = () => {
    const payload = { filename, answers: userAnswers };
    fetch('http://127.0.0.1:5000/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    })
      .then(res => res.json())
      .then(data => {
        setScoreInfo(data);
        setSubmitted(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      })
      .catch(err => console.error('提交失败:', err));
  };

  const answeredCount = Object.keys(userAnswers).filter(qid => {
    const ans = userAnswers[qid];
    if (Array.isArray(ans)) return ans.length > 0;
    return ans && ans.trim() !== '';
  }).length;

  const progressPercent = questions.length > 0 ? (answeredCount / questions.length) * 100 : 0;

  // 判断某道题是否答对（提交后使用）
  const isAnswerCorrect = (q) => {
    if (!submitted) return false;
    const userAns = userAnswers[q.id];
    const stdAns = q.answer;
    if (userAns === undefined) return false;

    if (q.type === 'multiple') {
      if (!Array.isArray(userAns)) return false;
      return JSON.stringify([...userAns].sort()) === JSON.stringify([...stdAns].sort());
    } else if (q.type === 'fill') {
      const trimmed = (userAns || '').trim();
      return stdAns.some(s => trimmed === s.trim());
    } else {
      // single, judge
      return userAns === stdAns[0];
    }
  };

  // 格式化用户答案用于显示
  const formatUserAnswer = (q) => {
    const ans = userAnswers[q.id];
    if (ans === undefined || ans === null || ans === '') return '未作答';
    if (Array.isArray(ans)) return ans.join(', ') || '未选择';
    return ans;
  };

  // 格式化标准答案
  const formatStdAnswer = (q) => {
    if (q.type === 'fill') return q.answer.join(' 或 ');
    return q.answer.join(', ');
  };

  // 渲染输入控件
  const renderQuestionInput = (q) => {
    const answer = userAnswers[q.id] || (q.type === 'multiple' ? [] : '');

    const optionStyle = (optValue) => {
      let isSelected = false;
      if (q.type === 'multiple') isSelected = answer.includes(optValue);
      else isSelected = (answer === optValue);

      let baseStyle = {
        display: 'block',
        padding: '14px 18px',
        marginBottom: 10,
        borderRadius: 16,
        border: '1.5px solid #E2E8F0',
        background: '#FFFFFF',
        cursor: submitted ? 'default' : 'pointer',
        transition: 'all 0.15s ease',
        fontWeight: 450,
        color: '#2C3E50',
        boxShadow: '0 2px 4px rgba(0,0,0,0.02)'
      };

      if (submitted) {
        const stdAnswer = q.answer;
        const isCorrectOpt = stdAnswer.includes(optValue);
        if (isCorrectOpt) {
          baseStyle.background = '#E8F7F0';
          baseStyle.borderColor = '#2EBA7A';
          baseStyle.color = '#1A5E3F';
        }
        if (isSelected && !isCorrectOpt) {
          baseStyle.background = '#FFF0F0';
          baseStyle.borderColor = '#F26B6B';
          baseStyle.color = '#A14242';
        }
      } else {
        if (isSelected) {
          baseStyle.background = '#F0F9FF';
          baseStyle.borderColor = '#22A7C9';
          baseStyle.boxShadow = '0 4px 10px rgba(34, 167, 201, 0.1)';
        }
      }
      return baseStyle;
    };

    switch (q.type) {
      case 'single':
        return (
          <div>
            {q.options.map(opt => (
              <label key={opt} style={optionStyle(opt)}>
                <input
                  type="radio"
                  name={`q-${q.id}`}
                  value={opt}
                  checked={answer === opt}
                  onChange={() => !submitted && handleAnswerChange(q.id, opt)}
                  disabled={submitted}
                  style={{ marginRight: 12, accentColor: '#22A7C9', transform: 'scale(1.1)' }}
                />
                {opt}
              </label>
            ))}
          </div>
        );
      case 'multiple':
        return (
          <div>
            {q.options.map(opt => (
              <label key={opt} style={optionStyle(opt)}>
                <input
                  type="checkbox"
                  value={opt}
                  checked={answer.includes(opt)}
                  onChange={(e) => {
                    if (submitted) return;
                    const newAnswer = e.target.checked
                      ? [...answer, opt]
                      : answer.filter(v => v !== opt);
                    handleAnswerChange(q.id, newAnswer);
                  }}
                  disabled={submitted}
                  style={{ marginRight: 12, accentColor: '#22A7C9', transform: 'scale(1.1)' }}
                />
                {opt}
              </label>
            ))}
          </div>
        );
      case 'judge':
        return (
          <div style={{ display: 'flex', gap: 20 }}>
            {q.options.map(opt => {
              const isSelected = (answer === opt);
              let btnStyle = {
                flex: 1,
                padding: '14px 0',
                borderRadius: 40,
                border: isSelected ? '2px solid #22A7C9' : '1.5px solid #E2E8F0',
                background: isSelected ? '#F0F9FF' : '#FFFFFF',
                fontWeight: 500,
                cursor: submitted ? 'default' : 'pointer',
                textAlign: 'center',
                transition: '0.15s'
              };
              if (submitted) {
                const isCorrect = q.answer.includes(opt);
                if (isCorrect) btnStyle.background = '#E8F7F0';
                if (isSelected && !isCorrect) btnStyle.background = '#FFF0F0';
              }
              return (
                <div
                  key={opt}
                  style={btnStyle}
                  onClick={() => !submitted && handleAnswerChange(q.id, opt)}
                >
                  {opt}
                </div>
              );
            })}
          </div>
        );
      case 'fill':
        return (
          <div style={{ marginTop: 8 }}>
            <input
              type="text"
              value={answer}
              onChange={(e) => !submitted && handleAnswerChange(q.id, e.target.value)}
              placeholder="请输入答案"
              disabled={submitted}
              style={{
                width: '100%',
                padding: '16px 20px',
                borderRadius: 20,
                border: submitted
                  ? (isAnswerCorrect(q) ? '1.5px solid #2EBA7A' : '1.5px solid #F26B6B')
                  : '1.5px solid #DDE4EB',
                background: submitted
                  ? (isAnswerCorrect(q) ? '#E8F7F0' : '#FFF0F0')
                  : '#FFFFFF',
                fontSize: '1rem',
                outline: 'none',
                transition: 'border 0.15s',
                boxSizing: 'border-box'
              }}
              onFocus={(e) => !submitted && (e.target.style.borderColor = '#22A7C9')}
              onBlur={(e) => !submitted && (e.target.style.borderColor = '#DDE4EB')}
            />
          </div>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh', background: '#F5F7FA' }}>
        <div style={{ textAlign: 'center', color: '#6B7A8A' }}>加载题库中...</div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      background: eyeCareMode ? '#FDF8F2' : '#F5F7FA',
      padding: '28px 20px',
      transition: 'background 0.3s'
    }}>
      <div className="container" style={{ maxWidth: 900 }}>
        {/* 顶部状态栏 */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: 28,
          flexWrap: 'wrap',
          gap: 15
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            <button
              onClick={() => navigate('/')}
              style={{
                background: 'rgba(255,255,255,0.7)',
                backdropFilter: 'blur(8px)',
                border: '1px solid rgba(0,0,0,0.02)',
                borderRadius: 40,
                padding: '10px 20px',
                fontWeight: 500,
                color: '#2C3E50',
                boxShadow: '0 4px 10px rgba(0,0,0,0.02)',
                display: 'flex',
                alignItems: 'center',
                gap: 6
              }}
            >
              ← 返回首页
            </button>
            <span style={{
              background: 'rgba(34, 167, 201, 0.1)',
              padding: '6px 18px',
              borderRadius: 40,
              color: '#1A6B82',
              fontWeight: 500,
              fontSize: '0.9rem'
            }}>
              {filename.replace('.json', '').replace(/_/g, ' ')}
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: '#5E7180' }}>⏱️</span>
              <span style={{ fontWeight: 500, color: '#1E2F3D' }}>{formatTime(timeElapsed)}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: '#5E7180' }}>📋</span>
              <span style={{ fontWeight: 500, color: '#1E2F3D' }}>{answeredCount}/{questions.length}</span>
            </div>
            <button
              onClick={() => setEyeCareMode(!eyeCareMode)}
              style={{
                background: eyeCareMode ? '#FFE8C7' : 'rgba(255,255,255,0.6)',
                border: 'none',
                borderRadius: 30,
                padding: '8px 16px',
                fontSize: '0.85rem',
                fontWeight: 500,
                color: '#5E4A32',
                backdropFilter: 'blur(4px)'
              }}
            >
              {eyeCareMode ? '🌙 护眼' : '☀️ 日间'}
            </button>
          </div>
        </div>

        {/* 进度条 */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ height: 6, background: '#E2E8F0', borderRadius: 20, overflow: 'hidden' }}>
            <div style={{
              width: `${progressPercent}%`,
              height: '100%',
              background: 'linear-gradient(90deg, #22A7C9 0%, #5DC9E2 100%)',
              borderRadius: 20,
              transition: 'width 0.3s'
            }} />
          </div>
        </div>

        {/* 提交后正确率卡片 */}
        {submitted && scoreInfo && (
          <div style={{
            background: '#FFFFFF',
            borderRadius: 24,
            padding: '20px 28px',
            marginBottom: 30,
            boxShadow: '0 12px 28px rgba(0,0,0,0.03)',
            border: '1px solid rgba(34, 167, 201, 0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap'
          }}>
            <div>
              <span style={{ fontSize: '1.8rem', fontWeight: 700, color: '#22A7C9' }}>{scoreInfo.accuracy}%</span>
              <span style={{ marginLeft: 12, color: '#5E7180', fontSize: '1rem' }}>正确率</span>
              <span style={{ marginLeft: 20, color: '#8F9EAC' }}>得分 {scoreInfo.score}/{scoreInfo.total}</span>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              <button onClick={loadQuestions} style={{
                background: '#22A7C9',
                color: 'white',
                border: 'none',
                borderRadius: 40,
                padding: '12px 26px',
                fontWeight: 600,
                boxShadow: '0 8px 16px rgba(34, 167, 201, 0.2)'
              }}>🔄 刷新题目</button>
              <button onClick={() => navigate('/')} style={{
                background: '#FFFFFF',
                border: '1.5px solid #E2E8F0',
                borderRadius: 40,
                padding: '12px 26px',
                fontWeight: 500
              }}>🏠 返回首页</button>
            </div>
          </div>
        )}

        {/* 题目列表 */}
        {questions.map((q, idx) => {
          const correct = isAnswerCorrect(q);
          return (
            <div key={q.id} className="card" style={{ padding: '32px 36px', marginBottom: 24 }}>
              <div style={{ marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{
                  background: '#E9F3F7',
                  padding: '4px 16px',
                  borderRadius: 40,
                  fontSize: '0.85rem',
                  fontWeight: 500,
                  color: '#22A7C9'
                }}>
                  {idx + 1}. {q.type === 'single' && '单选题'}
                  {q.type === 'multiple' && '多选题'}
                  {q.type === 'judge' && '判断题'}
                  {q.type === 'fill' && '填空题'}
                </span>
              </div>
              <h3 style={{ fontSize: '1.5rem', fontWeight: 600, lineHeight: 1.5, marginBottom: 36, color: '#1E2F3D' }}>
                {q.question}
              </h3>

              {/* 输入区 */}
              {renderQuestionInput(q)}

              {/* 提交后的反馈区域（统一） */}
              {submitted && (
                <div style={{ marginTop: 24, padding: '16px 20px', background: '#F8FAFC', borderRadius: 20 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                    {correct ? (
                      <span style={{ color: '#2EBA7A', fontWeight: 600, fontSize: '1.1rem' }}>✅ 回答正确</span>
                    ) : (
                      <span style={{ color: '#F26B6B', fontWeight: 600, fontSize: '1.1rem' }}>❌ 回答错误</span>
                    )}
                  </div>
                  <div style={{ color: '#4A6572', marginBottom: 8 }}>
                    <strong>你的答案：</strong>
                    <span style={{ marginLeft: 8, color: correct ? '#2EBA7A' : '#F26B6B', fontWeight: 500 }}>
                      {formatUserAnswer(q)}
                    </span>
                  </div>
                  {!correct && (
                    <div style={{ color: '#4A6572', marginBottom: 8 }}>
                      <strong>正确答案：</strong>
                      <span style={{ marginLeft: 8, color: '#2EBA7A', fontWeight: 500 }}>
                        {formatStdAnswer(q)}
                      </span>
                    </div>
                  )}
                  {q.explanation && (
                    <div style={{ marginTop: 12, paddingTop: 12, borderTop: '1px dashed #DDE4EB' }}>
                      <div style={{ fontWeight: 600, marginBottom: 6, color: '#1A6B82' }}>💡 解析</div>
                      <div style={{ color: '#3A5768', lineHeight: 1.6 }}>{q.explanation}</div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}

        {/* 提交按钮 */}
        {!submitted && (
          <div style={{ marginTop: 20, display: 'flex', justifyContent: 'center' }}>
            <button onClick={handleSubmit} style={{
              background: '#FF9551',
              color: 'white',
              border: 'none',
              borderRadius: 40,
              padding: '16px 48px',
              fontWeight: 600,
              fontSize: '1.2rem',
              boxShadow: '0 8px 18px rgba(255, 149, 81, 0.25)'
            }}>
              提交答案
            </button>
          </div>
        )}

        {submitted && (
          <div style={{ marginTop: 24, textAlign: 'center' }}>
            <p style={{ color: '#8F9EAC' }}>✅ 已完成批改，可使用上方按钮刷新或返回首页</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ExamPage;