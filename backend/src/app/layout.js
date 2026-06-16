export const metadata = {
  title: 'Venture Metrics Backend Server',
  description: 'API services for Venture Metrics',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body style={{ margin: 0, fontFamily: 'sans-serif', background: '#09090b', color: '#fafafa' }}>
        {children}
      </body>
    </html>
  );
}
