'use client';

import React, { useEffect, useState } from 'react';

const COOKIE_NAME = 'myAwesomeCookieName2';

export function CookieBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const hasCookie = document.cookie
        .split(';')
        .some((item) => item.trim().startsWith(`${COOKIE_NAME}=`));
      if (!hasCookie) {
        setVisible(true);
      }
    } catch {
      setVisible(false);
    }
  }, []);

  const acceptCookies = () => {
    try {
      const maxAge = 150 * 24 * 60 * 60;
      document.cookie = `${COOKIE_NAME}=true; path=/; max-age=${maxAge}; SameSite=Lax`;
    } catch {
      // Ignore cookie write errors
    }
    setVisible(false);
  };

  if (!visible) return null;

  return (
    <div
      style={{
        position: 'fixed',
        left: 0,
        bottom: 0,
        width: '100%',
        zIndex: 999,
        background: '#2B373B',
        color: '#ffffff',
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: '0 15px',
      }}
    >
      <div style={{ flex: '1 0 300px', margin: '15px', textAlign: 'left' }}>
        This website uses cookies to enhance the user experience.{' '}
      </div>
      <div>
        <button
          type="button"
          onClick={acceptCookies}
          style={{
            background: '#ffd42d',
            border: 0,
            borderRadius: '0px',
            boxShadow: 'none',
            color: '#4e503b',
            cursor: 'pointer',
            flex: '0 0 auto',
            padding: '5px 10px',
            margin: '15px',
            fontSize: '13px',
          }}
        >
          Accept!!
        </button>
      </div>
    </div>
  );
}
