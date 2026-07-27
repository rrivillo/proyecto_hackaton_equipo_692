import './globals.css';

export const metadata = {
  title: 'Garden Restorer',
  description: 'A match-3 puzzle game — restore the blighted garden!',
};

export const viewport = {
  width: 'device-width',
  initialScale: 1.0,
  maximumScale: 1.0,
  userScalable: false,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
