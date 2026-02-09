import React, { useMemo } from 'react';
import { Sale, ChartDataPoint } from '../types';
import { parseDateString } from '../constants';
import BarList from './BarList';
import { MapPin, Clock, Image, Zap, AlertCircle } from 'lucide-react';

interface AdvancedAnalyticsProps {
  data: Sale[];
}

// Helper to map DDD to State
const getRegionFromDDD = (phone: string): string => {
  if (!phone) return 'N/A';
  // Remove non-numeric characters
  const cleanPhone = phone.replace(/\D/g, '');
  // Assuming format 5541999999999 or 41999999999
  // If starts with 55, skip 2 chars. If not, take first 2.
  let ddd = '';
  
  if (cleanPhone.startsWith('55') && cleanPhone.length > 10) {
    ddd = cleanPhone.substring(2, 4);
  } else if (cleanPhone.length >= 10) {
    ddd = cleanPhone.substring(0, 2);
  } else {
    return 'Desconhecido';
  }

  const dddNum = parseInt(ddd);
  
  if (dddNum >= 11 && dddNum <= 19) return 'SP';
  if (dddNum >= 21 && dddNum <= 24) return 'RJ';
  if (dddNum >= 27 && dddNum <= 28) return 'ES';
  if (dddNum >= 31 && dddNum <= 38) return 'MG';
  if (dddNum >= 41 && dddNum <= 46) return 'PR';
  if (dddNum >= 47 && dddNum <= 49) return 'SC';
  if (dddNum >= 51 && dddNum <= 55) return 'RS';
  if (dddNum === 61) return 'DF';
  if (dddNum >= 62 && dddNum <= 64) return 'GO';
  if (dddNum >= 65 && dddNum <= 66) return 'MT';
  if (dddNum === 67) return 'MS';
  if (dddNum === 68) return 'AC';
  if (dddNum === 69) return 'RO';
  if (dddNum === 71 || dddNum === 73 || dddNum === 74 || dddNum === 75 || dddNum === 77) return 'BA';
  if (dddNum === 79) return 'SE';
  if (dddNum === 81 || dddNum === 87) return 'PE';
  if (dddNum === 82) return 'AL';
  if (dddNum === 83) return 'PB';
  if (dddNum === 84) return 'RN';
  if (dddNum === 85 || dddNum === 88) return 'CE';
  if (dddNum === 86 || dddNum === 89) return 'PI';
  if (dddNum === 91 || dddNum === 93 || dddNum === 94) return 'PA';
  if (dddNum === 92 || dddNum === 97) return 'AM';
  if (dddNum === 95) return 'RR';
  if (dddNum === 96) return 'AP';
  if (dddNum === 98 || dddNum === 99) return 'MA';
  
  return 'Outros';
};

const EmptyState = ({ message }: { message: string }) => (
    <div className="flex flex-col items-center justify-center h-32 text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
        <AlertCircle size={24} className="mb-2 opacity-50" />
        <span className="text-sm font-medium">{message}</span>
    </div>
);

