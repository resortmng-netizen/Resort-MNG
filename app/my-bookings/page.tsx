'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { Booking, User } from '@/types';
import { formatDateTime } from '@/lib/utils';
import Navbar from '@/components/shared/Navbar';
import StatusBadge from '@/components/shared/StatusBadge';
import { CalendarCheck, ArrowLeft, ExternalLink, PartyPopper } from 'lucide-react';

export default function MyBookingsPage() {
  const router = useRouter();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('resort_user');
    if (!stored) {
      router.push('/login');
      return;
    }
    const user: User = JSON.parse(stored);
    fetchMyBookings(user.id);
  }, [router]);

  const fetchMyBookings = async (userId: string) => {
    const { data } = await supabase
      .from('bookings')
      .select('*, rooms(room_number, title, room_type, price_per_night)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (data) setBookings(data);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-5">
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-1 text-xs font-semibold text-orange-600 mb-1"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Ku laabo Qolalka
          </Link>
          <h2 className="text-2xl font-bold text-slate-900">Dalabyadayda (My Bookings)</h2>
        </div>

        {loading ? (
          <div className="text-center py-10 text-slate-400 text-sm">Waa la soo rarayaa...</div>
        ) : bookings.length === 0 ? (
          <div className="bg-white rounded-2xl p-10 text-center border border-orange-100 shadow-sm">
            <CalendarCheck className="w-12 h-12 text-orange-200 mx-auto mb-2" />
            <p className="text-slate-600 font-medium text-sm">Weli wax qol ah ma aadan dalban.</p>
            <Link
              href="/"
              className="inline-block mt-3 px-4 py-2 rounded-xl bg-orange-600 text-white text-xs font-bold"
            >
              Eeg Qolalka Banaan
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm space-y-3"
              >
                {/* Hambalyo & Soo Dhaweyn marka la aqbalo */}
                {b.status === 'verified' && (
                  <div className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 rounded-xl p-3.5 flex items-start gap-3">
                    <PartyPopper className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-bold text-emerald-900">
                        Hambalyo! Dalabkaagii waa la aqbalay!
                      </p>
                      <p className="text-xs text-emerald-700 mt-0.5">
                        Qolkaagu ({b.rooms?.room_number}) wuu kuu diyaar yahay — waad soo degi
                        kartaa! Ku soo dhawoow Resort-ka.
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-md bg-orange-50 text-orange-700 border border-orange-200">
                        {b.rooms?.room_number}
                      </span>
                      <StatusBadge status={b.status} />
                    </div>
                    <h3 className="font-bold text-slate-900 text-base">
                      {b.rooms?.title || b.rooms?.room_number}
                    </h3>
                    <p className="text-xs text-slate-600">
                      <strong>Check-in:</strong> {formatDateTime(b.check_in)} →{' '}
                      <strong>Check-out:</strong> {formatDateTime(b.check_out)}
                    </p>
                    <p className="text-xs text-slate-500">
                      Lambarka lacagta: <strong>{b.sender_phone}</strong> • Wadarta:{' '}
                      <strong className="text-orange-700">${b.total_price}</strong> ({b.total_days}{' '}
                      habeen)
                    </p>
                    {b.status === 'rejected' && b.rejection_reason && (
                      <p className="text-xs text-rose-700 font-medium bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg inline-block">
                        Sababta loo diiday: {b.rejection_reason}
                      </p>
                    )}
                  </div>

                  <a
                    href={b.screenshot_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700 hover:bg-orange-50 hover:text-orange-700 transition shrink-0 w-fit"
                  >
                    <span>Eeg Screenshot</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}