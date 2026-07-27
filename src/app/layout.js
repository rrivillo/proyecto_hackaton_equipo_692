import './globals.css';

export const metadata = {
  title: 'Garden Restorer',
  description: 'A match-3 puzzle game — restore the blighted garden!',
  viewport: 'width=device-width, initial-scale=1.0, user-scalable=no',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
