import { useState, useEffect, type FormEvent } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Lock, Mail, AlertCircle, Loader2 } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('admin@jotofa.co.tz');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login, token } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  useEffect(() => {
    if (token) {
      navigate('/', { replace: true });
    }
  }, [token, navigate]);

  // Auto-login if URL has ?autologin parameter
  useEffect(() => {
    const autoLogin = searchParams.get('autologin');
    if (autoLogin !== null) {
      handleLogin();
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleLogin = async (e?: FormEvent) => {
    if (e) e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      await login(email, password);
      navigate('/', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-6xl grid gap-8 lg:grid-cols-[1.05fr_0.95fr] items-center">
        <div className="rounded-[2rem] overflow-hidden shadow-2xl shadow-slate-900/40 bg-white">
          <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
            <div className="p-10 xl:p-12">
              <div className="mb-8">
                <div className="inline-flex items-center justify-center h-14 w-14 rounded-3xl bg-slate-900 text-white shadow-xl shadow-slate-900/20 mb-4">
                  <span className="font-bold text-xl">JG</span>
                </div>
                <h1 className="text-3xl font-semibold text-slate-900">JOTOFA Group</h1>
                <p className="text-sm text-slate-500 mt-2">Admin Panel</p>
              </div>

              <div className="rounded-[1.5rem] border border-slate-200 p-6 shadow-sm">
                <div className="mb-6">
                  <h2 className="text-2xl font-semibold text-slate-900">Welcome back</h2>
                  <p className="text-sm text-slate-500 mt-2">Log in to manage your organization.</p>
                </div>

                {error && (
                  <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-5 text-sm">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleLogin} className="space-y-5">
                  <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-2">
                      Email
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-2xl text-sm focus:ring-2 focus:ring-slate-400 focus:border-slate-400 outline-none transition-all text-slate-900"
                        placeholder="Enter your email"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-2">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        id="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-2xl text-sm focus:ring-2 focus:ring-slate-400 focus:border-slate-400 outline-none transition-all text-slate-900"
                        placeholder="Enter your password"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between text-sm text-slate-500">
                    <label className="inline-flex items-center gap-2">
                      <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-slate-900 focus:ring-slate-400" />
                      Remember me
                    </label>
                    <button type="button" className="text-slate-700 hover:text-slate-900 font-medium transition-colors">
                      Forgot Password?
                    </button>
                  </div>

                  <button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-slate-900 text-white py-3 rounded-2xl font-semibold shadow-lg shadow-slate-900/20 hover:bg-slate-800 focus:ring-4 focus:ring-slate-300 transition-all disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Signing in...
                      </>
                    ) : (
                      'Sign In'
                    )}
                  </button>
                </form>
              </div>

              <p className="text-center text-sm text-slate-500 mt-6">
                Not registered yet?{' '}
                <button type="button" className="font-medium text-slate-900 hover:text-slate-700">
                  Create account
                </button>
              </p>
            </div>

            <div className="hidden lg:block bg-slate-950 p-10 text-white relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(99,102,241,0.18),_transparent_30%)]" />
              <div className="absolute bottom-[-20%] right-[-20%] h-80 w-80 rounded-full bg-sky-500/20 blur-3xl" />
              <div className="absolute top-[-10%] left-[-10%] h-72 w-72 rounded-full bg-violet-500/20 blur-3xl" />
              <div className="relative z-10 h-full flex flex-col justify-center">
                <p className="text-xs uppercase tracking-[0.35em] text-sky-300 mb-5">Welcome back</p>
                <h2 className="text-4xl font-semibold leading-tight">Welcome Back to JOTOFA</h2>
                <p className="mt-4 text-sm text-slate-300 max-w-xs">
                  Please login to your account to access all of your information.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
