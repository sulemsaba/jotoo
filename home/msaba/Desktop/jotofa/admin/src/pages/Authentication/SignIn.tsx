import { useState } from 'react';
import { useAuth } from '../../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

export function SignIn() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-whiten dark:bg-boxdark-2 p-4">
      <div className="w-full max-w-md rounded-sm border border-stroke bg-white shadow-default dark:border-strokedark dark:bg-boxdark">
        <div className="border-b border-stroke py-4 px-6 dark:border-strokedark">
          <div className="flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-jotofa-navy">
              <span className="text-xl font-bold text-jotofa-gold">JG</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-jotofa-navy dark:text-white">
                JOTOFA Group
              </h3>
              <p className="text-xs text-body dark:text-bodydark">
                Admin Panel
              </p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6">
          <h2 className="mb-2 text-2xl font-bold text-black dark:text-white">
            Sign In
          </h2>
          <p className="mb-6 text-sm text-body dark:text-bodydark">
            Enter your credentials to access the admin panel
          </p>

          {error && (
            <div className="mb-4 flex items-center gap-2 rounded-sm border border-meta-1 bg-meta-1/10 px-4 py-3 text-sm text-meta-1">
              <svg className="fill-current" width="16" height="16" viewBox="0 0 16 16">
                <path d="M8 0C3.6 0 0 3.6 0 8s3.6 8 8 8 8-3.6 8-8-3.6-8-8-8zm0 12c-.6 0-1-.4-1-1s.4-1 1-1 1 .4 1 1-.4 1-1 1zm1-3H7V4h2v5z"/>
              </svg>
              {error}
            </div>
          )}

          <div className="mb-4">
            <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@jotofa.co.tz"
              className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-jotofa-navy active:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:focus:border-jotofa-navy"
              required
            />
          </div>

          <div className="mb-6">
            <label className="mb-2.5 block text-sm font-medium text-black dark:text-white">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded border-[1.5px] border-stroke bg-transparent py-3 px-5 font-medium outline-none transition focus:border-jotofa-navy active:border-jotofa-navy dark:border-form-strokedark dark:bg-form-input dark:focus:border-jotofa-navy"
              required
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full cursor-pointer rounded border border-jotofa-navy bg-jotofa-navy py-3 px-5 text-white transition hover:bg-opacity-90 disabled:opacity-50"
          >
            {isLoading ? 'Signing In...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
