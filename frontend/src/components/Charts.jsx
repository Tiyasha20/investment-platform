import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis
} from 'recharts';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/formatDate.js';

function TooltipBox({ active, payload, label }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-white/10 bg-[#111118]/95 p-3 shadow-indigo backdrop-blur">
      <div className="text-xs text-white/45">{label}</div>
      {payload.map((entry) => (
        <div key={entry.dataKey} className="num mt-1 text-sm" style={{ color: entry.color }}>
          {entry.name}: {formatCurrency(entry.value)}
        </div>
      ))}
    </div>
  );
}

export function ROIAreaChart({ data = [] }) {
  const chartData = data.map((row) => ({
    date: formatDate(row.date || row._id?.date, { year: false }),
    amount: row.amount || 0
  }));

  return (
    <div className="glass rounded-lg p-5">
      <div className="mb-5">
        <h2 className="font-heading text-xl font-bold">ROI Performance</h2>
        <p className="text-sm text-white/45">Last 30 days of credited returns</p>
      </div>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="roiGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={0.55} />
                <stop offset="100%" stopColor="#6366f1" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="transparent" />
            <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.42)', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.42)', fontSize: 12 }} />
            <Tooltip content={<TooltipBox />} cursor={{ stroke: 'rgba(99,102,241,0.25)' }} />
            <Area type="monotone" dataKey="amount" name="ROI" stroke="#6366f1" fill="url(#roiGradient)" strokeWidth={3} />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export function LevelIncomeBarChart({ summary = {} }) {
  const data = [
    { name: 'L1', income: summary.level1 || 0 },
    { name: 'L2', income: summary.level2 || 0 },
    { name: 'L3', income: summary.level3 || 0 }
  ];

  return (
    <div className="glass rounded-lg p-5">
      <div className="mb-5">
        <h2 className="font-heading text-xl font-bold">Level Income</h2>
        <p className="text-sm text-white/45">Commission distribution by depth</p>
      </div>
      <div className="h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data}>
            <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.52)' }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: 'rgba(255,255,255,0.42)', fontSize: 12 }} />
            <Tooltip content={<TooltipBox />} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
            <Bar dataKey="income" name="Income" fill="#f59e0b" radius={[7, 7, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
