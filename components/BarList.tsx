import React from 'react';

interface BarListProps {
  data: { name: string; value: number }[];
  color?: string;
  valueFormatter?: (value: number) => string;
}

const BarList: React.FC<BarListProps> = ({ data, color = "bg-indigo-500", valueFormatter = (val) => val.toString() }) => {
  if (!data || data.length === 0) return null;

  // Sort descending
  const sortedData = [...data].sort((a, b) => b.value - a.value);
  const maxValue = sortedData[0].value;

  const getWidth = (value: number) => {
    if (maxValue === 0) return '0%';
    return `${(value / maxValue) * 100}%`;
  };

  // Map prop colors to Tailwind bg classes (simplified for this context)
  const getColorClass = (c: string) => {
    if (c === 'purple') return 'bg-purple-500';
    if (c === 'emerald') return 'bg-emerald-500';
    if (c === 'amber') return 'bg-amber-500';
    if (c === 'blue') return 'bg-blue-500';
    return c;
  }

  const barColor = getColorClass(color);
  const bgBarColor = barColor.replace('500', '100'); // Simple heuristic for lighter shade

  return (
    <div className="w-full space-y-2 mt-4">
      <div className="flex justify-between text-xs text-slate-500 font-medium uppercase tracking-wide mb-2">
        <span>Nome</span>
        <span>Quantidade</span>
      </div>
      {sortedData.map((item, idx) => (
        <div key={idx} className="relative w-full group">
          {/* Label and Value Row */}
          <div className="flex items-center justify-between text-sm py-2 relative z-10 px-2">
            <span className="truncate font-medium text-slate-700 max-w-[70%] group-hover:text-slate-900 transition-colors">
              {item.name || 'Sem nome'}
            </span>
            <span className="font-semibold text-slate-900">
              {valueFormatter(item.value)}
            </span>
          </div>
          
          {/* Background Bar */}
          <div 
            className={`absolute top-0 left-0 h-full rounded-md transition-all duration-500 ease-out opacity-20 group-hover:opacity-30 ${barColor}`}
            style={{ width: getWidth(item.value) }}
          />
        </div>
      ))}
    </div>
  );
};

export default BarList;