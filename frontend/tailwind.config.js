export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      fontFamily: {
        heading: ['Syne', 'sans-serif'],
        body: ['DM Sans', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace']
      },
      colors: {
        ink: '#0a0a0f',
        surface: '#111118',
        indigo: '#6366f1',
        gold: '#f59e0b'
      },
      boxShadow: {
        indigo: '0 0 34px rgba(99,102,241,0.28)',
        gold: '0 0 30px rgba(245,158,11,0.20)'
      }
    }
  },
  plugins: []
};
