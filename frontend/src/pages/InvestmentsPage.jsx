import { motion } from 'framer-motion';
import { CalendarDays, Check, Gem, Plus, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { createInvestment } from '../api/investments.js';
import { Skeleton, TableSkeleton } from '../components/Skeleton.jsx';
import { useInvestments } from '../hooks/useInvestments.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/formatDate.js';

function daysProgress(investment) {
  const start = new Date(investment.startDate).getTime();
  const end = new Date(investment.endDate).getTime();
  const now = Date.now();
  if (end <= start) return 100;
  return Math.max(0, Math.min(100, ((now - start) / (end - start)) * 100));
}

export default function InvestmentsPage() {
  const { plans, investments, loading, reload } = useInvestments();
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeInvestments = useMemo(() => investments.filter((item) => item.status === 'active'), [investments]);

  async function submitInvestment(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      await createInvestment({ planId: selectedPlan._id, amount: Number(amount) });
      toast.success('Investment created');
      setSelectedPlan(null);
      setAmount('');
      await reload();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Investment failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-white/45">Plan marketplace</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">Investments</h1>
        </div>
      </header>

      <section className="grid gap-4 md:grid-cols-3">
        {loading ? Array.from({ length: 3 }).map((_, index) => <Skeleton key={index} className="h-72" />) : plans.map((plan) => (
          <motion.article
            key={plan._id}
            whileHover={{ y: -6 }}
            className="glass group relative overflow-hidden rounded-lg p-5 transition-shadow hover:shadow-gold"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-heading text-2xl font-bold">{plan.name}</h2>
                <p className="mt-1 text-sm text-white/45">{plan.durationDays} day term</p>
              </div>
              <div className="grid h-11 w-11 place-items-center rounded-lg border border-gold/25 bg-gold/10 text-gold">
                <Gem size={20} />
              </div>
            </div>
            <div className="num mt-7 text-4xl font-bold text-white">{plan.dailyROIPercent}%</div>
            <div className="text-sm text-white/45">daily ROI · {plan.totalROIPercent}% total</div>
            <div className="mt-6 space-y-3 text-sm">
              <div className="flex justify-between border-b border-white/8 pb-3 text-white/58"><span>Minimum</span><span className="num text-white">{formatCurrency(plan.minAmount)}</span></div>
              <div className="flex justify-between border-b border-white/8 pb-3 text-white/58"><span>Maximum</span><span className="num text-white">{formatCurrency(plan.maxAmount)}</span></div>
              <div className="flex justify-between text-white/58"><span>Levels</span><span className="num text-white">{plan.levelIncomePercents.join('% / ')}%</span></div>
            </div>
            <button
              onClick={() => {
                setSelectedPlan(plan);
                setAmount(plan.minAmount);
              }}
              className="mt-7 flex h-11 w-full translate-y-2 items-center justify-center gap-2 rounded-lg bg-indigo font-semibold opacity-90 transition group-hover:translate-y-0 group-hover:opacity-100"
            >
              <Plus size={18} /> Invest Now
            </button>
          </motion.article>
        ))}
      </section>

      <section className="glass rounded-lg p-5">
        <div className="mb-5">
          <h2 className="font-heading text-xl font-bold">Active Investments</h2>
          <p className="text-sm text-white/45">Progress and ROI status by plan</p>
        </div>
        {loading ? <TableSkeleton /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="text-white/38">
                <tr>
                  <th className="pb-3 font-medium">Plan</th>
                  <th className="pb-3 text-right font-medium">Amount</th>
                  <th className="pb-3 font-medium">Term</th>
                  <th className="pb-3 font-medium">Progress</th>
                  <th className="pb-3 text-right font-medium">ROI Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {activeInvestments.map((investment) => {
                  const progress = daysProgress(investment);
                  return (
                    <tr key={investment._id}>
                      <td className="py-4 font-semibold">{investment.planName}</td>
                      <td className="num py-4 text-right">{formatCurrency(investment.amount)}</td>
                      <td className="py-4 text-white/58">{formatDate(investment.startDate)} to {formatDate(investment.endDate)}</td>
                      <td className="py-4">
                        <div className="h-2 w-full rounded-full bg-white/8">
                          <div className="h-2 rounded-full bg-gradient-to-r from-indigo to-gold" style={{ width: `${progress}%` }} />
                        </div>
                      </td>
                      <td className="num py-4 text-right text-gold">{formatCurrency(investment.totalROIEarned)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedPlan && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 px-4 backdrop-blur-sm">
          <motion.form initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} onSubmit={submitInvestment} className="glass w-full max-w-lg rounded-lg p-5 shadow-indigo">
            <div className="mb-5 flex items-center justify-between">
              <div>
                <h2 className="font-heading text-2xl font-bold">{selectedPlan.name}</h2>
                <p className="text-sm text-white/45">Create investment</p>
              </div>
              <button type="button" onClick={() => setSelectedPlan(null)} className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-white/62 hover:text-white">
                <X size={18} />
              </button>
            </div>
            <label className="text-sm text-white/58">Amount</label>
            <input className="num mt-2 w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 outline-none focus:border-indigo" type="number" min={selectedPlan.minAmount} max={selectedPlan.maxAmount} value={amount} onChange={(event) => setAmount(event.target.value)} />
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
              <div className="rounded-lg border border-white/10 p-3"><CalendarDays className="mb-2 text-indigo" size={18} />{selectedPlan.durationDays} days</div>
              <div className="rounded-lg border border-white/10 p-3"><Check className="mb-2 text-gold" size={18} />{selectedPlan.dailyROIPercent}% daily</div>
            </div>
            <button disabled={submitting} className="mt-5 h-12 w-full rounded-lg bg-indigo font-semibold shadow-indigo disabled:opacity-60">
              {submitting ? 'Creating...' : 'Confirm Investment'}
            </button>
          </motion.form>
        </div>
      )}
    </div>
  );
}
