import { Copy, Network, Users } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { fetchReferralIncome, fetchReferralTree } from '../api/referrals.js';
import ReferralTree from '../components/ReferralTree.jsx';
import { Skeleton, TableSkeleton } from '../components/Skeleton.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { formatCurrency } from '../utils/formatCurrency.js';
import { formatDate } from '../utils/formatDate.js';

function countTree(tree) {
  const level1 = tree?.level1?.length || 0;
  const level2 = tree?.level1?.reduce((sum, user) => sum + (user.level2?.length || 0), 0) || 0;
  const level3 = tree?.level1?.reduce(
    (sum, user) => sum + (user.level2 || []).reduce((inner, child) => inner + (child.level3?.length || 0), 0),
    0
  ) || 0;
  return { level1, level2, level3 };
}

export default function ReferralsPage() {
  const { user } = useAuth();
  const [tree, setTree] = useState(null);
  const [income, setIncome] = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const counts = useMemo(() => countTree(tree), [tree]);
  const referralLink = `${window.location.origin}/auth?ref=${user?.referralCode || ''}`;

  useEffect(() => {
    let active = true;
    setLoading(true);

    Promise.all([fetchReferralTree(), fetchReferralIncome(page)])
      .then(([treeData, incomeData]) => {
        if (!active) return;
        setTree(treeData);
        setIncome(incomeData.income);
        setPagination(incomeData.pagination);
      })
      .catch((error) => toast.error(error.response?.data?.message || 'Referrals failed to load'))
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [page]);

  async function copyLink() {
    await navigator.clipboard.writeText(referralLink);
    toast.success('Referral link copied');
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm text-white/45">Network command</p>
          <h1 className="mt-2 font-heading text-3xl font-extrabold sm:text-4xl">Referrals</h1>
        </div>
      </header>

      <section className="glass rounded-lg p-5">
        <div className="mb-3 text-sm text-white/45">Referral link</div>
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="num min-w-0 flex-1 truncate rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 text-sm text-white/74">
            {referralLink}
          </div>
          <button onClick={copyLink} className="flex h-12 items-center justify-center gap-2 rounded-lg bg-indigo px-5 font-semibold shadow-indigo">
            <Copy size={18} /> Copy
          </button>
        </div>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Level 1', value: counts.level1, income: user?.levelIncome?.level1 || 0 },
          { label: 'Level 2', value: counts.level2, income: user?.levelIncome?.level2 || 0 },
          { label: 'Level 3', value: counts.level3, income: user?.levelIncome?.level3 || 0 }
        ].map((item) => (
          <div key={item.label} className="glass rounded-lg p-5">
            <div className="flex items-center justify-between">
              <div className="text-sm text-white/45">{item.label}</div>
              <div className="grid h-10 w-10 place-items-center rounded-lg border border-white/10 text-indigo">
                {item.label === 'Level 1' ? <Users size={19} /> : <Network size={19} />}
              </div>
            </div>
            <div className="num mt-4 text-3xl font-bold">{item.value}</div>
            <div className="num mt-1 text-sm text-gold">{formatCurrency(item.income)}</div>
          </div>
        ))}
      </section>

      {loading ? <Skeleton className="h-96" /> : <ReferralTree tree={tree} />}

      <section className="glass rounded-lg p-5">
        <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
          <div>
            <h2 className="font-heading text-xl font-bold">Level Income History</h2>
            <p className="text-sm text-white/45">Paginated referral earnings</p>
          </div>
          <div className="flex gap-2">
            <button disabled={page <= 1} onClick={() => setPage((value) => value - 1)} className="rounded-lg border border-white/10 px-3 py-2 text-sm disabled:opacity-40">Prev</button>
            <button disabled={!pagination || page >= pagination.pages} onClick={() => setPage((value) => value + 1)} className="rounded-lg border border-white/10 px-3 py-2 text-sm disabled:opacity-40">Next</button>
          </div>
        </div>
        {loading ? <TableSkeleton /> : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="text-white/38">
                <tr>
                  <th className="pb-3 font-medium">Date</th>
                  <th className="pb-3 font-medium">Level</th>
                  <th className="pb-3 font-medium">Source Plan</th>
                  <th className="pb-3 text-right font-medium">Percent</th>
                  <th className="pb-3 text-right font-medium">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/8">
                {income.map((item) => (
                  <tr key={item._id}>
                    <td className="py-3 text-white/66">{formatDate(item.date)}</td>
                    <td className="py-3 text-white">L{item.level}</td>
                    <td className="py-3 text-white/66">{item.investment?.planName || 'Investment'}</td>
                    <td className="num py-3 text-right">{item.percentage}%</td>
                    <td className="num py-3 text-right text-gold">{formatCurrency(item.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!income.length && <div className="py-8 text-center text-white/45">No level income yet.</div>}
          </div>
        )}
      </section>
    </div>
  );
}
