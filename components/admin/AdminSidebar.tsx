'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, BedDouble, Shield, LogOut, Palmtree } from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const router = useRouter();

  const handleLogout = () => {
    if (!confirm('Ma hubtaa inaad ka baxdo qaybta maamulka?')) return;
    localStorage.removeItem('resort_admin');
    router.push('/admin-login');
  };

  const links = [
    { href: '/admin/dashboard', label: 'Dashboard & Bookings', icon: LayoutDashboard },
    { href: '/admin/rooms', label: 'Rooms Management', icon: BedDouble },
    { href: '/admin/admins', label: 'Admins Management', icon: Shield },
  ];

  return (
    <>
      {/* Mobile Header (Taleefanka) */}
      <header className="md:hidden bg-stone-950 text-white p-4 flex items-center justify-between sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-600 to-amber-500 flex items-center justify-center">
            <Palmtree className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-sm">Resort Management</span>
        </div>
        <div className="flex items-center gap-2">
          {links.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold ${
                  isActive ? 'bg-orange-600 text-white' : 'text-stone-300'
                }`}
              >
                {item.label.split(' ')[0]}
              </Link>
            );
          })}
          <button onClick={handleLogout} className="p-1.5 text-rose-400">
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Desktop Sidebar (Kombiyuutarka) */}
      <aside className="hidden md:flex w-64 bg-stone-950 text-white flex-col min-h-screen shrink-0 shadow-xl">
        <div className="p-5 border-b border-stone-800 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-600 to-amber-500 flex items-center justify-center shrink-0">
            <Palmtree className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-sm leading-tight">Resort Management</h1>
            <p className="text-[11px] text-orange-400">Admin Panel</p>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1.5">
          {links.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                  isActive
                    ? 'bg-gradient-to-r from-orange-600 to-amber-500 text-white shadow-md'
                    : 'text-stone-300 hover:bg-stone-900 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-stone-800">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-rose-400 hover:bg-rose-950/40 transition"
          >
            <LogOut className="w-5 h-5" />
            <span>Ka Bax (Logout)</span>
          </button>
        </div>
      </aside>
    </>
  );
}