'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Palmtree,
  Mail,
  Lock,
  User as UserIcon,
  Phone,
  AlertCircle,
  CheckCircle2,
  KeyRound,
} from 'lucide-react';

export default function UserLoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<'login' | 'register' | 'forgot'>('login');

  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // OTP Verification States (Register & Forgot Password)
  const [regStep, setRegStep] = useState<'form' | 'otp'>('form');
  const [forgotStep, setForgotStep] = useState<'email' | 'verify'>('email');
  const [generatedOtp, setGeneratedOtp] = useState('');
  const [enteredOtp, setEnteredOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setError('');
    setSuccessMsg('');
    setLoading(false);
    setRegStep('form');
    setForgotStep('email');
    setEnteredOtp('');
  }, [mode]);

  const validateGmail = (mail: string) => /^[a-zA-Z0-9._%+-]+@gmail\.com$/i.test(mail.trim());
  const validateStrongPassword = (pass: string) => /^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(pass);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');

    const cleanEmail = email.trim().toLowerCase();

    // 1. FORGOT PASSWORD
    if (mode === 'forgot') {
      if (forgotStep === 'email') {
        setLoading(true);
        const { data } = await supabase
          .from('users')
          .select('id')
          .eq('email', cleanEmail)
          .eq('role', 'user')
          .single();

        if (!data) {
          setError('This Gmail address was not found!');
          setLoading(false);
          return;
        }

        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        setGeneratedOtp(otp);

        const res = await fetch('/api/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, code: otp }),
        });
        const result = await res.json();

        if (result.demoCode) {
          setSuccessMsg(`Your verification code is: ${result.demoCode}`);
        } else {
          setSuccessMsg('A 6-digit code has been sent to your Gmail. Please check your inbox.');
        }
        setForgotStep('verify');
        setLoading(false);
        return;
      } else {
        if (enteredOtp.trim() !== generatedOtp) {
          setError('The code you entered is incorrect!');
          return;
        }
        if (!validateStrongPassword(newPassword)) {
          setError('The new password must be at least 8 characters long and contain 1 letter and 1 number!');
          return;
        }

        setLoading(true);
        const { error: upErr } = await supabase
          .from('users')
          .update({ password: newPassword })
          .eq('email', cleanEmail)
          .eq('role', 'user');

        if (upErr) {
          setError('An error occurred while changing your password.');
          setLoading(false);
          return;
        }

        setLoading(false);
        setMode('login');
        setPassword('');
        setSuccessMsg('Your password has been changed! You can now log in.');
        return;
      }
    }

    // Check Gmail and Password
    if (!validateGmail(cleanEmail)) {
      setError('Please enter a valid Gmail address (example: name@gmail.com)!');
      return;
    }

    // 2. REGISTER (With Gmail OTP Verification)
    if (mode === 'register') {
      if (regStep === 'form') {
        if (!validateStrongPassword(password)) {
          setError(
            'The password must be at least 8 characters long and contain 1 letter and 1 number!'
          );
          return;
        }

        setLoading(true);
        // Check if this Gmail address already exists
        const { data: existing } = await supabase
          .from('users')
          .select('id')
          .eq('email', cleanEmail)
          .single();

        if (existing) {
          setError('This Gmail address is already registered!');
          setLoading(false);
          return;
        }

        // Send Verification Code
        const otp = Math.floor(100000 + Math.random() * 900000).toString();
        setGeneratedOtp(otp);

        const res = await fetch('/api/send-otp', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, code: otp }),
        });
        const result = await res.json();

        if (result.demoCode) {
          setSuccessMsg(`Your verification code is: ${result.demoCode}`);
        } else {
          setSuccessMsg(
            `A 6-digit verification code has been sent to ${cleanEmail}. Enter it to verify your email!`
          );
        }
        setRegStep('otp');
        setLoading(false);
        return;
      } else {
        // Verify Registration OTP
        if (enteredOtp.trim() !== generatedOtp) {
          setError('The code you entered is incorrect! Please check your Gmail.');
          return;
        }

        setLoading(true);
        const { data, error: regError } = await supabase
          .from('users')
          .insert({
            email: cleanEmail,
            full_name: fullName.trim(),
            phone: phone.trim(),
            password,
            role: 'user',
          })
          .select()
          .single();

        if (regError || !data) {
          setError('An error occurred while creating your account.');
          setLoading(false);
          return;
        }

        localStorage.setItem('resort_user', JSON.stringify(data));
        setLoading(false);
        setSuccessMsg(`Congratulations ${data.full_name}! Your account has been created successfully.`);
        setTimeout(() => {
          router.push('/');
        }, 1500);
        return;
      }
    }

    // 3. LOGIN
    setLoading(true);
    try {
      const { data, error: dbError } = await supabase
        .from('users')
        .select('*')
        .eq('email', cleanEmail)
        .eq('password', password)
        .eq('role', 'user')
        .single();

      if (dbError || !data) {
        setError('Incorrect Gmail or password!');
        setLoading(false);
        return;
      }

      localStorage.setItem('resort_user', JSON.stringify(data));
      setLoading(false);
      router.push('/');
    } catch {
      setError('Something went wrong. Please try again.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 flex flex-col justify-center items-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-orange-100 overflow-hidden">
        <div className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 p-6 text-center text-white">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center mx-auto mb-3 shadow-inner">
            <Palmtree className="w-9 h-9 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-wide">Resort Management</h1>
          <p className="text-orange-100 text-sm mt-1">
            {mode === 'login'
              ? 'Log in to book a room'
              : mode === 'register'
              ? 'Create a New Account'
              : 'Reset Your Password'}
          </p>
        </div>

        {mode !== 'forgot' && (
          <div className="grid grid-cols-2 border-b border-orange-100 bg-orange-50/40 p-1.5 gap-1">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`py-2.5 rounded-xl text-xs font-bold transition ${
                mode === 'login'
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-slate-600 hover:text-orange-600'
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`py-2.5 rounded-xl text-xs font-bold transition ${
                mode === 'register'
                  ? 'bg-white text-orange-600 shadow-sm'
                  : 'text-slate-600 hover:text-orange-600'
              }`}
            >
              Register
            </button>
          </div>
        )}

        <form onSubmit={handleSubmit} autoComplete="off" className="p-6 space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-4 py-3 rounded-xl flex items-center gap-2 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {successMsg && (
            <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-4 py-3 rounded-xl flex items-center gap-2 text-xs font-medium">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {mode === 'register' && regStep === 'form' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Full Name
                </label>
                <div className="relative">
                  <UserIcon className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="Example: Ali Hassan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Phone Number
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    placeholder="615xxxxxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </>
          )}

          {/* Email field */}
          {!(mode === 'register' && regStep === 'otp') && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Gmail</label>
              <div className="relative">
                <Mail className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  disabled={mode === 'forgot' && forgotStep === 'verify'}
                  placeholder="ali@gmail.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500 disabled:bg-slate-100"
                />
              </div>
            </div>
          )}

          {/* Password field for Login & Register step 1 */}
          {(mode === 'login' || (mode === 'register' && regStep === 'form')) && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Password</label>
              <div className="relative">
                <Lock className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  autoComplete="new-password"
                  placeholder="••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
                />
              </div>
              {mode === 'register' && (
                <p className="text-[11px] text-slate-500 mt-1">
                  Must be at least 8 characters long and contain at least 1 letter and 1 number.
                </p>
              )}
              {mode === 'login' && (
                <div className="text-right mt-1">
                  <button
                    type="button"
                    onClick={() => setMode('forgot')}
                    className="text-xs font-semibold text-orange-600 hover:underline"
                  >
                    Forgot Password?
                  </button>
                </div>
              )}
            </div>
          )}

          {/* OTP Input for Register Step 2 */}
          {mode === 'register' && regStep === 'otp' && (
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Gmail Verification Code (6 Digits)
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  required
                  placeholder="123456"
                  value={enteredOtp}
                  onChange={(e) => setEnteredOtp(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
                />
              </div>
            </div>
          )}

          {/* Forgot Password Step 2 */}
          {mode === 'forgot' && forgotStep === 'verify' && (
            <>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Verification Code (6 Digits)
                </label>
                <div className="relative">
                  <KeyRound className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    placeholder="123456"
                    value={enteredOtp}
                    onChange={(e) => setEnteredOtp(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  New Password (8+ characters, 1 letter & 1 number)
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="password"
                    required
                    placeholder="••••••"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
                  />
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-semibold py-3 rounded-xl shadow-md shadow-orange-200 transition disabled:opacity-50"
          >
            {loading
              ? 'Please wait...'
              : mode === 'login'
              ? 'Login'
              : mode === 'register'
              ? regStep === 'form'
                ? 'Send Verification Code'
                : 'Verify & Create Account'
              : forgotStep === 'email'
              ? 'Send Code to Gmail'
              : 'Reset Password'}
          </button>

          {mode === 'forgot' && (
            <button
              type="button"
              onClick={() => setMode('login')}
              className="w-full text-xs text-slate-500 hover:text-orange-600 font-semibold"
            >
              ← Back to Login
            </button>
          )}

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
            <Link href="/" className="text-slate-500 hover:text-orange-600 font-medium">
              ← View Rooms (Guest)
            </Link>
            <Link href="/admin-login" className="text-orange-600 hover:text-orange-700 font-semibold">
              Admin Login →
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}