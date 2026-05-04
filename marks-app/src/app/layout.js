import './globals.css';

export const metadata = {
  title: 'EduMarks — Student Marks Portal',
  description: 'Faculty portal to enter marks and student portal to view results',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
