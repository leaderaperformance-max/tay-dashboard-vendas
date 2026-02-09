import React, { useState, useMemo } from 'react';
import { 
  LayoutDashboard, 
  Users, 
  TrendingUp, 
  DollarSign, 
  Megaphone,
  Menu,
  X,
  Upload,
  PieChart
} from 'lucide-react';
import StatCard from './components/StatCard';
import SalesChart from './components/SalesChart';
import UtmCharts from './components/UtmCharts';
import CustomerList from './components/CustomerList';
import FileUploader from './components/FileUploader';
import AdvancedAnalytics from './components/AdvancedAnalytics';
import { MOCK_SALES_DATA, parseDateString } from './constants';
import { ChartDataPoint, TimeSeriesDataPoint, Sale } from './types';

function App() {
  const [activeTab, setActiveTab] = useState<'dashboard' | 'analytics' | 'customers' | 'import'>('dashboard');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [salesData, setSalesData] = useState<Sale[]>(MOCK_SALES_DATA);
  const [isUsingRealData, setIsUsingRealData] = useState(false);

  // Helper to group data
  const groupSmallValues = (data: ChartDataPoint[], topN: number = 50): ChartDataPoint[] => {
    if (data.length <= topN) return data;
    
    const sorted = [...data].sort((a, b) => b.value - a.value);
    const top = sorted.slice(0, topN);
    const others = sorted.slice(topN);
    
    const othersValue = others.reduce((acc, curr) => acc + curr.value, 0);
    
    if (othersValue > 0) {
      return [...top, { name: 'Outros', value: othersValue }];
    }
    return top;
  };

  // Process data for General Dashboard
  const { totalSales, topSource, topCampaign, salesByDate, sourceData, campaignData } = useMemo(() => {
    const sMap = new Map<string, number>();
    const cMap = new Map<string, number>();
    const dMap = new Map<string, number>();

    salesData.forEach(sale => {
      // Source
      const source = sale.Utm_source ? sale.Utm_source.trim() : 'Indefinido';
      if (source) sMap.set(source, (sMap.get(source) || 0) + 1);

      // Campaign
      const camp = sale.Utm_campaign ? sale.Utm_campaign.trim() : 'N/A';
      if (camp) cMap.set(camp, (cMap.get(camp) || 0) + 1);

      // Dates
      try {
        if (!sale["Data Compra"]) return;
        let dateObj;
        if (sale["Data Compra"].includes('/')) {
             dateObj = parseDateString(sale["Data Compra"]);
        } else {
             dateObj = new Date(sale["Data Compra"]);
        }

        if (!isNaN(dateObj.getTime())) {
            const year = dateObj.getFullYear();
            const month = (dateObj.getMonth() + 1).toString().padStart(2, '0');
            const day = dateObj.getDate().toString().padStart(2, '0');
            const isoDate = `${year}-${month}-${day}`;
            dMap.set(isoDate, (dMap.get(isoDate) || 0) + 1);
        }
      } catch (e) {
        console.warn("Erro ao processar data:", sale["Data Compra"]);
      }
    });

    const rawSData: ChartDataPoint[] = Array.from(sMap.entries()).map(([name, value]) => ({ name, value }));
    const rawCData: ChartDataPoint[] = Array.from(cMap.entries()).map(([name, value]) => ({ name, value }));

    const sData = groupSmallValues(rawSData, 20);
    const cData = groupSmallValues(rawCData, 20);
    
    const dData: TimeSeriesDataPoint[] = Array.from(dMap.entries())
      .map(([isoDate, sales]) => {
        const [y, m, d] = isoDate.split('-').map(Number);
        const dateObj = new Date(y, m - 1, d);
        return {
          date: `${d.toString().padStart(2, '0')}/${m.toString().padStart(2, '0')}`,
          sales,
          originalDateObj: dateObj
        };
      })
      .sort((a, b) => a.originalDateObj.getTime() - b.originalDateObj.getTime());

    // Calculate Tops
    const sortedRawS = [...rawSData].sort((a,b) => b.value - a.value);
    const sortedRawC = [...rawCData].sort((a,b) => b.value - a.value);

    return {
      totalSales: salesData.length,
      topSource: sortedRawS.length > 0 ? sortedRawS[0].name : '-',
      topCampaign: sortedRawC.length > 0 ? sortedRawC[0].name : '-',
      salesByDate: dData,
      sourceData: sData,
      campaignData: cData
    };
  }, [salesData]);

  const handleDataLoaded = (newData: Sale[]) => {
    setSalesData(newData);
    setIsUsingRealData(true);
    setActiveTab('dashboard');
  };

  const TabButton = ({ id, label, icon: Icon }: { id: 'dashboard' | 'analytics' | 'customers' | 'import', label: string, icon: React.ElementType }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        setMobileMenuOpen(false);
      }}
      className={`w-full flex items-center space-x-3 px-4 py-2.5 rounded-md transition-all duration-200 ${
        activeTab === id 
          ? 'bg-indigo-50 text-indigo-700 font-semibold' 
          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
      }`}
    >
      <Icon size={18} />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50 text-slate-900 font-sans">
      
      {/* Mobile Header */}
      <div className="md:hidden bg-white border-b border-slate-200 p-4 flex justify-between items-center sticky top-0 z-20 shadow-sm">
        <h1 className="text-lg font-bold text-slate-800">Tay Analytics</h1>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-slate-600 hover:bg-slate-100 rounded-md">
          {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside className={`
        fixed inset-y-0 left-0 z-30 w-72 bg-white border-r border-slate-200 transform transition-transform duration-300 ease-in-out shadow-lg md:shadow-none
        md:relative md:translate-x-0
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        <div className="p-6 h-full flex flex-col">
          <div className="flex items-center space-x-3 mb-10 px-2">
            <div className="w-9 h-9 bg-gradient-to-tr from-indigo-600 to-violet-600 rounded-lg shadow-md flex items-center justify-center">
              <TrendingUp className="text-white" size={20} />
            </div>
            <span className="text-lg font-bold text-slate-900 tracking-tight">Tay Analytics</span>
          </div>

          <nav className="space-y-1 flex-1">
            <TabButton id="dashboard" label="Visão Geral" icon={LayoutDashboard} />
            <TabButton id="analytics" label="Análise Avançada" icon={PieChart} />
            <TabButton id="customers" label="Base de Clientes" icon={Users} />
            <div className="pt-4 mt-2">
              <p className="px-4 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Dados</p>
              <TabButton id="import" label="Importar CSV" icon={Upload} />
            </div>
          </nav>

          <div className="mt-auto pt-6 border-t border-slate-100">
             <div className="bg-slate-50 rounded-lg p-4 border border-slate-100">
                <div className="flex items-center justify-between mb-2">
                   <span className="text-xs font-semibold text-slate-500 uppercase">Status</span>
                   <span className={`h-2 w-2 rounded-full ${isUsingRealData ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
                </div>
                <p className="text-sm font-medium text-slate-700">
                  {isUsingRealData ? 'Dados Reais' : 'Modo Demonstração'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {salesData.length} registros carregados
                </p>
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-10 overflow-y-auto h-screen scroll-smooth">
        <header className="mb-8 max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-slate-900 tracking-tight">
                {activeTab === 'dashboard' && 'Dashboard'}
                {activeTab === 'analytics' && 'Análise Avançada'}
                {activeTab === 'customers' && 'Clientes'}
                {activeTab === 'import' && 'Upload de Dados'}
              </h1>
              <p className="text-slate-500 mt-2 text-lg">
                {activeTab === 'dashboard' && 'Visão geral de performance de vendas e campanhas.'}
                {activeTab === 'analytics' && 'Métricas profundas de geografia, horários e criativos.'}
                {activeTab === 'customers' && 'Gerencie e busque seus compradores.'}
                {activeTab === 'import' && 'Carregue sua planilha para visualizar seus dados.'}
              </p>
            </div>
            
            {(activeTab === 'dashboard' || activeTab === 'analytics') && !isUsingRealData && (
               <button 
                 onClick={() => setActiveTab('import')}
                 className="flex items-center justify-center space-x-2 bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors shadow-sm"
               >
                 <Upload size={18} />
                 <span>Importar Planilha</span>
               </button>
            )}
          </div>
        </header>

        <div className="max-w-7xl mx-auto space-y-8 pb-10">
          {activeTab === 'dashboard' && (
            <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Top Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                  title="Vendas Totais" 
                  value={totalSales} 
                  icon={DollarSign} 
                  trend={!isUsingRealData ? "+12.5%" : undefined} 
                  trendUp={true}
                  color="emerald"
                />
                <StatCard 
                  title="Melhor Canal" 
                  value={topSource} 
                  icon={Megaphone} 
                  color="blue"
                />
                <StatCard 
                  title="Top Campanha" 
                  value={topCampaign} 
                  icon={TrendingUp} 
                  trend={!isUsingRealData ? "+5.2%" : undefined} 
                  trendUp={true} 
                  color="purple"
                />
                <StatCard 
                  title="Base de Clientes" 
                  value={totalSales} 
                  icon={Users} 
                  color="fuchsia"
                />
              </div>

              {/* Timeline Chart */}
              <SalesChart data={salesByDate} />

              {/* Breakdown Charts */}
              <UtmCharts sourceData={sourceData} campaignData={campaignData} />
            </div>
          )}

          {activeTab === 'analytics' && (
            <AdvancedAnalytics data={salesData} />
          )}

          {activeTab === 'customers' && (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <CustomerList data={salesData} />
            </div>
          )}

          {activeTab === 'import' && (
             <div className="max-w-2xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-500 pt-8">
                <FileUploader onDataLoaded={handleDataLoaded} />
                
                <div className="mt-8 bg-slate-50 rounded-xl p-6 border border-slate-200">
                  <h4 className="font-semibold text-slate-900 mb-3 flex items-center">
                    <span className="w-6 h-6 rounded-full bg-slate-200 text-slate-600 flex items-center justify-center text-xs mr-2">?</span>
                    Ajuda com a planilha
                  </h4>
                  <p className="text-sm text-slate-600 mb-4">
                    Para que o dashboard funcione corretamente, sua planilha precisa ter as seguintes colunas (o sistema tenta identificar automaticamente variações):
                  </p>
                  <ul className="grid grid-cols-2 gap-2 text-sm text-slate-700 font-mono bg-white p-4 rounded-lg border border-slate-200">
                     <li>Nome</li>
                     <li>Email</li>
                     <li>Data Compra</li>
                     <li>Utm_source</li>
                     <li>Utm_campaign</li>
                     <li>Telefone</li>
                  </ul>
                </div>
             </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default App;