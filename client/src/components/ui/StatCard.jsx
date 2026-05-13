import { motion } from 'framer-motion';
import { staggerItem } from '../../animations/variants';
import { useState, useEffect } from 'react';

function AnimatedCounter({ target, duration = 1500, prefix = '', suffix = '' }) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    let start = 0;
    const increment = target / (duration / 16);
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [target, duration]);

  return <>{prefix}{count.toLocaleString('fr')}{suffix}</>;
}

export default function StatCard({ icon: Icon, label, value, subtext, color = 'blue', trend, prefix = '', suffix = '' }) {
  const colorMap = {
    blue: {
      icon: 'text-primary-400',
      iconBg: 'rgba(14,165,233,0.12)',
      glow: 'rgba(14,165,233,0.3)',
      border: 'rgba(14,165,233,0.15)',
    },
    purple: {
      icon: 'text-accent-400',
      iconBg: 'rgba(139,92,246,0.12)',
      glow: 'rgba(139,92,246,0.3)',
      border: 'rgba(139,92,246,0.15)',
    },
    green: {
      icon: 'text-success-400',
      iconBg: 'rgba(34,197,94,0.12)',
      glow: 'rgba(34,197,94,0.3)',
      border: 'rgba(34,197,94,0.15)',
    },
    red: {
      icon: 'text-danger-400',
      iconBg: 'rgba(239,68,68,0.12)',
      glow: 'rgba(239,68,68,0.3)',
      border: 'rgba(239,68,68,0.15)',
    },
    orange: {
      icon: 'text-warning-400',
      iconBg: 'rgba(249,115,22,0.12)',
      glow: 'rgba(249,115,22,0.3)',
      border: 'rgba(249,115,22,0.15)',
    },
  };

  const c = colorMap[color] || colorMap.blue;

  return (
    <motion.div
      variants={staggerItem}
      whileHover={{ y: -4, scale: 1.01 }}
      transition={{ duration: 0.2 }}
      className="glass-card rounded-2xl p-6 cursor-pointer group"
      style={{ borderColor: c.border }}
    >
      <div className="flex items-start justify-between mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center"
          style={{ background: c.iconBg }}>
          <Icon className={`text-2xl ${c.icon}`} />
        </div>
        {trend !== undefined && (
          <div className={`text-xs font-semibold px-2 py-1 rounded-full ${trend >= 0 ? 'badge-success' : 'badge-danger'}`}>
            {trend >= 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </div>
        )}
      </div>
      <div className="font-display font-bold text-2xl text-white mb-1">
        <AnimatedCounter target={typeof value === 'number' ? value : parseInt(value) || 0} prefix={prefix} suffix={suffix} />
      </div>
      <div className="text-slate-400 text-sm font-medium">{label}</div>
      {subtext && <div className="text-slate-600 text-xs mt-1">{subtext}</div>}
    </motion.div>
  );
}
