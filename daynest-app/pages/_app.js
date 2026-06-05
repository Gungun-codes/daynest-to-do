// pages/_app.js
import "../styles/globals.css";
import Head from "next/head";

export default function App({ Component, pageProps }) {
  return (
    <>
      <Head>
        <title>Daynest 🐾</title>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no" />
        <meta name="description" content="Your cozy daily companion — tasks, habits, focus & a live cat!" />

        {/* PWA */}
        <meta name="application-name" content="Daynest" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Daynest" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="theme-color" content="#F0C98A" />
        <meta name="msapplication-TileColor" content="#F0C98A" />
        <meta name="msapplication-tap-highlight" content="no" />

        {/* Manifest */}
        <link rel="manifest" href="/manifest.json" />

        {/* Icons */}
        <link rel="icon" type="image/png" sizes="32x32" href="/icons/icon-96.png" />
        <link rel="icon" type="image/png" sizes="16x16" href="/icons/icon-72.png" />
        <link rel="apple-touch-icon" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" sizes="152x152" href="/icons/icon-152.png" />
        <link rel="apple-touch-icon" sizes="180x180" href="/icons/icon-192.png" />
        <link rel="apple-touch-icon" sizes="167x167" href="/icons/icon-192.png" />

        {/* Apple splash screens */}
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Daynest 🐾" />
        <meta property="og:description" content="Cozy task & habit tracker with a live cat whose health depends on you!" />
        <meta property="og:image" content="/icons/icon-512.png" />

        {/* Google Fonts */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link href="https://fonts.googleapis.com/css2?family=Fredoka+One&family=Nunito:wght@400;600;700;800&display=swap" rel="stylesheet" />
      </Head>
      <Component {...pageProps} />
    </>
  );
}
