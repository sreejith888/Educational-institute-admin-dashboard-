import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import { getTestById, createBulkQuestions, fetchBulkQuestions, getTopicsBySubject, getSubTopicsByTopics } from '../services/api';
import { Test, Question, Topic, SubTopic } from '../types';

const emptyQuestion = (): Question => ({
  type: 'mcq',
  question: '',
  option1: '',
  option2: '',
  option3: '',
  option4: '',
  correct_option: 'option1',
  explanation: '',
  difficulty: '',
  topic_id: '',
  sub_topic_id: '',
});

const QuestionsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [test, setTest] = useState<Test | null>(null);
  const [questions, setQuestions] = useState<Question[]>([emptyQuestion()]);
  const [savedQuestions, setSavedQuestions] = useState<Question[]>([]);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [topics, setTopics] = useState<Topic[]>([]);
  const [subTopics, setSubTopics] = useState<SubTopic[]>([]);
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getTestById(id).then(async (r) => {
      const t = r.data.data;
      setTest(t);

      // Load topics from subject
      const subjectId = typeof t.subject === 'object' ? t.subject?.id : t.subject_id;
      if (subjectId) {
        const tr = await getTopicsBySubject(subjectId).catch(() => ({ data: { data: [] } }));
        setTopics(tr.data.data || []);
      }

      // Load sub-topics from topics
      const topicIds = (t.topics || []).map((x: any) => typeof x === 'object' ? x.id : x);
      if (topicIds.length > 0) {
        const sr = await getSubTopicsByTopics(topicIds).catch(() => ({ data: { data: [] } }));
        setSubTopics(sr.data.data || []);
      }

      // Load existing questions
      if (t.questions && t.questions.length > 0) {
        try {
          const qr = await fetchBulkQuestions(t.questions);
          setSavedQuestions(qr.data.data || []);
        } catch {
          setSavedQuestions([]);
        }
      }
    }).catch(() => toast.error('Failed to load test')).finally(() => setLoading(false));
  }, [id]);

  const cur = questions[currentIdx];

  const setQ = (k: keyof Question, v: any) => {
    setQuestions((prev) => {
      const updated = [...prev];
      updated[currentIdx] = { ...updated[currentIdx], [k]: v };
      return updated;
    });
  };

  const addQuestion = () => {
    setQuestions((prev) => [...prev, emptyQuestion()]);
    setCurrentIdx(questions.length);
  };

  const validateQuestion = (q: Question) => {
    if (!q.question.trim()) return 'Question text is required';
    if (!q.option1.trim() || !q.option2.trim() || !q.option3.trim() || !q.option4.trim())
      return 'All 4 options are required';
    return null;
  };

  const handleNext = async () => {
    // Validate current question
    const err = validateQuestion(cur);
    if (err) { toast.error(err); return; }

    // Check all
    for (let i = 0; i < questions.length; i++) {
      const e = validateQuestion(questions[i]);
      if (e) { toast.error(`Question ${i + 1}: ${e}`); setCurrentIdx(i); return; }
    }

    setSaving(true);
    try {
      const payload = questions.map((q) => ({ ...q, test_id: id }));
      await createBulkQuestions(payload);
      toast.success('Questions saved!');
      navigate(`/tests/${id}/preview`);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to save questions');
    } finally {
      setSaving(false);
    }
  };

  const getSubjectName = () => {
    if (!test?.subject) return '';
    if (typeof test.subject === 'string') return test.subject;
    return (test.subject as any).name || '';
  };

  const getTopicNames = () => {
    if (!test?.topics) return [];
    return test.topics.map((t: any) => typeof t === 'object' ? t.name : t);
  };

  const getSubTopicNames = () => {
    if (!test?.sub_topics) return [];
    return test.sub_topics.map((t: any) => typeof t === 'object' ? t.name : t);
  };

  if (loading) {
    return <Layout><div className="loading-wrapper"><div className="spinner" /></div></Layout>;
  }

  const optionKeys: (keyof Question)[] = ['option1', 'option2', 'option3', 'option4'];
  const optionLabels = ['option1', 'option2', 'option3', 'option4'];

  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      {/* Left sidebar - nav icons */}
      <aside style={{
        width: 56,
        background: 'white',
        borderRight: '1px solid var(--gray-200)',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        paddingTop: 16,
        gap: 20,
        position: 'fixed',
        left: 0,
        top: 0,
        bottom: 0,
        zIndex: 100,
      }}>
        <div style={{ width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <svg width="24" height="24" viewBox="0 0 40 40" fill="none">
            <path d="M12 28V16l8-6 8 6v12" stroke="#4F6BF6" strokeWidth="2" strokeLinejoin="round" />
            <rect x="16" y="20" width="8" height="8" rx="1" fill="#4F6BF6" />
          </svg>
        </div>
        {[
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" /><path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z" /></svg>,
        ].map((icon, i) => (
          <div key={i} style={{ width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--gray-400)', cursor: 'pointer' }}>
            {React.cloneElement(icon as React.ReactElement, { width: 20, height: 20 })}
          </div>
        ))}
      </aside>

      {/* Question list panel */}
      <aside style={{
        width: 160,
        background: 'white',
        borderRight: '1px solid var(--gray-200)',
        position: 'fixed',
        left: 56,
        top: 0,
        bottom: 0,
        overflowY: 'auto',
        padding: '12px 0',
        zIndex: 99,
      }}>
        <div style={{ padding: '0 12px 12px', borderBottom: '1px solid var(--gray-100)', marginBottom: 8 }}>
          <div style={{ fontSize: 12, color: 'var(--gray-500)', fontWeight: 600 }}>Question creation</div>
          <div style={{ fontSize: 12, color: 'var(--gray-700)', fontWeight: 600, marginTop: 2 }}>
            Total Questions : {test?.total_questions || 0}
          </div>
        </div>

        {/* Saved questions */}
        {savedQuestions.map((q, i) => (
          <div key={i} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '7px 12px', fontSize: 12, color: 'var(--gray-600)', cursor: 'default',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', flexShrink: 0 }} />
              Question {i + 1}
            </div>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </div>
        ))}

        {/* New questions */}
        {questions.map((_, i) => (
          <div
            key={i + savedQuestions.length}
            onClick={() => setCurrentIdx(i)}
            style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '7px 12px', fontSize: 12, cursor: 'pointer', borderRadius: 6, margin: '2px 6px',
              background: currentIdx === i ? 'var(--primary-light)' : 'transparent',
              color: currentIdx === i ? 'var(--primary)' : 'var(--gray-600)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              {questions[i].question ? (
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--success)', flexShrink: 0 }} />
              ) : (
                <div style={{ width: 8, height: 8, borderRadius: '50%', border: '1.5px solid var(--gray-300)', flexShrink: 0 }} />
              )}
              Question {savedQuestions.length + i + 1}
            </div>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="m9 18 6-6-6-6" />
            </svg>
          </div>
        ))}
      </aside>

      {/* Main content */}
      <div style={{ marginLeft: 216, flex: 1, display: 'flex', flexDirection: 'column', minHeight: '100vh', background: 'var(--gray-50)' }}>
        {/* Header */}
        <header style={{
          height: 56, background: 'white', borderBottom: '1px solid var(--gray-200)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '0 24px', position: 'sticky', top: 0, zIndex: 50,
        }}>
          <div className="breadcrumb" style={{ marginBottom: 0 }}>
            <span style={{ color: 'var(--gray-400)' }}>Test Creation</span>
            <span className="sep">/</span>
            <span style={{ color: 'var(--gray-400)' }}>Create Test</span>
            <span className="sep">/</span>
            <span style={{ textTransform: 'capitalize' }}>{test?.type?.replace('_', ' ') || 'Chapter Wise'}</span>
          </div>
          <button className="btn btn-primary btn-sm" onClick={handleNext} disabled={saving}>
            {saving ? 'Saving...' : 'Publish'}
          </button>
        </header>

        <div style={{ padding: 24, flex: 1 }}>
          {/* Test info card */}
          <div className="card" style={{ marginBottom: 20 }}>
            <div style={{ padding: '14px 20px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                    <span style={{
                      background: 'var(--primary)', color: 'white', fontSize: 12,
                      fontWeight: 600, padding: '3px 12px', borderRadius: 999,
                    }}>
                      {test?.type?.split('_').map((w: string) => w[0]?.toUpperCase() + w.slice(1)).join(' ') || 'Chapter Wise'}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span style={{ fontSize: 13, fontWeight: 600 }}>📚 Chapter 1</span>
                      <span className={`badge badge-${test?.difficulty || 'easy'}`} style={{ textTransform: 'capitalize' }}>
                        {test?.difficulty || 'Easy'}
                      </span>
                    </div>
                  </div>
                  <div style={{ display: 'flex', gap: 24, fontSize: 13, color: 'var(--gray-600)' }}>
                    <div>
                      <span style={{ color: 'var(--gray-400)', marginRight: 8 }}>Subject</span>
                      <span style={{ fontWeight: 500 }}>: {getSubjectName()}</span>
                    </div>
                    <div>
                      <span style={{ color: 'var(--gray-400)', marginRight: 8 }}>Topic</span>
                      <span>: </span>
                      {getTopicNames().map((n: string, i: number) => (
                        <span key={i} style={{ marginRight: 6, padding: '2px 8px', borderRadius: 4, border: '1px solid var(--warning)', color: 'var(--warning)', fontSize: 12 }}>{n}</span>
                      ))}
                    </div>
                    <div>
                      <span style={{ color: 'var(--gray-400)', marginRight: 8 }}>Sub Topic</span>
                      <span>: </span>
                      {getSubTopicNames().map((n: string, i: number) => (
                        <span key={i} style={{ marginRight: 6, padding: '2px 8px', borderRadius: 4, border: '1px solid var(--primary)', color: 'var(--primary)', fontSize: 12 }}>{n}</span>
                      ))}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', gap: 20, fontSize: 13, color: 'var(--gray-500)' }}>
                  <span>🕐 {test?.total_time} Min</span>
                  <span>📋 {test?.total_questions} Q's</span>
                  <span>📊 {test?.total_marks} Marks</span>
                </div>
              </div>
            </div>
          </div>

          {/* Question form */}
          <div className="card">
            <div style={{ padding: '16px 20px', borderBottom: '1px solid var(--gray-100)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ fontWeight: 600, fontSize: 15 }}>
                  Question {savedQuestions.length + currentIdx + 1}
                  <span style={{ color: 'var(--gray-400)', fontWeight: 400, fontSize: 13, marginLeft: 6 }}>/ {test?.total_questions || 0}</span>
                </span>
                <button
                  style={{ color: 'var(--danger)', background: 'none', border: 'none', fontSize: 13, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4 }}
                  onClick={() => {
                    if (questions.length > 1) {
                      setQuestions((prev) => prev.filter((_, i) => i !== currentIdx));
                      setCurrentIdx(Math.max(0, currentIdx - 1));
                    } else {
                      setQuestions([emptyQuestion()]);
                    }
                  }}
                >
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" /><path d="M10 11v6M14 11v6" />
                  </svg>
                  Delete &amp; Edit
                </button>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn btn-ghost btn-sm" onClick={addQuestion}>
                  + MCQ
                </button>
                <button className="btn btn-ghost btn-sm">
                  ↑ CSV
                </button>
              </div>
            </div>

            <div style={{ padding: 20 }}>
              {/* Rich text area (simplified) */}
              <div style={{ border: '1.5px solid var(--gray-200)', borderRadius: 10, overflow: 'hidden', marginBottom: 20 }}>
                <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--gray-100)', display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                  {['B', 'I', 'U', 'S'].map((f) => (
                    <button key={f} style={{
                      width: 28, height: 28, border: '1px solid var(--gray-200)', borderRadius: 4,
                      background: 'white', fontWeight: f === 'B' ? 700 : 400, fontSize: 13,
                      fontStyle: f === 'I' ? 'italic' : 'normal', cursor: 'pointer',
                    }}>{f}</button>
                  ))}
                  <div style={{ width: 1, background: 'var(--gray-200)', height: 28 }} />
                  {['≡', '⊞', '⋯'].map((s) => (
                    <button key={s} style={{ width: 28, height: 28, border: '1px solid var(--gray-200)', borderRadius: 4, background: 'white', cursor: 'pointer' }}>{s}</button>
                  ))}
                </div>
                <textarea
                  style={{ width: '100%', border: 'none', padding: '12px', resize: 'vertical', minHeight: 80, fontSize: 14, color: 'var(--gray-700)', outline: 'none' }}
                  placeholder="Type here"
                  value={cur.question}
                  onChange={(e) => setQ('question', e.target.value)}
                />
              </div>

              {/* Options */}
              <div style={{ marginBottom: 20 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--gray-700)', marginBottom: 12 }}>Type the options below</div>
                {optionKeys.map((key, i) => (
                  <div key={key} className="option-row">
                    <div
                      className={`option-radio${cur.correct_option === optionLabels[i] ? ' selected' : ''}`}
                      onClick={() => setQ('correct_option', optionLabels[i])}
                    />
                    <input
                      className="form-input"
                      placeholder="Type Option here"
                      value={(cur[key] as string) || ''}
                      onChange={(e) => setQ(key, e.target.value)}
                    />
                    <button style={{ background: 'none', border: 'none', color: 'var(--gray-400)', cursor: 'pointer' }}>
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>

              {/* Solution */}
              <div style={{ marginBottom: 24 }}>
                <div style={{ fontSize: 14, fontWeight: 500, color: 'var(--gray-700)', marginBottom: 10 }}>Add Solution</div>
                <div style={{ position: 'relative', border: '1.5px solid var(--gray-200)', borderRadius: 10 }}>
                  <textarea
                    style={{ width: '100%', border: 'none', padding: 12, minHeight: 100, fontSize: 14, color: 'var(--gray-700)', outline: 'none', borderRadius: 10, resize: 'vertical' }}
                    placeholder="Type here"
                    value={cur.explanation || ''}
                    onChange={(e) => setQ('explanation', e.target.value)}
                  />
                </div>
              </div>

              {/* Pagination */}
              <div style={{ display: 'flex', justifyContent: 'center', gap: 12, marginBottom: 24 }}>
                <button className="btn btn-ghost btn-sm" onClick={() => setCurrentIdx(Math.max(0, currentIdx - 1))} disabled={currentIdx === 0}>
                  ‹
                </button>
                <span style={{ fontSize: 13, color: 'var(--gray-500)', padding: '6px 0' }}>{currentIdx + 1} / {questions.length}</span>
                <button className="btn btn-ghost btn-sm" onClick={() => setCurrentIdx(Math.min(questions.length - 1, currentIdx + 1))} disabled={currentIdx === questions.length - 1}>
                  ›
                </button>
              </div>

              {/* Question Settings */}
              <div>
                <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--gray-700)', marginBottom: 16 }}>Question settings</div>
                <div className="form-group">
                  <label className="form-label">Level of Difficulty</label>
                  <select className="form-select" value={cur.difficulty || ''} onChange={(e) => setQ('difficulty', e.target.value)}>
                    <option value="">Select from Drop-down</option>
                    <option value="easy">Easy</option>
                    <option value="medium">Medium</option>
                    <option value="difficult">Difficult</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Topic</label>
                  <select className="form-select" value={cur.topic_id || ''} onChange={(e) => setQ('topic_id', e.target.value)}>
                    <option value="">Select from Drop-down</option>
                    {topics.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Sub-topic</label>
                  <select className="form-select" value={cur.sub_topic_id || ''} onChange={(e) => setQ('sub_topic_id', e.target.value)}>
                    <option value="">Select from Drop-down</option>
                    {subTopics.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div style={{
          padding: '16px 24px',
          background: 'white',
          borderTop: '1px solid var(--gray-200)',
          display: 'flex',
          justifyContent: 'space-between',
        }}>
          <button
            className="btn"
            style={{ background: '#FEE2E2', color: 'var(--danger)' }}
            onClick={() => navigate('/tests')}
          >
            Exit Test Creation
          </button>
          <div style={{ display: 'flex', gap: 12 }}>
            <button className="btn btn-ghost" onClick={addQuestion}>
              + Add Another
            </button>
            <button className="btn btn-primary" onClick={handleNext} disabled={saving}>
              {saving ? 'Saving...' : 'Next'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QuestionsPage;