const AdvancedAnalytics: React.FC<AdvancedAnalyticsProps> = ({ data }) => {
  
  // 1. Geography Data
  const geoData = useMemo(() => {
    const map = new Map<string, number>();
    data.forEach(sale => {
      if (!sale.Telefone) return;
      const state = getRegionFromDDD(sale.Telefone);
      if (state !== 'N/A' && state !== 'Desconhecido') {
          map.set(state, (map.get(state) || 0) + 1);
      }
    });
    return Array.from(map.entries())
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [data]);

  // 2. Heatmap Data (Day of Week x Hour)
  const heatmapData = useMemo(() => {
    // 7 days, 24 hours. Matrix initialized to 0
    const matrix = Array(7).fill(0).map(() => Array(24).fill(0));
    let maxVal = 0;
    let validDates = 0;

    data.forEach(sale => {
      try {
        if (!sale["Data Compra"]) return;
        
        // Use the robust parser
        const dateObj = parseDateString(sale["Data Compra"]);
        
        if (!isNaN(dateObj.getTime())) {
          const day = dateObj.getDay(); // 0 (Sun) - 6 (Sat)
          const hour = dateObj.getHours(); // 0 - 23
          matrix[day][hour]++;
          if (matrix[day][hour] > maxVal) maxVal = matrix[day][hour];
          validDates++;
        }
      } catch (e) {
        // ignore
      }
    });

    return { matrix, maxVal, validDates };
  }, [data]);

  // 3. Creative Performance
  const { contentData, mediumData } = useMemo(() => {
    const cMap = new Map<string, number>();
    const mMap = new Map<string, number>();

    data.forEach(sale => {
      const content = sale.Utm_content && sale.Utm_content.trim() !== "" ? sale.Utm_content.trim() : 'Não informado';
      const medium = sale.Utm_medium && sale.Utm_medium.trim() !== "" ? sale.Utm_medium.trim() : 'Não informado';
      
      // Only add "Não informado" if we really want to track missing data, 
      // or filter it out if you only want explicitly tagged sales.
      // Let's keep it to show volume of untracked sales too.
      cMap.set(content, (cMap.get(content) || 0) + 1);
      mMap.set(medium, (mMap.get(medium) || 0) + 1);
    });

    const cData = Array.from(cMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value); // Sort ensuring top values are first
        
    const mData = Array.from(mMap.entries())
        .map(([name, value]) => ({ name, value }))
        .sort((a, b) => b.value - a.value);
    
    return { contentData: cData, mediumData: mData };
  }, [data]);

  const days = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  
  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      
      {/* Row 1: Heatmap */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <div className="flex items-center space-x-2 mb-6">
            <div className="p-2 bg-indigo-50 rounded-md">
                <Clock className="text-indigo-600" size={20} />
            </div>
            <div>
                <h3 className="text-lg font-semibold text-slate-900">Mapa de Calor de Vendas</h3>
                <p className="text-sm text-slate-500">
                    {heatmapData.validDates > 0 
                        ? "Descubra os melhores dias e horários para vender." 
                        : "Não foi possível ler as datas da planilha. Verifique o formato."}
                </p>
            </div>
        </div>

        <div className="overflow-x-auto pb-2">
            <div className="min-w-[600px]">
                <div className="flex">
                    {/* Y Axis Labels (Days) */}
                    <div className="flex flex-col justify-around pr-4 pt-6">
                        {days.map(d => <span key={d} className="text-xs font-medium text-slate-400 h-8 flex items-center">{d}</span>)}
                    </div>
                    
                    {/* Grid */}
                    <div className="flex-1">
                        {/* X Axis Labels (Hours) */}
                        <div className="flex justify-between pl-1 mb-2 text-xs text-slate-400 font-medium">
                            {Array.from({length: 24}).map((_, i) => (
                                <span key={i} className="w-full text-center">{i % 3 === 0 ? `${i}h` : ''}</span>
                            ))}
                        </div>

                        <div className="grid grid-rows-7 gap-1">
                            {heatmapData.matrix.map((row, dayIdx) => (
                                <div key={dayIdx} className="grid grid-cols-24 gap-1 h-8">
                                    {row.map((val, hourIdx) => {
                                        // Calculate opacity based on max value
                                        const opacity = heatmapData.maxVal > 0 ? (val / heatmapData.maxVal) : 0;
                                        // Ensure minimal visibility if there is at least 1 sale
                                        const bgClass = val === 0 ? 'bg-slate-100' : 'bg-indigo-600';
                                        
                                        return (
                                            <div 
                                                key={`${dayIdx}-${hourIdx}`}
                                                className={`rounded-sm transition-all duration-200 hover:ring-2 hover:ring-indigo-300 relative group cursor-pointer ${bgClass}`}
                                                style={{ opacity: val === 0 ? 1 : Math.max(0.2, opacity) }}
                                            >
                                                {val > 0 && (
                                                    <div className="opacity-0 group-hover:opacity-100 absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-2 py-1 bg-slate-800 text-white text-xs rounded pointer-events-none whitespace-nowrap z-10 transition-opacity">
                                                        {days[dayIdx]} às {hourIdx}h: <strong>{val} vendas</strong>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Geography */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex flex-col">
            <div className="flex items-center space-x-2 mb-4">
                <MapPin className="text-emerald-500" size={20} />
                <h3 className="font-semibold text-slate-900">Geografia (Top Estados)</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">Baseado no DDD do telefone dos compradores.</p>
            <div className="flex-1 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                {geoData.length > 0 ? (
                    <BarList data={geoData} color="emerald" />
                ) : (
                    <EmptyState message="Sem telefones válidos" />
                )}
            </div>
          </div>

          {/* Medium */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex flex-col">
            <div className="flex items-center space-x-2 mb-4">
                <Zap className="text-amber-500" size={20} />
                <h3 className="font-semibold text-slate-900">Mídia (UTM Medium)</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">Qual posicionamento converte mais?</p>
            <div className="flex-1 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                {mediumData.length > 0 ? (
                    <BarList data={mediumData} color="amber" />
                ) : (
                    <EmptyState message="Sem dados de UTM Medium" />
                )}
            </div>
          </div>

          {/* Content */}
          <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200 flex flex-col">
            <div className="flex items-center space-x-2 mb-4">
                <Image className="text-pink-500" size={20} />
                <h3 className="font-semibold text-slate-900">Criativo (UTM Content)</h3>
            </div>
            <p className="text-xs text-slate-500 mb-4">Qual anúncio específico está vendendo?</p>
            <div className="flex-1 overflow-y-auto max-h-[300px] pr-2 custom-scrollbar">
                {contentData.length > 0 ? (
                     <BarList data={contentData} color="purple" />
                ) : (
                     <EmptyState message="Sem dados de UTM Content" />
                )}
            </div>
          </div>
      </div>
    </div>
  );
};

export default AdvancedAnalytics;