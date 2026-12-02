import React, { useEffect, useState } from 'react';
import api, { API_BASE_URL } from '../../services/api';

export default function SocialLoginButtons({ link = false }) {
  const [googleEnabled, setGoogleEnabled] = useState(false);
  useEffect(() => {
    const controller = new AbortController();
    api.get('/auth/social/providers', { signal: controller.signal })
      .then(response => setGoogleEnabled(response.data.providers.includes('google')))
      .catch(() => {});
    return () => controller.abort();
  }, []);
  if (!googleEnabled) return null;
  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginTop: '20px' }}>
      <a className="btn btn-secondary" href={`${API_BASE_URL.replace(/\/$/, '')}/auth/social/google`}>
        <img src="/assets/google-logo.png" alt="" width={16} height={16} style={{ objectFit: 'contain', flexShrink: 0 }} />
        {link ? 'Link Google' : 'Continue with Google'}
      </a>
    </div>
  );
}
