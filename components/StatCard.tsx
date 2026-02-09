import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: string | number;
  icon?: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color?: "blue" | "green" | "purple" | "orange" | "cyan" | "fuchsia";
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon: Icon, trend, trendUp, color = "blue" }) => {
  const colorClasses = {
    blue: "border-blue-500 text-blue-600",
    green: "border-green-500 text-green-600",
    purple: "border-purple-500 text-purple-600",
    orange: "border-orange-500 text-orange-600",
    cyan: "border-cyan-500 text-cyan-600",
    fuchsia: "border-fuchsia-500 text-fuchsia-600",
  };

  const selectedColorClass = colorClasses[color] || colorClasses.blue;

  return (
    <div className={`bg-white rounded-lg shadow-sm border border-slate-200 p-6 relative overflow-hidden`}>
      {/* Tremor-like top decoration */}
      <div className={`absolute top-0 left-0 right-0 h-1 ${selectedColorClass.split(' ')[0].replace('text', 'bg').replace('border', 'bg')}`} />
      
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-500 text-sm font-medium">{title}</p>
          <h3 className="text-3xl font-semibold text-slate-900 mt-2">{value}</h3>
        </div>
        {Icon && (
          <div className={`p-2 rounded-md bg-opacity-10 ${selectedColorClass.replace('border-', 'bg-').replace('text-', 'text-')}`}>
            <Icon size={20} className={selectedColorClass.split(' ')[1]} />
          </div>
        )}
      </div>
      
      {trend && (
        <div className="mt-4 flex items-center">
          <span
            className={`text-sm font-medium px-2 py-0.5 rounded ${
              trendUp 
                ? 'bg-emerald-100 text-emerald-700' 
                : 'bg-red-100 text-red-700'
            }`}
          >
            {trend}
          </span>
          <span className="text-slate-400 text-xs ml-2">vs. período anterior</span>
        </div>
      )}
    </div>
  );
};

export default StatCard;