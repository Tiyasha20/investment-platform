import { ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { formatCurrency } from '../utils/formatCurrency.js';

function TreeNode({ node, depth = 0 }) {
  const [open, setOpen] = useState(depth < 1);
  const children = [...(node.level2 || []), ...(node.level3 || [])];
  const hasChildren = children.length > 0;

  return (
    <div className="relative">
      <div className="flex items-center gap-3 rounded-lg border border-white/10 bg-white/[0.03] p-3">
        <button
          onClick={() => setOpen((value) => !value)}
          disabled={!hasChildren}
          className="grid h-8 w-8 place-items-center rounded-lg bg-white/[0.04] text-white/70 disabled:opacity-30"
          aria-label="Toggle referral node"
        >
          {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
        </button>
        <div className="grid h-10 w-10 place-items-center rounded-lg bg-gradient-to-br from-indigo/80 to-gold/80 font-heading font-bold">
          {node.name?.slice(0, 1)}
        </div>
        <div className="min-w-0 flex-1">
          <div className="truncate font-semibold">{node.name}</div>
          <div className="truncate text-xs text-white/42">{node.email}</div>
        </div>
        <div className="num text-right text-sm text-white">{formatCurrency(node.totalInvested)}</div>
      </div>
      {open && hasChildren && (
        <div className="ml-6 mt-3 space-y-3 border-l border-white/10 pl-4">
          {children.map((child) => (
            <TreeNode key={child.id || child._id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}

export default function ReferralTree({ tree }) {
  if (!tree) return null;

  return (
    <div className="glass rounded-lg p-5">
      <div className="mb-5 flex items-center justify-between gap-4">
        <div>
          <h2 className="font-heading text-xl font-bold">Referral Tree</h2>
          <p className="text-sm text-white/45">Three-level network map</p>
        </div>
      </div>
      <div className="space-y-3">
        {tree.level1?.length ? tree.level1.map((node) => <TreeNode key={node.id || node._id} node={node} />) : (
          <div className="rounded-lg border border-dashed border-white/10 p-8 text-center text-white/45">
            No referrals yet.
          </div>
        )}
      </div>
    </div>
  );
}
