import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';
import { cn, formatCurrency } from '../lib/utils';

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  className?: string;
  titleClassName?: string;
  valueClassName?: string;
  descriptionClassName?: string;
  iconClassName?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  icon: Icon,
  description,
  trend,
  className,
  titleClassName,
  valueClassName,
  descriptionClassName,
  iconClassName,
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "p-6 bg-bento-card border border-slate-800 rounded-[32px] flex flex-col justify-between hover:border-slate-700 transition-colors",
        className
      )}
    >
      <div className="flex items-center justify-between mb-4">
        <div className="p-2.5 bg-indigo-500/10 rounded-2xl border border-indigo-500/20 shadow-[0_0_15px_rgba(99,102,241,0.15)] group-hover:shadow-[0_0_20px_rgba(99,102,241,0.3)] transition-all">
          <Icon className={cn("w-5 h-5 text-indigo-400 drop-shadow-[0_0_8px_rgba(129,140,248,0.5)]", iconClassName)} />
        </div>
        {trend && (
          <span className={cn(
            "text-[10px] font-bold px-2 py-1 rounded-full uppercase tracking-wider",
            trend.isPositive ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-rose-500/10 text-rose-400 border border-rose-500/20"
          )}>
            {trend.isPositive ? '↑' : '↓'} {trend.value}%
          </span>
        )}
      </div>
      <div>
        <h3 className={cn("text-slate-400 text-xs font-semibold uppercase tracking-widest", titleClassName)}>{title}</h3>
        <p className={cn("text-3xl font-bold text-white mt-1", valueClassName)}>{value}</p>
        {description && (
          <p className={cn("text-[10px] text-slate-500 mt-2 font-medium", descriptionClassName)}>{description}</p>
        )}
      </div>
    </motion.div>
  );
};

export const SectionHeader: React.FC<{ title: string; subtitle?: string }> = ({ title, subtitle }) => (
  <div className="mb-6">
    <h2 className="text-xs font-bold text-slate-400 uppercase tracking-[0.2em]">{title}</h2>
    {subtitle && <p className="text-sm text-slate-500 mt-1 font-medium">{subtitle}</p>}
  </div>
);

export const CardContainer: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.98 }}
    animate={{ opacity: 1, scale: 1 }}
    className={cn("bg-bento-card border border-slate-800 rounded-[32px] p-8 relative overflow-hidden", className)}
  >
    {children}
  </motion.div>
);
