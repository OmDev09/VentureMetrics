export default function Home() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '100vh', textAlign: 'center', padding: '20px' }}>
      <div style={{ width: '16px', height: '16px', borderRadius: '50%', background: '#10b981', marginBottom: '16px', boxShadow: '0 0 12px #10b981' }} />
      <h1 style={{ fontSize: '24px', fontWeight: 600, margin: '0 0 8px 0' }}>Venture Metrics Ai API Server</h1>
      <p style={{ color: '#a1a1aa', margin: 0, fontSize: '14px' }}>Active and running. Please query endpoints via client apps.</p>
    </div>
  );
}
