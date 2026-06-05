import { motion } from 'framer-motion';
import { Banknote, Coins, TrendingUp, Wallet } from 'lucide-react';
import { LevelIncomeBarChart, ROIAreaChart } from '../components/Charts.jsx';
import { Skeleton, TableSkeleton } from '../components/Skeleton.jsx';
import StatCard from '../components/StatCard.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { useDashboard } from '../hooks/useDashboard.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate, longDate } from '../utils/formatDate.js';

const cardVariants = {
  hidden: { opacity: 0, y: 14 },
  show: (index) => ({ opacity: 1, y: 0, transition: { delay: index * 0.08 } })
};

export default function DashboardPage() {
  const { user } = useAuth();
  const { dashboard, loading } = useDashboard();
  const roiChartData = (dashboard?.roiSeries30 || []).filter((row) => row._id?.type === 'roi');

  const stats = [
    { title: 'Total Invested', value: dashboard?.totalInvested, icon: Banknote, data: dashboard?.recentROI, badge: `${dashboard?.activeInvestments || 0} active` },
    { title: 'Daily ROI', value: dashboard?.dailyROI, icon: TrendingUp, data: dashboard?.recentROI, badge: '+daily', accent: 'gold' },
    { title: 'Level Income', value: dashboard?.totalLevelIncome, icon: Coins, data: dashboard?.recentROI, badge: '+network' },
    { title: 'Wallet Balance', value: dashboard?.walletBalance, icon: Wallet, data: dashboard?.recentROI, badge: 'liquid', accent: 'gold' }
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-white/45">{longDate()}</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">Hello, {user?.name?.split(' ')[0]}</h1>
        </div>
        <div className="glass rounded-lg px-4 py-3">
          <div className="text-xs text-white/42">Referral code</div>
          <div className="num text-sm text-gold">{user?.referralCode}</div>
        </div>
      </header>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => <Skeleton key={index} className="h-44" />)}
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat, index) => (
            <motion.div key={stat.title} custom={index} variants={cardVariants} initial="hidden" animate="show">
              <StatCard {...stat} />
            </motion.div>
          ))}
        </div>
      )}

      <div className="grid gap-5 xl:grid-cols-[1.45fr_0.9fr]">
        {loading ? <Skeleton className="h-96" /> : <ROIAreaChart data={roiChartData} />}
        {loading ? <Skeleton className="h-96" /> : <LevelIncomeBarChart summary={dashboard?.levelIncomeSummary} />}
      </div>

      <section className="glass rounded-lg p-5">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="font-heading text-xl font-bold">Recent Transactions</h2>
            <p className="text-sm text-white/45">Last 10 ROI and level income credits</p>
          </div>
        </div>
        {loading ? (
          <TableSkeleton />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-white/38">
                <tr>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Type</th>
                  <th className="pb-3 font-medium">Level</th>
                  <th className="pb-3 text-right font-medium">Percent</th>
                  <th className="pb-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {dashboard?.recentTransactions?.map((item) => (
                  <tr key={item._id} className="text-white/72">
                    <td className="py-3">{formatDate(item.date)}</td>
                    <td className="py-3 capitalize">{item.type.replace('_', ' ')}</td>
                    <td className="py-3">{item.level ? `L${item.level}` : 'Direct ROI'}</td>
                    <td className="num py-3 text-right">{item.percentage}%</td>
                    <td className="num py-3 text-right text-white">{formatCurrency(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
