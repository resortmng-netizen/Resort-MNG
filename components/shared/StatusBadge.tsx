import { BookingStatus, RoomStatus } from '@/types';

export default function StatusBadge({ status }: { status: BookingStatus | RoomStatus }) {
  const styles: Record<string, string> = {
    available: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    booked: 'bg-orange-100 text-orange-800 border-orange-200',
    maintenance: 'bg-slate-200 text-slate-700 border-slate-300',
    pending: 'bg-amber-100 text-amber-800 border-amber-200',
    verified: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    rejected: 'bg-rose-100 text-rose-800 border-rose-200',
    completed: 'bg-slate-100 text-slate-700 border-slate-200',
  };

  const labels: Record<string, string> = {
    available: 'Available',
    booked: 'Booked',
    maintenance: 'Maintenance',
    pending: 'Pending',
    verified: 'Verified',
    rejected: 'Rejected',
    completed: 'Completed',
  };

  return (
    <span
      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border uppercase tracking-wide ${
        styles[status] || 'bg-slate-100 text-slate-700'
      }`}
    >
      {labels[status] || status}
    </span>
  );
}