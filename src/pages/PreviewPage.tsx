import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import { getTestById, updateTest, fetchBulkQuestions } from '../services/api';
import { Test, Question } from '../types';

const PreviewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [test, setTest] = useState<Test | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(true);
  const [publishing, setPublishing] = useState(false);
  const [showPublishModal, setShowPublishModal] = useState(false);
  const [publishMode, setPublishMode] = useState<'now' | 'schedule'>('now');
  const [liveUntil, setLiveUntil] = useState('always');
  const [endDate, setEndDate] = useState('');
  const [endTime, setEndTime] = useState('');
  const [published, setPublished] = useState(false);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getTestById(id).then(async (r) => {
      const t = r.data.data;
      setTest(t);
      if (t.questions && t.questions.length > 0) {
        const qr = await fetchBulkQuestions(t.questions).catch(() => ({ data: { data: [] } }));
        setQuestions(qr.data.data || []);
      }
    }).catch(() => toast.error('Failed to load test')).finally(() => setLoading(false));
  }, [id]);

  const handlePublish = async () => {
    if (!id) return;
    setPublishing(true);
    try {
      await updateTest(id, { status: 'live' });
      setPublished(true);
      setShowPublishModal(false);
      toast.success('Test published successfully!');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to publish');
    } finally {
      setPublishing(false);
    }
  };

  const getSubjectName = () => {
    if (!test?.subject) return '';
    if (typeof test.subject === 'string') return test.subject;
    return (test.subject as any).name || '';
  };

  const getTopicNames = () => {
    if (!test?.topics) return [];
    return (test.topics as any[]).map((t) => typeof t === 'object' ? t.name : t);
  };

  const getSubTopicNames = () => {
    if (!test?.sub_topics) return [];
    return (test.sub_topics as any[]).map((t) => typeof t === 'object' ? t.name : t);
  };

  if (loading) {
    return <Layout><div className="loading-wrapper"><div className="spinner" /></div></Layout>;
  }

  if (published) {
    return (
      <Layout>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: 400, textAlign: 'center' }}>
          <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'var(--success-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20 }}>
            <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="var(--success)" strokeWidth="2.5">
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" />
            </svg>
          </div>
          <h2 style={{ fontSize: 24, fontWeight: 700, marginBottom: 8 }}>Test Published!</h2>
          <p style={{ color: 'var(--gray-500)', fontSize: 15 }}>Your test is now live. Redirecting to dashboard...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <div className="breadcrumb" style={{ marginBottom: 4 }}>
            <span style={{ color: 'var(--gray-400)', cursor: 'pointer' }} onClick={() => navigate('/tests')}>Test Creation</span>
            <span className="sep">/</span>
            <span>Preview & Publish</span>
          </div>
          <h2 style={{ fontSize: 20, fontWeight: 700 }}>Test Preview</h2>
        </div>
        <div style={{ display: 'flex', gap: 12 }}>
          <button className="btn btn-ghost" onClick={() => navigate(`/tests/${id}/edit`)}>Edit Test</button>
          <button className="btn btn-ghost" onClick={() => navigate(`/tests/${id}/questions`)}>Edit Questions</button>
          <button className="btn btn-primary" onClick={() => setShowPublishModal(true)}>
            Publish Test
          </button>
        </div>
      </div>

      {/* Test Details Card */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-header">
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Test Details</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/tests/${id}/edit`)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit
          </button>
        </div>
        <div className="card-body">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
            <span style={{ background: 'var(--primary)', color: 'white', fontSize: 12, fontWeight: 600, padding: '3px 12px', borderRadius: 999 }}>
              {test?.type?.split('_').map((w: string) => w[0]?.toUpperCase() + w.slice(1)).join(' ') || 'Chapter Wise'}
            </span>
            <span style={{ fontSize: 15, fontWeight: 600 }}>📚 {test?.name}</span>
            <span className={`badge badge-${test?.difficulty || 'easy'}`} style={{ textTransform: 'capitalize' }}>
              {test?.difficulty || 'Easy'}
            </span>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 16 }}>
            <div>
              <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 4 }}>Subject</div>
              <div style={{ fontSize: 14, fontWeight: 500 }}>{getSubjectName()}</div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 4 }}>Topics</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {getTopicNames().map((n: string, i: number) => (
                  <span key={i} style={{ padding: '2px 8px', borderRadius: 4, border: '1px solid var(--warning)', color: 'var(--warning)', fontSize: 12 }}>{n}</span>
                ))}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 12, color: 'var(--gray-400)', marginBottom: 4 }}>Sub Topics</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
                {getSubTopicNames().map((n: string, i: number) => (
                  <span key={i} style={{ padding: '2px 8px', borderRadius: 4, border: '1px solid var(--primary)', color: 'var(--primary)', fontSize: 12 }}>{n}</span>
                ))}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 32, fontSize: 13, color: 'var(--gray-600)', borderTop: '1px solid var(--gray-100)', paddingTop: 16 }}>
            <span>🕐 {test?.total_time} Min</span>
            <span>📋 {test?.total_questions} Questions</span>
            <span>📊 {test?.total_marks} Total Marks</span>
            <span>✅ +{test?.correct_marks} Correct</span>
            <span>❌ {test?.wrong_marks} Wrong</span>
          </div>
        </div>
      </div>

      {/* Questions List */}
      <div className="card">
        <div className="card-header">
          <h3 style={{ fontSize: 16, fontWeight: 600 }}>Questions ({questions.length})</h3>
          <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/tests/${id}/questions`)}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
            Edit Questions
          </button>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          {questions.length === 0 ? (
            <div className="empty-state" style={{ padding: 40 }}>
              <p style={{ color: 'var(--gray-400)' }}>No questions added yet.</p>
              <button className="btn btn-primary btn-sm" style={{ marginTop: 12 }} onClick={() => navigate(`/tests/${id}/questions`)}>
                Add Questions
              </button>
            </div>
          ) : (
            questions.map((q, i) => (
              <div key={i} style={{ padding: '20px 24px', borderBottom: i < questions.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span style={{ flexShrink: 0, width: 28, height: 28, borderRadius: '50%', background: 'var(--primary-light)', color: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700 }}>
                    {i + 1}
                  </span>
                  <div style={{ flex: 1 }}>
                    <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--gray-800)', marginBottom: 12 }}>{q.question}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                      {(['option1', 'option2', 'option3', 'option4'] as const).map((key, oi) => (
                        <div key={key} style={{
                          display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px',
                          borderRadius: 8, border: `1.5px solid ${q.correct_option === key ? 'var(--success)' : 'var(--gray-200)'}`,
                          background: q.correct_option === key ? 'var(--success-light)' : 'var(--gray-50)',
                        }}>
                          <span style={{
                            width: 20, height: 20, borderRadius: '50%', flexShrink: 0,
                            background: q.correct_option === key ? 'var(--success)' : 'var(--gray-200)',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontSize: 11, fontWeight: 700, color: q.correct_option === key ? 'white' : 'var(--gray-500)',
                          }}>
                            {String.fromCharCode(65 + oi)}
                          </span>
                          <span style={{ fontSize: 13, color: 'var(--gray-700)' }}>{q[key]}</span>
                        </div>
                      ))}
                    </div>
                    {q.explanation && (
                      <div style={{ marginTop: 10, padding: '8px 12px', background: '#FFFBEB', borderRadius: 6, border: '1px solid #FEF3C7', fontSize: 13, color: '#92400E' }}>
                        💡 {q.explanation}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Publish Modal */}
      {showPublishModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="card" style={{ width: 560, maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ fontSize: 16, fontWeight: 600 }}>Test creation</h3>
              <button style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--gray-400)' }} onClick={() => setShowPublishModal(false)}>✕</button>
            </div>
            <div style={{ padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                <span style={{ fontSize: 14, color: 'var(--gray-600)' }}>Test created</span>
                <span style={{ background: 'var(--success-light)', color: 'var(--success)', padding: '3px 10px', borderRadius: 999, fontSize: 12, fontWeight: 500 }}>
                  ● All {questions.length} Questions done
                </span>
              </div>

              {/* Test summary */}
              <div style={{ border: '1.5px solid var(--gray-200)', borderRadius: 10, padding: 16, marginBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                  <span style={{ background: 'var(--primary)', color: 'white', fontSize: 12, padding: '2px 10px', borderRadius: 999 }}>
                    {test?.type?.split('_').map((w: string) => w[0]?.toUpperCase() + w.slice(1)).join(' ') || 'Chapter Wise'}
                  </span>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>📚 Chapter 1</span>
                  <span className={`badge badge-${test?.difficulty || 'easy'}`} style={{ textTransform: 'capitalize' }}>
                    {test?.difficulty || 'Easy'}
                  </span>
                  <button style={{ marginLeft: 'auto', background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer' }}>✏️</button>
                </div>
                <div style={{ fontSize: 13, color: 'var(--gray-600)' }}>
                  <div style={{ marginBottom: 4 }}><span style={{ color: 'var(--gray-400)' }}>Subject</span> : {getSubjectName()}</div>
                  <div style={{ marginBottom: 4 }}>
                    <span style={{ color: 'var(--gray-400)' }}>Topic</span> : {getTopicNames().join(', ')}
                  </div>
                  <div><span style={{ color: 'var(--gray-400)' }}>Sub Topic</span> : {getSubTopicNames().join(', ')}</div>
                </div>
                <div style={{ display: 'flex', gap: 20, marginTop: 10, fontSize: 13, color: 'var(--gray-500)', justifyContent: 'flex-end' }}>
                  <span>🕐 {test?.total_time} Min</span>
                  <span>📋 {test?.total_questions} Q's</span>
                  <span>📊 {test?.total_marks} Marks</span>
                </div>
              </div>

              {/* Publish mode */}
              <div style={{ display: 'flex', gap: 4, marginBottom: 20 }}>
                <button
                  onClick={() => setPublishMode('now')}
                  style={{ padding: '8px 20px', borderRadius: 8, fontWeight: 600, fontSize: 14, cursor: 'pointer', background: publishMode === 'now' ? 'var(--gray-800)' : 'transparent', color: publishMode === 'now' ? 'white' : 'var(--gray-500)', border: '1px solid var(--gray-200)' }}
                >Publish Now</button>
                <button
                  onClick={() => setPublishMode('schedule')}
                  style={{ padding: '8px 20px', borderRadius: 8, fontWeight: 500, fontSize: 14, cursor: 'pointer', background: publishMode === 'schedule' ? 'var(--gray-800)' : 'transparent', color: publishMode === 'schedule' ? 'white' : 'var(--gray-500)', border: '1px solid var(--gray-200)' }}
                >Schedule Publish</button>
              </div>

              {publishMode === 'schedule' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                  <input type="date" className="form-input" placeholder="Select Date" />
                  <input type="time" className="form-input" placeholder="Select Time" />
                </div>
              )}

              {/* Live Until */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontWeight: 600, fontSize: 15, marginBottom: 6 }}>Live Until</div>
                <p style={{ fontSize: 13, color: 'var(--gray-500)', marginBottom: 14 }}>
                  Choose how long this test should remain available on the platform.
                </p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {[
                    ['always', 'Always Available'],
                    ['1week', '1 Week'],
                    ['2weeks', '2 Weeks'],
                    ['3weeks', '3 Weeks'],
                    ['1month', '1 Month'],
                    ['custom', 'Custom Duration'],
                  ].map(([val, label]) => (
                    <label key={val} className="radio-item">
                      <input type="radio" checked={liveUntil === val} onChange={() => setLiveUntil(val)} />
                      {label}
                    </label>
                  ))}
                </div>
              </div>

              {liveUntil === 'custom' && (
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                  <input type="date" className="form-input" value={endDate} onChange={(e) => setEndDate(e.target.value)} placeholder="Select End Date" />
                  <input type="time" className="form-input" value={endTime} onChange={(e) => setEndTime(e.target.value)} placeholder="Select End Time" />
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, marginTop: 4 }}>
                <button className="btn btn-ghost" onClick={() => setShowPublishModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handlePublish} disabled={publishing}>
                  {publishing ? 'Publishing...' : 'Confirm'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default PreviewPage;
