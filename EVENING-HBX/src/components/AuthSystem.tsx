import { useState, FormEvent } from 'react';
import { ShieldCheck, Mail, User, AlertTriangle, KeyRound, Globe, Loader2 } from 'lucide-react';
import { HBXMainLogo, SVGDefinitions } from './BrandedLogos';

interface AuthSystemProps {
  onLoginSuccess: (user: any) => void;
  currentUser: any;
  onLogout: () => void;
  theme?: 'dark' | 'light';
}

export default function AuthSystem({ onLoginSuccess, currentUser, onLogout, theme = 'dark' }: AuthSystemProps) {
  const isDark = theme === 'dark';
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('hommiebrian23@gmail.com');
  const [password, setPassword] = useState('securePassword123');
  const [fullName, setFullName] = useState('');
  const [country, setCountry] = useState('United States');
  const [verificationMode, setVerificationMode] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [simulatedCode, setSimulatedCode] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [loading, setLoading] = useState(false);
  const [forgotMode, setForgotMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');

  const handleRegister = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fullName, email, country, password })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Registration failed');
      }

      setVerificationMode(true);
      setSimulatedCode(data.otpCodeSimulated);
      setInfoMsg('An 8-digit verification OTP code has been dispatched to your email.');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpCode })
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Verification failed');
      }

      setInfoMsg(data.message);
      setVerificationMode(false);
      setSimulatedCode(null);
      setIsLogin(true);
      setPassword('');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      if (!res.ok) {
        if (data.key === 'UNVERIFIED') {
          // Send new OTP for convenience
          setVerificationMode(true);
          setInfoMsg('Account not verified. Dispatched a fresh OTP code to your email.');
          throw new Error('Please verify your account.');
        }
        throw new Error(data.error || 'Login failed');
      }

      onLoginSuccess(data);
      setInfoMsg('Logged in successfully!');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setSimulatedCode(data.resetCodeSimulated);
      setInfoMsg('Dispatched a password recovery OTP code.');
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    setLoading(true);

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, otp: otpCode, newPassword })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      setInfoMsg(data.message);
      setForgotMode(false);
      setOtpCode('');
      setSimulatedCode(null);
      setIsLogin(true);
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex flex-col items-center justify-center p-4 min-h-screen w-full transition-colors duration-300 ${
      isDark ? 'bg-[#020813]' : 'bg-[#F0F4F8]'
    }`} id="auth_container">
      {/* Dynamic gradients injection for SVG branding icons */}
      <SVGDefinitions />

      <div className={`w-full max-w-md p-8 rounded-3xl border transition-all duration-300 ${
        isDark 
          ? 'bg-[#0A1322] border-[#132847] shadow-[0_12px_40px_rgba(0,0,0,0.5)]' 
          : 'bg-white border-[#CBDCEE] shadow-[0_12px_30px_rgba(3,80,156,0.08)]'
      } relative overflow-hidden backdrop-blur-xl`}>
        
        {/* Sleek top brand bar */}
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-sky-400 via-sky-600 to-red-500"></div>

        {/* Brand Header using Metallic Hero Logo */}
        <div className="text-center mb-6">
          <HBXMainLogo className="w-full max-w-xs mx-auto scale-95" showDetails={false} />
          <p className={`text-[10px] font-mono uppercase tracking-widest -mt-1 ${isDark ? 'text-sky-400' : 'text-sky-700'}`}>
            Enterprise Cloud Terminal
          </p>
        </div>

        {errorMsg && (
          <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-lg flex items-start gap-2.5">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{errorMsg}</span>
          </div>
        )}

        {infoMsg && (
          <div className="mb-5 p-3.5 bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs rounded-lg flex items-start gap-2.5">
            <Mail className="w-4 h-4 shrink-0 mt-0.5" />
            <div className="flex-1">
              <p>{infoMsg}</p>
              {simulatedCode && (
                <div className="mt-2 p-2 bg-[#0B0E14] border border-gray-800 rounded flex items-center justify-between text-yellow-400 font-mono text-sm leading-none">
                  <span>OTP Code: <span className="font-bold underline">{simulatedCode}</span></span>
                  <button 
                    onClick={() => navigator.clipboard.writeText(simulatedCode)}
                    className="text-[10px] text-gray-400 hover:text-white px-1.5 py-0.5 border border-gray-800 rounded bg-gray-950/80 transition-all font-sans"
                  >
                    Copy
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 1. Verification Mode */}
        {verificationMode && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <h3 className="text-white text-sm font-semibold">Enter 8-Digit Code</h3>
            <p className="text-xs text-gray-400">Please provide the OTP code sent to verify <span className="text-gray-200">{email}</span>. You can copy the code above for quick setup.</p>
            <div>
              <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">Verification OTP</label>
              <div className="relative">
                <input
                  type="text"
                  maxLength={8}
                  placeholder="e.g. 12345678"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-gray-800 rounded-lg px-4 py-2.5 text-center text-lg tracking-widest text-yellow-400 focus:outline-none focus:border-[#D4AF37] font-mono"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#D4AF37] hover:bg-[#c39e2e] text-black font-semibold rounded-lg py-2.5 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Verify Account'}
            </button>
            <div className="text-center mt-3">
              <button 
                type="button" 
                onClick={() => { setVerificationMode(false); setSimulatedCode(null); }}
                className="text-xs text-amber-500 hover:underline"
              >
                Back to registration screen
              </button>
            </div>
          </form>
        )}

        {/* 2. Forgot Password Mode */}
        {!verificationMode && forgotMode && (
          <form onSubmit={simulatedCode ? handleResetPassword : handleForgotPassword} className="space-y-4">
            <h3 className="text-white text-sm font-semibold">Password Recovery</h3>
            <p className="text-xs text-gray-400">Recover your institutional cloud platform credentials instantly.</p>
            
            {!simulatedCode ? (
              <>
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">Email address</label>
                  <input
                    type="email"
                    placeholder="Enter email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-gray-800 rounded-lg px-3.5 py-2 text-white focus:outline-none focus:border-amber-500 text-sm"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-amber-500 hover:bg-amber-600 text-black font-semibold rounded-lg py-2.5 cursor-pointer flex items-center justify-center"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Send Reset Code'}
                </button>
              </>
            ) : (
              <>
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">Recovery OTP</label>
                  <input
                    type="text"
                    placeholder="Enter 8-digit OTP"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-gray-800 rounded-lg px-3.5 py-2 text-white font-mono text-amber-400 focus:outline-none focus:border-amber-500 text-sm"
                    required
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">New password</label>
                  <input
                    type="password"
                    placeholder="Create premium password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full bg-[#0B0E14] border border-gray-800 rounded-lg px-3.5 py-2 text-white focus:outline-none focus:border-amber-500 text-sm"
                    required
                  />
                </div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-[#D4AF37] text-black font-semibold rounded-lg py-2.5 cursor-pointer"
                >
                  {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Update Password'}
                </button>
              </>
            )}

            <div className="text-center mt-3">
              <button 
                type="button" 
                onClick={() => { setForgotMode(false); setSimulatedCode(null); }}
                className="text-xs text-amber-500 hover:underline"
              >
                Back to Sign In
              </button>
            </div>
          </form>
        )}

        {/* 3. Login / Register Form */}
        {!verificationMode && !forgotMode && (
          <form onSubmit={isLogin ? handleLogin : handleRegister} className="space-y-4">
            {!isLogin && (
              <>
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">Full Name</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500"><User className="w-4 h-4" /></span>
                    <input
                      type="text"
                      placeholder="Brian Hommie"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-[#0B0E14] border border-gray-800 rounded-lg pl-9 pr-4 py-2 text-white focus:outline-none focus:border-amber-500 text-sm"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">Country</label>
                  <div className="relative">
                    <span className="absolute left-3 top-2.5 text-gray-500"><Globe className="w-4 h-4" /></span>
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      className="w-full bg-[#0B0E14] border border-gray-800 rounded-lg pl-9 pr-4 py-2 text-white focus:outline-none focus:border-amber-500 text-sm"
                      required
                    />
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider mb-1">Email address</label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500"><Mail className="w-4 h-4" /></span>
                <input
                  type="email"
                  placeholder="you@domain.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-gray-800 rounded-lg pl-9 pr-4 py-2 text-white focus:outline-none focus:border-amber-500 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="block text-[11px] font-mono text-gray-400 uppercase tracking-wider">Password</label>
                {isLogin && (
                  <button 
                    type="button" 
                    onClick={() => setForgotMode(true)}
                    className="text-[11px] text-amber-500 hover:text-amber-400 focus:outline-none hover:underline"
                  >
                    Forgot Password?
                  </button>
                )}
              </div>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-gray-500"><KeyRound className="w-4 h-4" /></span>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-[#0B0E14] border border-gray-800 rounded-lg pl-9 pr-4 py-2 text-white focus:outline-none focus:border-amber-500 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-yellow-600 via-[#D4AF37] to-amber-500 hover:from-yellow-700 hover:to-amber-600 text-black font-bold rounded-lg py-2.5 font-sans flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-amber-500/10 transition-all mt-6"
            >
              {loading ? (
                <Loader2 className="w-5 h-5 animate-spin text-black" />
              ) : isLogin ? (
                'ENTER TERMINAL'
              ) : (
                'CREATE ACCOUNT'
              )}
            </button>

            <div className="text-center font-sans mt-5">
              <button
                type="button"
                className="text-white text-xs hover:underline"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setErrorMsg('');
                  setInfoMsg('');
                }}
              >
                {isLogin ? "No account? Register standard client credentials" : "Already verified? Authenticate direct profile"}
              </button>
            </div>
          </form>
        )}

        <div className="mt-8 pt-5 border-t border-gray-800/85 text-center">
          <p className="text-[10px] text-gray-500 font-mono">
            SECURE ACCESS PORT • AES-256-GCM DATA CHANNELS
          </p>
        </div>
      </div>
    </div>
  );
}
