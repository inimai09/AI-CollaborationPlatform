import { useState, useEffect } from 'react';
import { ArrowRight } from 'lucide-react';
import {
  login,
  register,
  storeOAuthAuth,
  getOAuthAuthorizationUrl,
} from '../services/authService';
import authBg from '../assets/auth-bg.jpg';

function GoogleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
      <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0 0 24 12c0-6.63-5.37-12-12-12Z" />
    </svg>
  );
}

export default function AuthView({ onAuthSuccess }) {
  const [mode, setMode] = useState('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && hash.includes('token=')) {
      const params = new URLSearchParams(hash.slice(1));
      const token = params.get('token');
      const uname = params.get('username') || 'Member';
      const uemail = params.get('email') || '';
      if (token) {
        const auth = storeOAuthAuth({ token, username: uname, email: uemail });
        window.history.replaceState(null, '', '/');
        onAuthSuccess(auth);
        return;
      }
    }

    const search = new URLSearchParams(window.location.search);
    if (search.get('error')) {
      setError('OAuth sign-in was unsuccessful. Please try again.');
      window.history.replaceState(null, '', '/');
    }
  }, [onAuthSuccess]);

  const handleOAuth = (provider) => {
    window.location.href = getOAuthAuthorizationUrl(provider);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setNotice('');
    setLoading(true);

    try {
      if (mode === 'login') {
        const auth = await login({ email, password });
        onAuthSuccess(auth);
      } else {
        await register({ username, email, password });
        setNotice('Account created. You can now sign in.');
        setMode('login');
        setPassword('');
      }
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        ...styles.wrapper,
        backgroundImage: `url(${authBg})`,
      }}
    >
      <div style={styles.overlay} aria-hidden="true" />

      <div style={styles.card}>
        <div style={styles.brand}>
          <h1 style={styles.title}>DevCollab</h1>
          <p style={styles.subtitle}>Calm, collaborative weekly planning</p>
        </div>

        <div style={styles.tabs}>
          <button
            type="button"
            onClick={() => { setMode('login'); setError(''); }}
            style={{
              ...styles.tab,
              ...(mode === 'login' ? styles.tabActive : {}),
            }}
          >
            Sign in
          </button>
          <button
            type="button"
            onClick={() => { setMode('register'); setError(''); }}
            style={{
              ...styles.tab,
              ...(mode === 'register' ? styles.tabActive : {}),
            }}
          >
            Create account
          </button>
        </div>

        {error && <div style={styles.errorBox}>{error}</div>}
        {notice && <div style={styles.noticeBox}>{notice}</div>}

        <form onSubmit={handleSubmit} style={styles.form} autoComplete="off">
          {mode === 'register' && (
            <label style={styles.label}>
              <span>Name</span>
              <input
                type="text"
                required
                minLength={3}
                maxLength={30}
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your name"
                style={styles.input}
              />
            </label>
          )}

          <label style={styles.label}>
            <span>Email address</span>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              style={styles.input}
            />
          </label>

          <label style={styles.label}>
            <span>Password</span>
            <input
              type="password"
              required
              minLength={mode === 'register' ? 8 : 1}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder={mode === 'register' ? 'Create a password' : 'Enter your password'}
              style={styles.input}
            />
          </label>

          <button type="submit" disabled={loading} style={styles.submitBtn}>
            <span>{loading ? 'Please wait...' : mode === 'login' ? 'Sign in' : 'Create account'}</span>
            <ArrowRight size={16} />
          </button>
        </form>

        <div style={styles.divider}>
          <span style={styles.dividerLine} />
          <span style={styles.dividerText}>OR</span>
          <span style={styles.dividerLine} />
        </div>

        <div style={styles.oauthGroup}>
          <button
            type="button"
            onClick={() => handleOAuth('google')}
            style={styles.oauthBtn}
          >
            <GoogleIcon />
            <span>Continue with Google</span>
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  wrapper: {
    position: 'relative',
    minHeight: '100vh',
    width: '100%',
    backgroundSize: 'cover',
    backgroundPosition: 'center center',
    backgroundRepeat: 'no-repeat',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '24px',
  },
  overlay: {
    position: 'absolute',
    inset: 0,
    background: 'rgba(246, 248, 246, 0.14)',
    pointerEvents: 'none',
  },
  card: {
    position: 'relative',
    zIndex: 1,
    width: '100%',
    maxWidth: '420px',
    borderRadius: '20px',
    padding: '34px 32px',
    background: 'rgba(255, 255, 255, 0.64)',
    backdropFilter: 'blur(20px)',
    WebkitBackdropFilter: 'blur(20px)',
    border: '1px solid rgba(255, 255, 255, 0.72)',
    boxShadow: '0 18px 48px rgba(31, 45, 38, 0.12)',
    color: '#1f2937',
  },
  brand: {
    textAlign: 'center',
    marginBottom: '22px',
  },
  title: {
    margin: 0,
    fontSize: '23px',
    fontWeight: 600,
    letterSpacing: '-0.03em',
    color: '#1e2923',
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
  },
  subtitle: {
    margin: '4px 0 0',
    fontSize: '13px',
    fontWeight: 400,
    color: '#526057',
  },
  tabs: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '6px',
    padding: '4px',
    borderRadius: '11px',
    background: 'rgba(255, 255, 255, 0.45)',
    border: '1px solid rgba(255, 255, 255, 0.6)',
    marginBottom: '20px',
  },
  tab: {
    padding: '8px',
    border: 'none',
    borderRadius: '8px',
    background: 'transparent',
    color: '#526057',
    fontSize: '13px',
    fontWeight: 500,
    cursor: 'pointer',
    transition: 'background 0.2s ease, color 0.2s ease',
  },
  tabActive: {
    background: 'rgba(255, 255, 255, 0.88)',
    color: '#1e2923',
    boxShadow: '0 2px 8px rgba(31, 45, 38, 0.08)',
  },
  errorBox: {
    padding: '10px 12px',
    borderRadius: '10px',
    background: 'rgba(185, 28, 28, 0.1)',
    border: '1px solid rgba(185, 28, 28, 0.18)',
    color: '#991b1b',
    fontSize: '13px',
    marginBottom: '14px',
  },
  noticeBox: {
    padding: '10px 12px',
    borderRadius: '10px',
    background: 'rgba(90, 114, 96, 0.14)',
    border: '1px solid rgba(90, 114, 96, 0.24)',
    color: '#374c3c',
    fontSize: '13px',
    marginBottom: '14px',
  },
  oauthGroup: {
    display: 'flex',
    flexDirection: 'column',
    gap: '9px',
  },
  oauthBtn: {
    width: '100%',
    padding: '10px 14px',
    borderRadius: '10px',
    border: '1px solid rgba(82, 96, 87, 0.16)',
    background: 'rgba(255, 255, 255, 0.78)',
    color: '#1e2923',
    fontSize: '13.5px',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '10px',
    cursor: 'pointer',
    transition: 'background 0.2s ease, border-color 0.2s ease',
  },
  divider: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    margin: '16px 0',
  },
  dividerLine: {
    flex: 1,
    height: '1px',
    background: 'rgba(82, 96, 87, 0.18)',
  },
  dividerText: {
    fontSize: '11px',
    fontWeight: 600,
    letterSpacing: '0.06em',
    color: '#6b7280',
  },
  form: {
    display: 'flex',
    flexDirection: 'column',
    gap: '15px',
  },
  label: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '13px',
    fontWeight: 500,
    color: '#3c4840',
  },
  input: {
    padding: '10px 12px',
    borderRadius: '10px',
    border: '1px solid rgba(82, 96, 87, 0.18)',
    background: 'rgba(255, 255, 255, 0.72)',
    color: '#1e2923',
    fontSize: '14px',
    outline: 'none',
    transition: 'border-color 0.2s ease, background 0.2s ease',
  },
  submitBtn: {
    marginTop: '6px',
    padding: '11px 16px',
    borderRadius: '11px',
    border: '1px solid rgba(70, 92, 75, 0.25)',
    background: '#526a58',
    color: '#ffffff',
    fontSize: '14px',
    fontWeight: 500,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    cursor: 'pointer',
    transition: 'background 0.2s ease, transform 0.15s ease',
  },
};
