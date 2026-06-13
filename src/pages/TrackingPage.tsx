import React from 'react';
import Layout from '../components/Layout';

const TrackingPage: React.FC = () => {
  return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 }}>
        <div>
          <h2 style={{ fontSize: 22, fontWeight: 700 }}>Test Tracking</h2>
          <p style={{ fontSize: 14, color: 'var(--gray-400)', marginTop: 2 }}>Monitor test performance and analytics</p>
        </div>
      </div>
      <div className="empty-state">
        <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="var(--gray-300)" strokeWidth="1.5" style={{ margin: '0 auto 16px' }}>
          <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
        </svg>
        <h3>Test Tracking Coming Soon</h3>
        <p>Analytics and tracking features will be available here.</p>
      </div>
    </Layout>
  );
};

export default TrackingPage;
