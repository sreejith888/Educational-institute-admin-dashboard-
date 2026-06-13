import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';
import { getAllTests, deleteTest } from '../services/api';
import { Test } from '../types';

const DashboardPage: React.FC = () => {
  const [tests, setTests] = useState<Test[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const navigate = useNavigate();

  const fetchTests = async () => {
    try {
      const res = await getAllTests();
      setTests(res.data.data || []);
    } catch {
      toast.error('Failed to load tests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTests(); }, []);

  const handleDelete = async (id: string) => {
    try {
      await deleteTest(id);
      setTests((prev) => prev.filter((t) => t.id !== id));
      toast.success('Test deleted');
    } catch {
      toast.error('Failed to delete test');
    } finally {
      setDeleteId(null);
    }
  };

  const filtered = tests.filter((t) =>
    t.name?.toLowerCase().includes(search.toLowerCase()) ||
    (typeof t.subject === 'string' ? t.subject : (t.subject as any)?.name || '')
      .toLowerCase().includes(search.toLowerCase())
  );

  const getSubjectName = (t: Test) => {
    if (!t.subject) return '—';
    if (typeof t.subject === 'string') return t.subject;
    return (t.subject as any).name || '—';
  };

  const formatDate = (d?: string) => {
    if (!d) return '—';
    return new Date(d).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700, color: 'var(--gray-900)' }}>Test Dashboard</h2>
          <p style={{ fontSize: 14, color: 'var(--gray-400)', marginTop: 2 }}>
            {tests.length} test{tests.length !== 1 ? 's' : ''} total
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => navigate('/tests/create')}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
            <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
          </svg>
          Create New Test
        </button>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 20 }}>
        <div style={{ position: 'relative', maxWidth: 360 }}>
          <svg style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--gray-400)' }} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
          </svg>
          <input
            className="form-input"
            style={{ paddingLeft: 38 }}
            placeholder="Search by name or subject..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="table-wrapper">
        {loading ? (
          <div className="loading-wrapper">
            <div className="spinner" />
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <svg width="52" height="52" viewBox="0 0 24 24" fill="none" stroke="var(--gray-300)" strokeWidth="1.5" style={{ margin: '0 auto 16px' }}>
              <path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2" />
              <rect x="9" y="3" width="6" height="4" rx="1" ry="1" />
            </svg>
            <h3>No tests found</h3>
            <p>{search ? 'Try a different search term' : 'Create your first test to get started'}</p>
            {!search && (
              <button className="btn btn-primary" onClick={() => navigate('/tests/create')}>
                Create New Test
              </button>
            )}
          </div>
        ) : (
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Test Name</th>
                <th>Subject</th>
                <th>Type</th>
                <th>Difficulty</th>
                <th>Questions</th>
                <th>Status</th>
                <th>Created</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((test, i) => (
                <tr key={test.id}>
                  <td style={{ color: 'var(--gray-400)', fontWeight: 500 }}>{i + 1}</td>
                  <td style={{ fontWeight: 600, color: 'var(--gray-900)' }}>{test.name}</td>
                  <td>{getSubjectName(test)}</td>
                  <td style={{ textTransform: 'capitalize' }}>{test.type || '—'}</td>
                  <td>
                    {test.difficulty ? (
                      <span className={`badge badge-${test.difficulty}`} style={{ textTransform: 'capitalize' }}>
                        {test.difficulty}
                      </span>
                    ) : '—'}
                  </td>
                  <td>{test.total_questions || 0}</td>
                  <td>
                    <span className={`badge badge-${test.status || 'draft'}`} style={{ textTransform: 'capitalize' }}>
                      {test.status || 'draft'}
                    </span>
                  </td>
                  <td>{formatDate(test.created_at)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => navigate(`/tests/${test.id}/questions`)}
                        title="View/Edit Questions"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                      </button>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => navigate(`/tests/${test.id}/edit`)}
                        title="Edit Test"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                          <path d="m18.5 2.5 3 3L12 15l-4 1 1-4 9.5-9.5z" />
                        </svg>
                      </button>
                      <button
                        className="btn btn-sm"
                        style={{ background: 'var(--danger-light)', color: 'var(--danger)' }}
                        onClick={() => setDeleteId(test.id)}
                        title="Delete"
                      >
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" /><path d="M19 6l-1 14H6L5 6" />
                          <path d="M10 11v6M14 11v6M9 6V4h6v2" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Delete confirm modal */}
      {deleteId && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div className="card" style={{ width: 380, padding: 28 }}>
            <h3 style={{ marginBottom: 12 }}>Delete Test?</h3>
            <p style={{ color: 'var(--gray-500)', fontSize: 14, marginBottom: 24 }}>
              This action cannot be undone. All questions associated with this test will also be removed.
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
              <button className="btn btn-ghost" onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDelete(deleteId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default DashboardPage;
