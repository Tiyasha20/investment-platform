import { motion } from 'framer-motion';
import { NavLink, Outlet } from 'react-router-dom';
import { BarChart3, GitBranch, WalletCards } from 'lucide-react';
import Sidebar from './Sidebar.jsx';

const mobileItems = [
  { to: '/', icon: BarChart3, label: 'Dashboard' },
  { to: '/investments', icon: WalletCards, label: 'Invest' },
  { to: '/referrals', icon: GitBranch, label: 'Network' }
];

export default function Layout() {
  return (
    <div className="flex min-h-screen bg-ink text-white">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 pb-24 pt-5 sm:px-6 lg:px-8 lg:pb-10">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="mx-auto max-w-7xl"
        >
          <Outlet />
        </motion.div>
      </main>
      <nav className="glass fixed bottom-3 left-3 right-3 z-40 grid grid-cols-3 gap-2 rounded-lg p-2 lg:hidden">
        {mobileItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `flex h-12 flex-col items-center justify-center gap-1 rounded-lg text-[11px] ${
                isActive ? 'bg-indigo/20 text-white' : 'text-white/55'
              }`
            }
          >
            <item.icon size={18} />
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
