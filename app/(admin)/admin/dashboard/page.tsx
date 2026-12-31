'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Booking, Room } from '@/types';
import { formatDateTime } from '@/lib/utils';
import StatusBadge from '@/components/shared/StatusBadge';
import {
  BedDouble,
  Clock,
  Users,
  DollarSign,
  CheckCircle2,
  XCircle,
  ExternalLink,
  Calendar,
  LogOut as CheckOutIcon,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [rooms, setRooms] = useState<Room[]>([]);
  const [activeTab, setActiveTab] = useState<'pending' | 'calendar'>('pending');
  const [loading, setLoading] = useState(true);

  // Reject Reason Modal
  const [rejectTarget, setRejectTarget] = useState<Booking | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    const [bRes, rRes] = await Promise.all([
      supabase
        .from('bookings')
        .select('*, users(full_name, email, phone), rooms(room_number, title, room_type, price_per_night)')
        .order('created_at', { ascending: false }),
      supabase.from('rooms').select('*'),
    ]);

    if (bRes.data) setBookings(bRes.data);
    if (rRes.data) setRooms(rRes.data);
    setLoading(false);
  };

  // Verify Payment -> Booking = verified, Room = booked
  const handleVerify = async (booking: Booking) => {
    if (!confirm(`Are you sure you want to approve the payment from ${booking.users?.full_name} ($${booking.total_price})?`))
      return;

    await supabase.from('bookings').update({ status: 'verified' }).eq('id', booking.id);
    await supabase.from('rooms').update({ status: 'booked' }).eq('id', booking.room_id);
    fetchData();
  };

  // Confirm rejection with an optional reason
  const handleConfirmReject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectTarget) return;

    await supabase
      .from('bookings')
      .update({
        status: 'rejected',
        rejection_reason: rejectReason.trim() || null,
      })
      .eq('id', rejectTarget.id);

    setRejectTarget(null);
    setRejectReason('');
    fetchData();
  };

  // Check-out / Complete stay -> Room becomes available again
  const handleCheckOut = async (booking: Booking) => {
    if (!confirm(`Do you want to make room ${booking.rooms?.room_number} available again?`)) return;

    await supabase.from('bookings').update({ status: 'completed' }).eq('id', booking.id);
    await supabase.from('rooms').update({ status: 'available' }).eq('id', booking.room_id);
    fetchData();
  };

  const pendingBookings = bookings.filter((b) => b.status === 'pending');
  const activeBookings = bookings.filter((b) => b.status === 'verified');
  const availableRoomsCount = rooms.filter((r) => r.status === 'available').length;
  const totalRevenue = bookings
    .filter((b) => b.status === 'verified' || b.status === 'completed')
    .reduce((sum, b) => sum + Number(b.total_price), 0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Admin Dashboard</h2>
        <p className="text-sm text-slate-500">Manage payments and room schedules (Calendar)</p>
      </div>

      {/* 4 Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-emerald-100 shadow-sm">
          <div className="flex items-center justify-between text-emerald-600">
            <span className="text-xs sm:text-sm font-semibold">Available Rooms</span>
            <BedDouble className="w-5 h-5" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">{availableRoomsCount}</p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-amber-100 shadow-sm">
          <div className="flex items-center justify-between text-amber-600">
            <span className="text-xs sm:text-sm font-semibold">Pending Payments</span>
            <Clock className="w-5 h-5" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
            {pendingBookings.length}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-orange-100 shadow-sm">
          <div className="flex items-center justify-between text-orange-600">
            <span className="text-xs sm:text-sm font-semibold">Active Guests</span>
            <Users className="w-5 h-5" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
            {activeBookings.length}
          </p>
        </div>

        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-sm">
          <div className="flex items-center justify-between text-slate-600">
            <span className="text-xs sm:text-sm font-semibold">Total Revenue</span>
            <DollarSign className="w-5 h-5 text-orange-600" />
          </div>
          <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">${totalRevenue}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex bg-white p-1 rounded-xl border border-orange-100 shadow-sm w-fit">
        <button
          onClick={() => setActiveTab('pending')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
            activeTab === 'pending' ? 'bg-orange-600 text-white shadow' : 'text-slate-600'
          }`}
        >
          Payment Verification ({pendingBookings.length})
        </button>
        <button
          onClick={() => setActiveTab('calendar')}
          className={`px-4 py-2 rounded-lg text-xs font-bold transition ${
            activeTab === 'calendar' ? 'bg-orange-600 text-white shadow' : 'text-slate-600'
          }`}
        >
          Calendar & Guests ({activeBookings.length})
        </button>
      </div>

      {loading ? (
        <div className="text-center py-10 text-slate-400 text-sm">Loading...</div>
      ) : activeTab === 'pending' ? (
        /* PENDING PAYMENTS */
        <div className="space-y-4">
          {pendingBookings.length === 0 ? (
            <div className="bg-white rounded-2xl p-8 text-center border border-slate-200 text-slate-500 text-sm">
              There are no payment requests waiting for verification.
            </div>
          ) : (
            pendingBookings.map((b) => (
              <div
                key={b.id}
                className="bg-white rounded-2xl p-5 border border-orange-100 shadow-sm flex flex-col lg:flex-row lg:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold px-2.5 py-0.5 rounded bg-orange-50 text-orange-700 border border-orange-200">
                      {b.rooms?.room_number}
                    </span>
                    <StatusBadge status={b.status} />
                    <span className="text-sm font-extrabold text-orange-700">${b.total_price}</span>
                  </div>
                  <h4 className="font-bold text-slate-900">
                    {b.users?.full_name} ({b.users?.email})
                  </h4>
                  <p className="text-xs text-slate-600">
                    <strong>Room:</strong> {b.rooms?.title} ({b.total_days} nights) •{' '}
                    <strong>Payment Number:</strong> {b.sender_phone}
                  </p>
                  <p className="text-xs text-slate-500">
                    <Calendar className="w-3.5 h-3.5 inline mr-1 text-orange-500" />
                    {formatDateTime(b.check_in)} → {formatDateTime(b.check_out)}
                  </p>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <a
                    href={b.screenshot_url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-800 hover:bg-slate-200 transition"
                  >
                    <ExternalLink className="w-3.5 h-3.5" /> View Screenshot
                  </a>
                  <button
                    onClick={() => handleVerify(b)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Verify (Approve)
                  </button>
                  <button
                    onClick={() => setRejectTarget(b)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-rose-100 text-rose-800 hover:bg-rose-200 transition"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      ) : (
        /* CALENDAR / ACTIVE SCHEDULE */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
          {activeBookings.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">
              There are no guests currently staying in rooms.
            </div>
          ) : (
            <table className="w-full text-left text-sm min-w-[640px]">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                <tr>
                  <th className="px-5 py-3">Room</th>
                  <th className="px-5 py-3">Guest</th>
                  <th className="px-5 py-3">Check-in</th>
                  <th className="px-5 py-3">Check-out (End Date)</th>
                  <th className="px-5 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeBookings.map((b) => {
                  const isExpired = new Date(b.check_out) < new Date();
                  return (
                    <tr key={b.id} className="hover:bg-slate-50">
                      <td className="px-5 py-3.5 font-bold text-orange-700">
                        {b.rooms?.room_number}
                      </td>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-slate-900">{b.users?.full_name}</p>
                        <p className="text-xs text-slate-500">{b.sender_phone}</p>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-slate-600">
                        {formatDateTime(b.check_in)}
                      </td>
                      <td className="px-5 py-3.5 text-xs">
                        <span
                          className={`font-semibold ${
                            isExpired ? 'text-rose-600' : 'text-emerald-700'
                          }`}
                        >
                          {formatDateTime(b.check_out)} {isExpired && '(Booking period has ended!)'}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          onClick={() => handleCheckOut(b)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-bold bg-orange-100 text-orange-800 hover:bg-orange-200 transition"
                        >
                          <CheckOutIcon className="w-3.5 h-3.5" /> Check-out
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Reject Reason Modal */}
      {rejectTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <form
            onSubmit={handleConfirmReject}
            className="bg-white rounded-2xl w-full max-w-md p-5 space-y-4 shadow-2xl"
          >
            <h3 className="font-bold text-slate-900">Reject Booking: {rejectTarget.users?.full_name}</h3>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Rejection Reason (Optional - You can leave it blank)
              </label>
              <textarea
                rows={3}
                placeholder="Example: The payment screenshot is unclear or the payment amount is incorrect..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-rose-500 resize-none"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setRejectTarget(null);
                  setRejectReason('');
                }}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-slate-100 text-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 text-white hover:bg-rose-700"
              >
                Confirm Reject
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}