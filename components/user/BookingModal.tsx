'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Room, User } from '@/types';
import { calculateDays, RESORT_MERCHANT_NAME, RESORT_PAYMENT_NUMBER } from '@/lib/utils';
import { X, Upload, Phone, Calendar, CheckCircle2, AlertCircle, Tag } from 'lucide-react';

interface BookingModalProps {
  room: Room;
  user: User;
  onClose: () => void;
}

export default function BookingModal({ room, user, onClose }: BookingModalProps) {
  const router = useRouter();

  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  const toLocalISO = (d: Date) =>
    new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16);

  const [checkIn, setCheckIn] = useState(toLocalISO(now));
  const [checkOut, setCheckOut] = useState(toLocalISO(tomorrow));
  const [senderPhone, setSenderPhone] = useState(''); // Maran -> Placeholder kaliya
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const totalDays = calculateDays(checkIn, checkOut);

  // Xisaabinta Qiimaha (Haddii >= 30 maalmood & monthly_price jiro -> Qiimo dhimis bille ah)
  const hasMonthlyDiscount = totalDays >= 30 && room.monthly_price && Number(room.monthly_price) > 0;
  const totalPrice = hasMonthlyDiscount
    ? Math.floor(totalDays / 30) * Number(room.monthly_price) +
      (totalDays % 30) * Number(room.price_per_night)
    : totalDays * Number(room.price_per_night);

  const handleConfirmBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!screenshot) {
      setError('Fadlan soo geli Screenshot-ka caddeynta lacag-bixinta!');
      return;
    }

    setLoading(true);

    try {
      const fileName = `screenshots/${Date.now()}_${screenshot.name.replace(/\s+/g, '_')}`;
      const { error: uploadError } = await supabase.storage
        .from('resort-images')
        .upload(fileName, screenshot);

      if (uploadError) {
        throw new Error('Sawirka lama soo rari karin: ' + uploadError.message);
      }

      const { data: urlData } = supabase.storage.from('resort-images').getPublicUrl(fileName);

      const { error: dbError } = await supabase.from('bookings').insert({
        user_id: user.id,
        room_id: room.id,
        check_in: new Date(checkIn).toISOString(),
        check_out: new Date(checkOut).toISOString(),
        total_days: totalDays,
        total_price: totalPrice,
        sender_phone: senderPhone.trim(),
        screenshot_url: urlData.publicUrl,
        status: 'pending',
      });

      if (dbError) {
        throw new Error('Dalabka lama keydin: ' + dbError.message);
      }

      setLoading(false);
      onClose();
      router.push('/my-bookings');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cilad ayaa dhacday!';
      setError(msg);
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl border border-orange-100 overflow-hidden my-auto">
        <div className="bg-gradient-to-r from-orange-600 to-amber-500 p-5 text-white flex items-center justify-between">
          <div>
            <h3 className="font-bold text-lg">
              Dalbo: {room.title || room.room_number}
            </h3>
            <p className="text-xs text-orange-100">
              {room.room_number} • ${room.price_per_night} / habeenkii
              {room.monthly_price ? ` • $${room.monthly_price} / bil` : ''}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/20 hover:bg-white/30 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleConfirmBooking} className="p-5 space-y-4">
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 px-3.5 py-2.5 rounded-xl flex items-center gap-2 text-xs font-medium">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                <Calendar className="w-3.5 h-3.5 inline mr-1 text-orange-600" />
                Check-in (Soo Galid)
              </label>
              <input
                type="datetime-local"
                required
                value={checkIn}
                onChange={(e) => setCheckIn(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                <Calendar className="w-3.5 h-3.5 inline mr-1 text-orange-600" />
                Check-out (Bixid)
              </label>
              <input
                type="datetime-local"
                required
                value={checkOut}
                onChange={(e) => setCheckOut(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-300 bg-white text-slate-900 text-xs outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div className="bg-orange-50 border border-orange-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="text-slate-600 font-medium">Muddada ({totalDays} habeen):</span>
              <span className="text-xl font-extrabold text-orange-700">${totalPrice}</span>
            </div>
            {hasMonthlyDiscount && (
              <p className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-md">
                <Tag className="w-3 h-3" /> Qiimo Dhimis Bille ah (Monthly Rate) ayaa laguu xisaabiyay!
              </p>
            )}
            <div className="pt-2 border-t border-orange-200/70 text-xs text-slate-700 space-y-1">
              <p className="font-bold text-orange-900">Ku soo dir lacagta lambarkan:</p>
              <p className="text-sm font-extrabold text-slate-900 bg-white px-3 py-1.5 rounded-lg border border-orange-200 inline-block">
                {RESORT_PAYMENT_NUMBER} ({RESORT_MERCHANT_NAME})
              </p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Lambarka aad lacagta ka soo dirtay *
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-orange-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                required
                placeholder="Tusaale: 615xxxxxx"
                value={senderPhone}
                onChange={(e) => setSenderPhone(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-700 mb-1">
              Soo geli Screenshot-ka Lacag-bixinta *
            </label>
            <label className="flex flex-col items-center justify-center border-2 border-dashed border-orange-300 rounded-xl p-4 cursor-pointer hover:bg-orange-50/50 transition">
              <Upload className="w-6 h-6 text-orange-600 mb-1" />
              <span className="text-xs font-semibold text-orange-700">
                {screenshot ? screenshot.name : 'Taabo si aad u doorato Screenshot (Sawir)'}
              </span>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setScreenshot(e.target.files?.[0] || null)}
                className="hidden"
              />
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-bold py-3.5 rounded-xl shadow-md shadow-orange-200 transition disabled:opacity-50"
          >
            <CheckCircle2 className="w-5 h-5" />
            <span>{loading ? 'Waa la dirayaa...' : 'Confirm Book Now'}</span>
          </button>
        </form>
      </div>
    </div>
  );
}