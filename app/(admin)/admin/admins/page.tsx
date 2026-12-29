'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { User } from '@/types';
import { ShieldPlus, Trash2, CheckCircle2, AlertCircle } from 'lucide-react';

export default function AdminManagementPage() {
  const [admins, setAdmins] = useState<User[]>([]);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    fetchAdmins();
  }, []);

  const fetchAdmins = async () => {
    const { data } = await supabase
      .from('users')
      .select('*')
      .eq('role', 'admin')
      .order('created_at', { ascending: false });
    if (data) setAdmins(data);
  };

  const handleAddAdmin = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);

    if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(password)) {
      setFeedback({
        type: 'error',
        text: 'Password-ku waa inuu ahaadaa ugu yaraan 8 xaraf, iyo 1 lambar!',
      });
      return;
    }

    setLoading(true);
    const { error } = await supabase.from('users').insert({
      full_name: fullName.trim(),
      email: email.trim().toLowerCase(),
      password,
      role: 'admin',
    });

    if (error) {
      setFeedback({ type: 'error', text: 'Email/Username-kan horay ayuu u jiray.' });
    } else {
      setFeedback({ type: 'success', text: `Admin ${fullName} waa la sameeyay!` });
      setFullName('');
      setEmail('');
      setPassword('');
      fetchAdmins();
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Ma hubtaa inaad tirtirto Admin-kan?')) return;
    await supabase.from('users').delete().eq('id', id);
    fetchAdmins();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Admins Management</h2>
        <p className="text-sm text-slate-500">Ku dar ama maamul maamulayaasha Resort-ka</p>
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-xl flex items-center gap-2 text-sm font-medium border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {feedback.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleAddAdmin}
          className="lg:col-span-5 bg-white p-5 rounded-2xl border border-orange-100 shadow-sm space-y-4 h-fit"
        >
          <div className="flex items-center gap-2 text-orange-700 font-bold text-sm">
            <ShieldPlus className="w-4 h-4" />
            <span>Ku Dar Admin Cusub</span>
          </div>

          <input
            type="text"
            required
            placeholder="Magaca oo Dhammaystiran"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
          />

          <input
            type="email"
            required
            placeholder="Gmail (tusaale: axmed@gmail.com)"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
          />

          <div>
            <input
              type="password"
              required
              placeholder="Password (8+ xaraf, 1 xaraf & 1 lambar)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-bold py-2.5 rounded-xl text-sm transition"
          >
            {loading ? 'Waa la samaynayaa...' : 'Ku Dar Admin'}
          </button>
        </form>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto h-fit">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
              <tr>
                <th className="px-5 py-3">Magaca</th>
                <th className="px-5 py-3">Gmail / Username</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {admins.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3 font-semibold text-slate-900">{a.full_name}</td>
                  <td className="px-5 py-3 text-orange-700 font-medium">{a.email}</td>
                  <td className="px-5 py-3 text-right">
                    {a.email !== 'admin' && (
                      <button
                        onClick={() => handleDelete(a.id)}
                        className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}