import { Html, Head, Main, NextScript } from 'next/document';

// Runs before first paint so a dark-mode visitor never sees a light flash
const setTheme = `try {
  var saved = localStorage.getItem('theme');
  var dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  document.documentElement.classList.toggle('dark', dark);
} catch (e) {}`;

export default function Document() {
  return (
    <Html lang="en" suppressHydrationWarning>
      <Head />
      <body>
        <script dangerouslySetInnerHTML={{ __html: setTheme }} />
        <Main />
        <NextScript />
      </body>
    </Html>
  );
}
