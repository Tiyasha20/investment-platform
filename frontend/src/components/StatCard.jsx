import { motion, useMotionValue, useTransform, animate } from 'framer-motion';
import { useEffect } from 'react';
import { Area, AreaChart, ResponsiveContainer } from 'recharts';
import { compactCurrency, formatCurrency } from '../utils/formatCurrency.js';

function AnimatedNumber({ value, currency = true }) {
  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) => (currency ? formatCurrency(latest) : Math.round(latest).toLocaleString()));

  useEffect(() => {
    const controls = animate(count, Number(value || 0), { duration: 0.9, ease: 'easeOut' });
    return controls.stop;
  }, [count, value]);

  return <motion.span>{rounded}</motion.span>;
}

export default function StatCard({ title, value, icon: Icon, data = [], badge = '+0.0%', accent = 'indigo' }) {
  const color = accent === 'gold' ? '#f59e0b' : '#6366f1';

  return (
    <motion.div
      whileHover={{ y: -4 }}
      className="glass group rounded-lg p-5 transition-shadow hover:shadow-indigo"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-sm text-white/52">{title}</div>
          <div className="num mt-3 text-2xl font-bold text-white">
            <AnimatedNumber value={value} />
          </div>
        </div>
        <div className="grid h-11 w-11 place-items-center rounded-lg border border-white/10 bg-white/[0.04]" style={{ color }}>
          <Icon size={21} />
        </div>
      </div>
      <div className="mt-4 flex items-end justify-between gap-3">
        <div className="h-12 flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data.length ? data : [{ amount: 0 }, { amount: value * 0.5 }, { amount: value }]}>
              <Area type="monotone" dataKey="amount" stroke={color} fill={color} fillOpacity={0.18} strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-xs font-semibold text-emerald-300">
          {badge}
        </span>
      </div>
      <div className="mt-2 text-xs text-white/35">Peak {compactCurrency(Math.max(value || 0, ...data.map((item) => item.amount || 0)))}</div>
    </motion.div>
  );
}
