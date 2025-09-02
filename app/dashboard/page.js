"use client";
import { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Calendar as CalendarIcon, ArrowRightLeft, Target, LogOut } from 'lucide-react';
import { addDays, format, startOfMonth, endOfMonth, startOfWeek, endOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { Button } from '@/components/ui/button';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { cn } from '@/lib/utils';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function useMediaQuery(query) {
  const [matches, setMatches] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const media = window.matchMedia(query);
    if (media.matches !== matches) setMatches(media.matches);
    const listener = () => setMatches(media.matches);
    window.addEventListener("resize", listener);
    return () => window.removeEventListener("resize", listener);
  }, [matches, query]);
  return matches;
}

function KpiCard({ title, value, icon: Icon }) {
  return (
    <div className="bg-gray-800 p-6 rounded-lg shadow-lg flex items-center space-x-4 transition-transform transform hover:scale-105">
      <div className="bg-gray-700 p-3 rounded-lg"><Icon className="h-6 w-6 text-indigo-400" /></div>
      <div>
        <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
        <p className="text-3xl font-bold">{value}</p>
      </div>
    </div>
  );
}

function DatePickerWithRange({ className, date, setDate }) {
  const isMobile = useMediaQuery("(max-width: 768px)");
  return (
    <div className={cn("grid gap-2", className)}>
      <Popover>
        <PopoverTrigger asChild>
          <Button id="date" variant={"outline"} className={cn("w-full sm:w-[300px] justify-start text-left font-normal bg-gray-800 text-white border-gray-700 hover:bg-gray-700 hover:text-white", !date && "text-muted-foreground")}>
            <CalendarIcon className="mr-2 h-4 w-4" />
            {date?.from ? (date.to ? (<>{format(date.from, "dd 'de' LLL, y", { locale: ptBR })} - {format(date.to, "dd 'de' LLL, y", { locale: ptBR })}</>) : (format(date.from, "dd 'de' LLL, y", { locale: ptBR }))) : (<span>Selecione um período</span>)}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-0 bg-gray-900 border-gray-700 text-white" align="end">
          <Calendar initialFocus mode="range" defaultMonth={date?.from} selected={date} onSelect={setDate} locale={ptBR} numberOfMonths={isMobile ? 1 : 2} />
        </PopoverContent>
      </Popover>
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8"><div className="bg-gray-800 p-6 rounded-lg h-[108px]"></div><div className="bg-gray-800 p-6 rounded-lg h-[108px]"></div></div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6"><div className="bg-gray-800 p-6 rounded-lg h-[300px]"></div><div className="bg-gray-800 p-6 rounded-lg h-[300px]"></div></div>
    </div>
  );
}

export default function DashboardPage() {
  const [metrics, setMetrics] = useState(null);
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState({ from: addDays(new Date(), -29), to: new Date() });
  const router = useRouter();

  useEffect(() => {
    const runSetup = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { router.push('/login'); return; }
      setUser(session.user);
      if (!date?.from || !date?.to) { setLoading(false); return; }
      setLoading(true);
      const { data, error } = await supabase.rpc('get_dashboard_metrics', { start_date: date.from.toISOString(), end_date: date.to.toISOString() });
      if (error) { console.error('Erro ao buscar métricas:', error); } else { setMetrics(data); }
      setLoading(false);
    };
    runSetup();
  }, [date, router]);

  if (!user) { return <div className="min-h-screen bg-gray-900"></div>; }

  const chartOptions = {
    responsive: true,
    plugins: { legend: { display: false } },
    scales: {
      x: { 
        ticks: { color: '#9CA3AF' }, 
        grid: { color: '#374151' } 
      },
      y: { 
        ticks: { 
          color: '#9CA3AF',
          // <<< MUDANÇA AQUI: Forçando a escala a usar apenas números inteiros >>>
          stepSize: 1,
        }, 
        grid: { color: '#374151' } 
      }
    }
  };
  
  const horizontalChartOptions = {
    ...chartOptions,
    indexAxis: 'y',
    scales: {
      x: { // No gráfico horizontal, o eixo X é o de valores
        ticks: { 
          color: '#9CA3AF',
          // <<< MUDANÇA AQUI: Forçando a escala a usar apenas números inteiros >>>
          stepSize: 1,
        }, 
        grid: { color: '#374151' } 
      },
      y: { // O eixo Y é o de categorias
        ticks: { color: '#9CA3AF' }, 
        grid: { color: '#374151' } 
      }
    }
  };

  const marcasData = {
    // Usamos (metrics?.marcas_buscadas || []) para garantir que sempre seja um array
    labels: (metrics?.marcas_buscadas || []).map(item => item.marca_carro),
    datasets: [{
      label: 'Buscas por Marca',
      data: (metrics?.marcas_buscadas || []).map(item => item.total),
      backgroundColor: 'rgba(59, 130, 246, 0.7)',
      borderRadius: 4,
    }],
  };
  
  const interessesData = {
    // Fazemos a mesma coisa para os interesses
    labels: (metrics?.interesses_comuns || []).map(item => item.interesse_lead),
    datasets: [{
      label: 'Interesses Principais',
      data: (metrics?.interesses_comuns || []).map(item => item.total),
      backgroundColor: 'rgba(16, 185, 129, 0.7)',
      borderRadius: 4,
    }],
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white p-4 sm:p-8">
      <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div className="flex items-center gap-4">
          <Image src="/logo.png" alt="Logo" width={40} height={40} className="rounded-md" />
          <div><h1 className="text-2xl font-bold">Dashboard de Performance</h1><p className="text-sm text-gray-400">Bem-vindo, {user.email}</p></div>
        </div>
        <div className="flex items-center gap-2">
          <DatePickerWithRange date={date} setDate={setDate} />
          <Button variant="destructive" size="icon" onClick={() => supabase.auth.signOut().then(() => router.push('/login'))}><LogOut className="h-4 w-4" /></Button>
        </div>
      </header>
      {loading ? <DashboardSkeleton /> : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <KpiCard title="Leads Qualificados" value={metrics.leads_qualificados} icon={Target} />
            <KpiCard title="Taxa de Conversão da IA" value={`${metrics.taxa_de_conversao.toFixed(2)}%`} icon={ArrowRightLeft} />
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
              <h3 className="font-semibold mb-4 text-lg">Top 3 Marcas Buscadas</h3>
              {metrics.marcas_buscadas.length > 0 ? <Bar options={horizontalChartOptions} data={marcasData} /> : <p className="text-gray-400 text-center py-10">Nenhum dado de marcas encontrado.</p>}
            </div>
            <div className="bg-gray-800 p-6 rounded-lg shadow-lg">
              <h3 className="font-semibold mb-4 text-lg">Top 3 Interesses</h3>
              {metrics.interesses_comuns.length > 0 ? <Bar options={chartOptions} data={interessesData} /> : <p className="text-gray-400 text-center py-10">Nenhum dado de interesses encontrado.</p>}
            </div>
          </div>
        </>
      )}
    </div>
  );
}