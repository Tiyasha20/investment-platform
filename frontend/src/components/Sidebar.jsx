import { AnimatePresence, motion } from 'framer-motion';
import { BarChart3, GitBranch, LogOut, Menu, WalletCards } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../hooks/useAuth.js';

const items = [
  { to: '/', label: 'Dashboard', icon: BarChart3 },
  { to: '/investments', label: 'Investments', icon: WalletCards },
  { to: '/referrals', label: 'Referrals', icon: GitBranch }
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();

  return (
    <motion.aside
      animate={{ width: collapsed ? 88 : 268 }}
      className="glass sticky top-0 hidden h-screen shrink-0 flex-col border-y-0 border-l-0 px-4 py-5 lg:flex"
    >
      <div className="flex items-center justify-between">
        <AnimatePresence initial={false}>
          {!collapsed && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <div className="font-heading text-xl font-extrabold">NextChain</div>
              <div className="text-xs text-white/45">Capital desk</div>
            </motion.div>
          )}
        </AnimatePresence>
        <button
          onClick={() => setCollapsed((value) => !value)}
          className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-white/70 hover:text-white"
          aria-label="Toggle sidebar"
        >
          <Menu size={18} />
        </button>
      </div>

      <nav className="mt-10 space-y-2">
        {items.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) =>
              `relative flex h-12 items-center gap-3 rounded-lg px-3 transition ${
                isActive ? 'bg-indigo/15 text-white shadow-indigo' : 'text-white/58 hover:bg-white/[0.04] hover:text-white'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && <span className="absolute left-0 h-7 w-1 rounded-r-full bg-indigo" />}
                <item.icon size={20} />
                {!collapsed && <span className="font-medium">{item.label}</span>}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-3">
        <div className="rounded-lg border border-white/10 bg-white/[0.03] p-3">
          <div className="flex items-center gap-3">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-gradient-to-br from-indigo to-gold font-heading font-bold">
              {user?.name?.slice(0, 1) || 'U'}
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-sm font-semibold">{user?.name}</div>
                <div className="truncate font-mono text-[11px] text-white/45">{user?.referralCode}</div>
              </div>
            )}
          </div>
        </div>
        <button
          onClick={logout}
          className="flex h-11 w-full items-center justify-center gap-2 rounded-lg border border-white/10 text-white/65 hover:bg-white/[0.04] hover:text-white"
        >
          <LogOut size={18} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </motion.aside>
  );
}
