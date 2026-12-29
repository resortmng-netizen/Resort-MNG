'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Room, User } from '@/types';
import Navbar from '@/components/shared/Navbar';
import StatusBadge from '@/components/shared/StatusBadge';
import BookingModal from '@/components/user/BookingModal';
import { BedDouble, Sparkles } from 'lucide-react';

export default function HomePage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<Room[]>([]);
  const [filter, setFilter] = useState<'all' | 'available'>('all');
  const [user, setUser] = useState<User | null>(null);
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem('resort_user');
    if (stored) setUser(JSON.parse(stored));
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    const { data } = await supabase
      .from('rooms')
      .select('*')
      .order('room_number', { ascending: true });
    if (data) setRooms(data);
    setLoading(false);
  };

  const handleBookClick = (room: Room) => {
    if (!user) {
      router.push('/login');
      return;
    }
    setSelectedRoom(room);
  };

  const visibleRooms = filter === 'all' ? rooms : rooms.filter((r) => r.status === 'available');

  return (
    <div className="min-h-screen bg-stone-50">
      <Navbar />

      <section className="bg-gradient-to-r from-orange-600 via-orange-500 to-amber-500 text-white py-12 px-4">
        <div className="max-w-6xl mx-auto text-center space-y-3">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 text-xs font-semibold backdrop-blur-sm">
            <Sparkles className="w-3.5 h-3.5" /> Ku soo dhawoow Resort Management
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            Naso oo Ku Raaxayso Qolalka Ugu Quruxda Badan
          </h2>
          <p className="text-orange-100 text-sm max-w-xl mx-auto">
            Eeg qolalka banaan, dooro taariikhdaada, kuna bixi si fudud oo gacanta ah (EVC Plus /
            Zaad).
          </p>
        </div>
      </section>

      <main className="max-w-6xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
            <BedDouble className="w-6 h-6 text-orange-600" />
            Qolalka Resort-ka ({visibleRooms.length})
          </h3>

          <div className="flex bg-white p-1 rounded-xl border border-orange-100 shadow-sm">
            <button
              onClick={() => setFilter('all')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                filter === 'all' ? 'bg-orange-600 text-white' : 'text-slate-600'
              }`}
            >
              Dhammaan
            </button>
            <button
              onClick={() => setFilter('available')}
              className={`px-4 py-1.5 rounded-lg text-xs font-bold transition ${
                filter === 'available' ? 'bg-orange-600 text-white' : 'text-slate-600'
              }`}
            >
              Kuwa Banaan Kaliya
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-slate-400 text-sm">Qolalka waa la soo rarayaa...</div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {visibleRooms.map((room) => (
              <div
                key={room.id}
                className="bg-white rounded-2xl border border-orange-100 shadow-sm overflow-hidden flex flex-col hover:shadow-md transition"
              >
                <div className="relative h-48 bg-slate-200">
                  <img
                    src={
                      room.image_url ||
                      'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80'
                    }
                    alt={room.title || room.room_number}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-black/65 backdrop-blur-sm text-white text-xs font-bold px-2.5 py-1 rounded-lg">
                    {room.room_number}
                  </div>
                  <div className="absolute top-3 right-3">
                    <StatusBadge status={room.status} />
                  </div>
                </div>

                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-bold uppercase text-orange-600">
                        {room.room_type}
                      </span>
                      <div className="text-right">
                        <span className="text-lg font-extrabold text-slate-900">
                          ${room.price_per_night}
                          <span className="text-xs font-normal text-slate-500">/habeen</span>
                        </span>
                        {room.monthly_price && Number(room.monthly_price) > 0 && (
                          <p className="text-[11px] font-bold text-emerald-600">
                            ama ${room.monthly_price}/bil
                          </p>
                        )}
                      </div>
                    </div>
                    <h4 className="font-bold text-slate-900 text-base mt-1">
                      {room.title || room.room_number}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1.5 line-clamp-2">
                      {room.description}
                    </p>
                  </div>

                  <button
                    disabled={room.status !== 'available'}
                    onClick={() => handleBookClick(room)}
                    className={`w-full py-2.5 rounded-xl font-bold text-sm transition ${
                      room.status === 'available'
                        ? 'bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white shadow-sm'
                        : 'bg-slate-100 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {room.status === 'available'
                      ? 'Book Now'
                      : room.status === 'maintenance'
                      ? 'Dayactir baa ku socda'
                      : 'Waa La Deggan Yahay'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {selectedRoom && user && (
        <BookingModal
          room={selectedRoom}
          user={user}
          onClose={() => setSelectedRoom(null)}
        />
      )}
    </div>
  );
}