import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export default function AuthHandler() {
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const token = params.get('token');
      const redirect = params.get('redirect') || '/';

      if (token) {
        // Persist token under common keys used by hooks
        localStorage.setItem('authToken', token);
        localStorage.setItem('token', token);
        localStorage.setItem('userToken', token);

        // Remove token from URL to avoid leaking it
        const newUrl = window.location.pathname;
        window.history.replaceState({}, document.title, newUrl);

        // Ensure redirect is a safe absolute path
        let target = redirect || '/';
        try { target = decodeURIComponent(target); } catch (e) {}
        // if (!target.startsWith('/')) target = '/' + target;
        if (target.startsWith('/')) target = target.slice(1);

        // Perform a full-location replace to ensure router picks up auth state
        // window.location.replace(target);
        const base = import.meta.env.VITE_BASE || '/';
        let finalTarget = target;
        if (!target.startsWith(base)) {
          // finalTarget = base.replace(/\/$/, '') + '/' + target.replace(/^\//, '');
          finalTarget = base + target;
        }
        console.log("Redirecting to " , finalTarget);
        window.location.replace(finalTarget);
        return;
      } else {
        // No token: just go home
        navigate('/', { replace: true });
      }
    } catch (err) {
      console.error('AuthHandler error:', err);
      navigate('/', { replace: true });
    }
  }, [navigate]);

  return (
    <div style={{ padding: 24 }}>Processing login...</div>
  );
}
