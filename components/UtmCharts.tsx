import React from 'react';
import { ChartDataPoint } from '../types';
import BarList from './BarList';

interface UtmChartsProps {
  sourceData: ChartDataPoint[];
  campaignData: ChartDataPoint[];
}

const UtmCharts: React.FC<UtmChartsProps> = ({ sourceData, campaignData }) => {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Source List */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">Vendas por Origem (UTM Source)</h3>
        <p className="text-sm text-slate-500 mb-2">De onde estão vindo seus compradores?</p>
        
        <div className="mt-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
           <BarList data={sourceData} color="blue" />
        </div>
      </div>

      {/* Campaign List */}
      <div className="bg-white p-6 rounded-lg shadow-sm border border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">Performance de Campanha</h3>
        <p className="text-sm text-slate-500 mb-2">Quais campanhas geram mais resultado?</p>
        
        <div className="mt-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
           <BarList data={campaignData} color="purple" />
        </div>
      </div>
    </div>
  );
};

export default UtmCharts;