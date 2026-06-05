import { motion } from 'framer-motion';
import { Eye, EyeOff, Sparkles } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth.js';

function ParticleCanvas() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const context = canvas.getContext('2d');
    let frame;
    let particles = [];

    function resize() {
      canvas.width = canvas.offsetWidth * window.devicePixelRatio;
      canvas.height = canvas.offsetHeight * window.devicePixelRatio;
      context.setTransform(window.devicePixelRatio, 0, 0, window.devicePixelRatio, 0, 0);
      particles = Array.from({ length: 56 }, () => ({
        x: Math.random() * canvas.offsetWidth,
        y: Math.random() * canvas.offsetHeight,
        vx: (Math.random() - 0.5) * 0.35,
        vy: (Math.random() - 0.5) * 0.35,
        r: Math.random() * 2 + 1
      }));
    }

    function draw() {
      context.clearRect(0, 0, canvas.offsetWidth, canvas.offsetHeight);
      context.fillStyle = 'rgba(99,102,241,0.85)';
      context.strokeStyle = 'rgba(245,158,11,0.18)';
      particles.forEach((particle, index) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        if (particle.x < 0 || particle.x > canvas.offsetWidth) particle.vx *= -1;
        if (particle.y < 0 || particle.y > canvas.offsetHeight) particle.vy *= -1;
        context.beginPath();
        context.arc(particle.x, particle.y, particle.r, 0, Math.PI * 2);
        context.fill();

        particles.slice(index + 1).forEach((other) => {
          const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
          if (distance < 120) {
            context.globalAlpha = 1 - distance / 120;
            context.beginPath();
            context.moveTo(particle.x, particle.y);
            context.lineTo(other.x, other.y);
            context.stroke();
            context.globalAlpha = 1;
          }
        });
      });
      frame = requestAnimationFrame(draw);
    }

    resize();
    draw();
    window.addEventListener('resize', resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return <canvas ref={ref} className="absolute inset-0 h-full w-full" />;
}

export default function AuthPage() {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [searchParams] = useSearchParams();
  const { login, register } = useAuth();
  const refCode = searchParams.get('ref') || '';

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    referralCode: refCode
  });

  async function submit(event) {
    event.preventDefault();
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email: form.email, password: form.password });
      } else {
        await register(form);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen bg-ink text-white lg:grid-cols-[1.1fr_0.9fr]">
      <section className="relative hidden overflow-hidden border-r border-white/10 lg:block">
        <ParticleCanvas />
        <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(10,10,15,0.55),rgba(10,10,15,0.96))]" />
        <div className="relative z-10 flex h-full flex-col justify-between p-12">
          <div className="flex items-center gap-3">
            <div className="grid h-12 w-12 place-items-center rounded-lg bg-indigo/20 text-indigo">
              <Sparkles />
            </div>
            <div>
              <div className="font-heading text-2xl font-extrabold">NextChain Capital</div>
              <div className="text-sm text-white/45">Automated ROI and referral intelligence</div>
            </div>
          </div>
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="max-w-xl">
            <h1 className="font-heading text-6xl font-extrabold leading-[1.02]">
              Compound capital with a visible network edge.
            </h1>
            <p className="mt-6 max-w-lg text-lg text-white/58">
              Track active plans, daily returns, and three-level referral income from one quiet command center.
            </p>
          </motion.div>
          <div className="grid grid-cols-3 gap-4 text-sm text-white/52">
            <div className="glass rounded-lg p-4"><span className="num text-xl text-white">15m</span><br />Access tokens</div>
            <div className="glass rounded-lg p-4"><span className="num text-xl text-white">3</span><br />Referral levels</div>
            <div className="glass rounded-lg p-4"><span className="num text-xl text-white">UTC</span><br />ROI scheduler</div>
          </div>
        </div>
      </section>

      <section className="flex min-h-screen items-center justify-center px-4 py-10">
        <motion.form
          key={mode}
          onSubmit={submit}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass w-full max-w-md rounded-lg p-6 shadow-indigo"
        >
          <div className="mb-7">
            <h2 className="font-heading text-3xl font-extrabold">{mode === 'login' ? 'Welcome back' : 'Create account'}</h2>
            <p className="mt-2 text-sm text-white/48">Secure access to your investment desk.</p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-lg border border-white/10 bg-white/[0.03] p-1">
            {['login', 'register'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMode(tab)}
                className={`rounded-md py-2 text-sm font-semibold capitalize transition ${
                  mode === tab ? 'bg-indigo text-white' : 'text-white/52 hover:text-white'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {mode === 'register' && (
              <>
                <input className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 outline-none focus:border-indigo" placeholder="Full name" value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} />
                <input className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 outline-none focus:border-indigo" placeholder="Phone" value={form.phone} onChange={(event) => setForm({ ...form, phone: event.target.value })} />
              </>
            )}
            <input className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 outline-none focus:border-indigo" placeholder="Email" type="email" value={form.email} onChange={(event) => setForm({ ...form, email: event.target.value })} />
            <div className="relative">
              <input className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 pr-12 outline-none focus:border-indigo" placeholder="Password" type={showPassword ? 'text' : 'password'} value={form.password} onChange={(event) => setForm({ ...form, password: event.target.value })} />
              <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/45 hover:text-white" aria-label="Toggle password">
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            {mode === 'register' && (
              <input className="w-full rounded-lg border border-white/10 bg-white/[0.04] px-4 py-3 font-mono outline-none focus:border-indigo" placeholder="Referral code" value={form.referralCode} onChange={(event) => setForm({ ...form, referralCode: event.target.value })} />
            )}
          </div>

          <button disabled={submitting} className="mt-6 h-12 w-full rounded-lg bg-indigo font-semibold text-white shadow-indigo transition hover:bg-indigo/90 disabled:opacity-60">
            {submitting ? 'Processing...' : mode === 'login' ? 'Login' : 'Register'}
          </button>
        </motion.form>
      </section>
    </div>
  );
}
