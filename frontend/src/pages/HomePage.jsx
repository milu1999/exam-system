import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

function HomePage() {
  const [exams, setExams] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('http://127.0.0.1:5000/api/exams')
      .then(res => res.json())
      .then(data => setExams(data))
      .catch(err => console.error('请求失败:', err));
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      background: 'linear-gradient(145deg, #F0F4F8 0%, #E9EEF3 100%)',
      padding: '40px 20px'
    }}>
      <div className="container" style={{ maxWidth: 800 }}>
        {/* 标题区 */}
        <div style={{ marginBottom: 48, textAlign: 'center' }}>
          <h1 style={{
            fontSize: '2.8rem',
            fontWeight: '700',
            letterSpacing: '-0.5px',
            color: '#1E2F3D',
            marginBottom: 8,
            textShadow: '0 2px 4px rgba(0,0,0,0.02)'
          }}>
            刷题练习网站
          </h1>
          <p style={{ color: '#6B7A8A', fontSize: '1.1rem', fontWeight: 400 }}>
            选择题库，开始专注练习
          </p>
        </div>

        {/* 题库卡片列表 */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          {exams.map((exam, index) => (
            <div
              key={index}
              onClick={() => navigate(`/exam/${exam.filename}`)}
              style={{
                background: 'rgba(255, 255, 255, 0.75)',
                backdropFilter: 'blur(12px)',
                WebkitBackdropFilter: 'blur(12px)',
                borderRadius: 28,
                padding: '24px 32px',
                boxShadow: '0 10px 30px -8px rgba(0, 20, 30, 0.08)',
                border: '1px solid rgba(255, 255, 255, 0.6)',
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94)',
                transform: 'translateY(0)',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-3px)';
                e.currentTarget.style.boxShadow = '0 20px 35px -10px rgba(34, 167, 201, 0.12)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.85)';
                e.currentTarget.style.borderColor = '#22A7C9';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 10px 30px -8px rgba(0, 20, 30, 0.08)';
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.75)';
                e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.6)';
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{
                  width: 48,
                  height: 48,
                  borderRadius: 20,
                  background: 'linear-gradient(135deg, #22A7C9 0%, #3AB8D8 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'white',
                  fontSize: 20,
                  fontWeight: 600,
                  boxShadow: '0 6px 12px rgba(34, 167, 201, 0.2)'
                }}>
                  {exam.name.charAt(0)}
                </div>
                <div>
                  <h3 style={{ fontSize: '1.5rem', fontWeight: 600, color: '#1E2F3D', marginBottom: 4 }}>
                    {exam.name}
                  </h3>
                  <p style={{ color: '#6B7A8A', fontSize: '0.95rem' }}>
                    点击进入 · 随机抽题 · 即时批改
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 底部留白 */}
        <div style={{ marginTop: 48, textAlign: 'center', color: '#9AABBB', fontSize: '0.85rem' }}>
          轻量刷题 · 专注学习
        </div>
      </div>
    </div>
  );
}

export default HomePage;