import React from 'react';
import Script from 'next/script';
import 'bootstrap/dist/css/bootstrap.min.css';
import '../scss/ant-compat.scss';
import '../scss/style.scss';
import '../scss/spinner.css';
import '../scss/components/buttons.scss';
import { TNavbar } from '../components/TNavbar/TNavbar';

export const metadata = {
  title: 'TritiKBdb',
  description:
    'TritiKBdb: a Host-Pathogen Interaction Database for understanding Karnal Bunt disease infection mechanisms in Wheat',
  icons: {
    icon: '/tritikbdb/favicon.ico',
    apple: '/tritikbdb/logo192.png',
  },
  manifest: '/tritikbdb/manifest.json',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@300;400;500;700&family=Roboto:ital,wght@0,400;0,500;0,700;1,400;1,700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body>
        <Script
          src="https://www.googletagmanager.com/gtag/js?id=G-4V5KWQ0TRK"
          strategy="afterInteractive"
        />
        <Script id="gtag-init" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-4V5KWQ0TRK');
          `}
        </Script>
        <div className="App">
          <TNavbar />
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
