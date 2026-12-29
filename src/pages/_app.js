import Head from 'next/head';
import '../styles/globals.css';
import '../styles/terminal.css';

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <meta name="theme-color" content="#141414" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
