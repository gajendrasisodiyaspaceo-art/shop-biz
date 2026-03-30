import { TrendingUp, TrendingDown } from 'lucide-react';

export default function StatCard({ label, value, trend, trendLabel, icon: Icon }) {
  const isPositive = trend > 0;

  return (
    <div className="bg-white rounded-[20px] p-5 flex flex-col gap-2">
      <p className="text-sm text-gray-500 font-medium">{label}</p>
      <p className="text-2xl font-bold font-heading">{value}</p>
      {trend !== undefined && (
        <div className="flex items-center gap-1">
          <span
            className={`inline-flex items-center gap-0.5 text-xs font-semibold px-2 py-0.5 rounded-full ${
              isPositive ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
            }`}
          >
            {isPositive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
            {isPositive ? '+' : ''}{trend}%
          </span>
          {trendLabel && <span className="text-xs text-gray-400">{trendLabel}</span>}
        </div>
      )}
    </div>
  );
}
