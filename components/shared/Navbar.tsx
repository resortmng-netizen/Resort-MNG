'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { User } from '@/types';
import { Palmtree, LogIn, LogOut, CalendarCheck } from 'lucide-react';

export default function Navbar() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem('resort_user');
    if (stored) setUser(JSON.parse(stored));
  }, []);

  const handleLogout = () => {
    if (!confirm('Are you sure you want to log out of your account?')) return;
    localStorage.removeItem('resort_user');
    setUser(null);
    router.push('/login');
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-orange-100 shadow-sm">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-600 to-amber-500 flex items-center justify-center text-white shadow-sm">
            <Palmtree className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-slate-900 text-base leading-tight">Resort Management</h1>
            <p className="text-[11px] font-medium text-orange-600">Luxury Resort</p>
          </div>
        </Link>

        <div className="flex items-center gap-3">
          {user ? (
            <>
              <span className="hidden sm:inline-block text-xs font-semibold text-slate-700">
                Welcome, <strong className="text-orange-700">{user.full_name}</strong>
              </span>
              <Link
                href="/my-bookings"
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-orange-50 text-orange-700 hover:bg-orange-100 transition"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>My Bookings</span>
              </Link>
              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-rose-600 hover:bg-rose-50 transition"
              >
                <LogOut className="w-4 h-4" />
                <span className="hidden sm:inline">Logout</span>
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-sm hover:from-orange-700 hover:to-amber-600 transition"
            >
              <LogIn className="w-4 h-4" />
              <span>Login / Register</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}