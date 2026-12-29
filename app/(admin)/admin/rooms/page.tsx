'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Room, RoomStatus } from '@/types';
import StatusBadge from '@/components/shared/StatusBadge';
import { PlusCircle, Trash2, Upload, CheckCircle2, AlertCircle, Pencil, X } from 'lucide-react';

export default function AdminRoomsPage() {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [roomNumber, setRoomNumber] = useState('');
  const [title, setTitle] = useState('');
  const [roomType, setRoomType] = useState('Single');
  const [price, setPrice] = useState('');
  const [monthlyPrice, setMonthlyPrice] = useState('');
  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(
    null
  );

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    const { data } = await supabase
      .from('rooms')
      .select('*')
      .order('room_number', { ascending: true });
    if (data) setRooms(data);
  };

  const resetForm = () => {
    setEditingId(null);
    setRoomNumber('');
    setTitle('');
    setRoomType('Single');
    setPrice('');
    setMonthlyPrice('');
    setDescription('');
    setImageFile(null);
  };

  const startEdit = (room: Room) => {
    setEditingId(room.id);
    setRoomNumber(room.room_number);
    setTitle(room.title || '');
    setRoomType(room.room_type);
    setPrice(String(room.price_per_night));
    setMonthlyPrice(room.monthly_price ? String(room.monthly_price) : '');
    setDescription(room.description || '');
    setImageFile(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setFeedback(null);

    try {
      let uploadedImageUrl: string | undefined = undefined;

      if (imageFile) {
        const fileName = `rooms/${Date.now()}_${imageFile.name.replace(/\s+/g, '_')}`;
        const { error: upErr } = await supabase.storage
          .from('resort-images')
          .upload(fileName, imageFile);
        if (!upErr) {
          const { data: urlData } = supabase.storage.from('resort-images').getPublicUrl(fileName);
          uploadedImageUrl = urlData.publicUrl;
        }
      }

      const payload = {
        room_number: roomNumber.trim(),
        title: title.trim() || null,
        room_type: roomType,
        price_per_night: Number(price),
        monthly_price: monthlyPrice ? Number(monthlyPrice) : null,
        description: description.trim() || null,
        ...(uploadedImageUrl ? { image_url: uploadedImageUrl } : {}),
      };

      if (editingId) {
        const { error } = await supabase.from('rooms').update(payload).eq('id', editingId);
        if (error) throw new Error('Waa la waayay in qolka la cusboonaysiiyo.');
        setFeedback({ type: 'success', text: `Qolka ${roomNumber} waa la cusboonaysiiyay!` });
      } else {
        const { error } = await supabase.from('rooms').insert({
          ...payload,
          image_url:
            uploadedImageUrl ||
            'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=800&q=80',
          status: 'available',
        });
       if (error) {
          throw new Error(
            error.code === '23505'
              ? 'Lambarka qolkan horay ayuu u jiray.'
              : 'Cilad: ' + error.message
          );
        }
        setFeedback({ type: 'success', text: `Qolka ${roomNumber} waa la diiwaangeliyay!` });
      }

      resetForm();
      fetchRooms();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Cilad ayaa dhacday.';
      setFeedback({ type: 'error', text: msg });
    }
    setLoading(false);
  };

  const handleStatusChange = async (id: string, newStatus: RoomStatus) => {
    await supabase.from('rooms').update({ status: newStatus }).eq('id', id);
    fetchRooms();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Ma hubtaa inaad tirtirto qolkan?')) return;
    await supabase.from('rooms').delete().eq('id', id);
    fetchRooms();
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Rooms Management</h2>
        <p className="text-sm text-slate-500">Ku dar qolal cusub, wax ka beddel, ama beddel xaaladdooda</p>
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

      {/* Add / Edit Room Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white p-5 rounded-2xl border border-orange-100 shadow-sm space-y-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-orange-700 font-bold text-sm">
            {editingId ? <Pencil className="w-4 h-4" /> : <PlusCircle className="w-4 h-4" />}
            <span>{editingId ? `Wax Ka Beddel: ${roomNumber}` : 'Ku Dar Qol Cusub'}</span>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500 hover:text-slate-800"
            >
              <X className="w-4 h-4" /> Jooji Edit-ka
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          <input
            type="text"
            required
            placeholder="Room # (Room 104) *"
            value={roomNumber}
            onChange={(e) => setRoomNumber(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
          />
          <input
            type="text"
            placeholder="Magaca Qolka (Optional)"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
          />
          <select
            value={roomType}
            onChange={(e) => setRoomType(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 text-sm outline-none focus:border-orange-500"
          >
            <option value="Single">Single</option>
            <option value="Double">Double</option>
            <option value="Family">Family</option>
            <option value="VIP Villa">VIP Villa</option>
          </select>
          <input
            type="number"
            required
            placeholder="Qiimaha Habeenkii ($) *"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
          />
          <input
            type="number"
            placeholder="Qiimaha Bisha ($ Optional)"
            value={monthlyPrice}
            onChange={(e) => setMonthlyPrice(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <input
            type="text"
            placeholder="Faahfaahin kooban (Optional)..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="px-3.5 py-2.5 rounded-xl border border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 text-sm outline-none focus:border-orange-500"
          />
          <label className="flex items-center justify-center gap-2 border border-dashed border-orange-300 rounded-xl px-4 py-2.5 cursor-pointer hover:bg-orange-50/50 text-xs font-semibold text-orange-700">
            <Upload className="w-4 h-4" />
            <span>{imageFile ? imageFile.name : 'Soo geli Sawirka Qolka (Optional)'}</span>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setImageFile(e.target.files?.[0] || null)}
              className="hidden"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="px-6 py-2.5 bg-gradient-to-r from-orange-600 to-amber-500 hover:from-orange-700 hover:to-amber-600 text-white font-bold rounded-xl text-sm transition"
        >
          {loading
            ? 'Waa la kaydinayaa...'
            : editingId
            ? 'Update Room (Keydi Isbeddelka)'
            : 'Ku Dar Qolka'}
        </button>
      </form>

      {/* Rooms Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left text-sm min-w-[650px]">
          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
            <tr>
              <th className="px-5 py-3">Room #</th>
              <th className="px-5 py-3">Magaca & Nooca</th>
              <th className="px-5 py-3">Qiimaha</th>
              <th className="px-5 py-3">Xaaladda</th>
              <th className="px-5 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rooms.map((r) => (
              <tr key={r.id} className="hover:bg-slate-50">
                <td className="px-5 py-3.5 font-bold text-orange-700">{r.room_number}</td>
                <td className="px-5 py-3.5">
                  <p className="font-semibold text-slate-900">{r.title || r.room_number}</p>
                  <p className="text-xs text-slate-500">{r.room_type}</p>
                </td>
                <td className="px-5 py-3.5 font-bold text-slate-800">
                  ${r.price_per_night}/n
                  {r.monthly_price ? (
                    <span className="block text-xs font-semibold text-emerald-600">
                      ${r.monthly_price}/bil
                    </span>
                  ) : null}
                </td>
                <td className="px-5 py-3.5">
                  <StatusBadge status={r.status} />
                </td>
                <td className="px-5 py-3.5 text-right space-x-2">
                  <select
                    value={r.status}
                    onChange={(e) => handleStatusChange(r.id, e.target.value as RoomStatus)}
                    className="px-2.5 py-1 rounded-lg border border-slate-300 bg-white text-slate-900 text-xs font-semibold"
                  >
                    <option value="available">Available</option>
                    <option value="booked">Booked</option>
                    <option value="maintenance">Maintenance</option>
                  </select>
                  <button
                    onClick={() => startEdit(r)}
                    title="Edit Room"
                    className="p-1.5 rounded-lg text-orange-600 hover:bg-orange-50"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(r.id)}
                    title="Delete Room"
                    className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}