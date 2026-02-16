
import React, { useMemo, useState } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';
import { GlassCard } from './GlassCard';
import { 
  Beef, 
  Wheat, 
  CircleDashed,
  Activity,
  Droplets,
  Plus,
  X,
  Settings2,
  RotateCcw,
  CheckCircle2,
  Edit3,
  CalendarCheck2
} from 'lucide-react';
import { Meal } from '../types';

interface DashboardProps {
  user: any;
  onUpdateUser?: (newData: any) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, onUpdateUser }) => {
  const [showWaterModal, setShowWaterModal] = useState(false);
  const [tempGoal, setTempGoal] = useState(user.waterGoal || 2500);
  const [manualAmount, setManualAmount] = useState<string>('');

  const meals = user?.mealHistory || [];
  
  const consumedMacros = useMemo(() => {
    return meals.reduce((acc: any, meal: Meal) => {
      if (meal.status !== 'completed') return acc;
      return {
        calories: acc.calories + (meal.calories || 0),
        protein: acc.protein + (meal.protein || 0),
        carbs: acc.carbs + (meal.carbs || 0),
        fat: acc.fat + (meal.fat || 0),
      };
    }, { calories: 0, protein: 0, carbs: 0, fat: 0 });
  }, [meals]);

  const mealSummary = useMemo(() => {
    const total = meals.length;
    const done = meals.filter((m: Meal) => m.status === 'completed').length;
    return { total, done, percent: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [meals]);

  const calorieGoal = 2400;
  const caloriePercentage = Math.min(100, Math.round((consumedMacros.calories / calorieGoal) * 100));

  const macroStats = [
    { label: 'Proteínas', consumed: consumedMacros.protein, goal: 180, icon: <Beef size={18} />, color: '#A855F7', glow: 'shadow-purple-500/20' },
    { label: 'Carbos', consumed: consumedMacros.carbs, goal: 250, icon: <Wheat size={18} />, color: '#22C55E', glow: 'shadow-green-500/20' },
    { label: 'Gorduras', consumed: consumedMacros.fat, goal: 70, icon: <CircleDashed size={18} />, color: '#EAB308', glow: 'shadow-yellow-500/20' },
  ];

  const chartData = [
    { value: caloriePercentage, color: '#3B82F6' },
    { value: 100 - caloriePercentage, color: 'rgba(255,255,255,0.05)' },
  ];

  const waterIntake = user.waterIntake || 0;
  const waterGoal = user.waterGoal || 2500;
  const waterProgress = Math.min(100, Math.round((waterIntake / waterGoal) * 100));
  const isGoalReached = waterIntake >= waterGoal;

  const handleAddWater = (amount: number) => {
    onUpdateUser?.({
      ...user,
      waterIntake: waterIntake + amount
    });
  };

  const handleManualAdd = () => {
    const amount = parseInt(manualAmount);
    if (!isNaN(amount) && amount > 0) {
      handleAddWater(amount);
      setManualAmount('');
    }
  };

  const handleResetWater = () => {
    onUpdateUser?.({
      ...user,
      waterIntake: 0
    });
    setManualAmount('');
  };

  const handleUpdateGoal = () => {
    onUpdateUser?.({
      ...user,
      waterGoal: tempGoal
    });
    setShowWaterModal(false);
  };

  return (
    <div className="flex flex-col gap-6 animate-in fade-in duration-500 pb-24">
      <div className="grid grid-cols-2 gap-4">
        <GlassCard className="border-l-4 border-blue-500 bg-blue-500/5 py-4 px-4">
          <div className="flex items-center gap-2 mb-2">
            <Activity size={14} className="text-blue-400" />
            <h4 className="text-[9px] font-bold uppercase tracking-widest text-blue-400">Dica do Dia</h4>
          </div>
          <p className="text-[10px] text-gray-400 leading-tight">Mantenha a constância. Concluir as refeições no horário otimiza seu metabolismo.</p>
        </GlassCard>

        <GlassCard className="border-l-4 border-purple-500 bg-purple-500/5 py-4 px-4">
          <div className="flex items-center gap-2 mb-2">
            <CalendarCheck2 size={14} className="text-purple-400" />
            <h4 className="text-[9px] font-bold uppercase tracking-widest text-purple-400">Consistência</h4>
          </div>
          <div className="flex items-baseline gap-1">
            <span className="text-lg font-black">{mealSummary.done}/{mealSummary.total}</span>
            <span className="text-[8px] text-gray-500 font-bold uppercase">Refeições</span>
          </div>
        </GlassCard>
      </div>

      <GlassCard className="relative overflow-hidden pt-8 pb-6">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full -mr-16 -mt-16"></div>
        <div className="flex flex-col items-center justify-center">
          <h3 className="text-gray-500 text-[10px] uppercase font-bold tracking-[0.2em] mb-2">Energia Consumida (Check-in)</h3>
          <div className="w-full h-40 relative flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="80%"
                  startAngle={180}
                  endAngle={0}
                  innerRadius={70}
                  outerRadius={90}
                  paddingAngle={0}
                  dataKey="value"
                  stroke="none"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pt-10">
              <span className="text-4xl font-black tracking-tighter bg-gradient-to-r from-blue-400 via-white to-purple-400 bg-clip-text text-transparent">{caloriePercentage}%</span>
              <span className="text-gray-600 text-[8px] uppercase tracking-widest mt-1">Concluído hoje</span>
            </div>
          </div>
          <div className="flex flex-col items-center mt-[-10px]">
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black">{consumedMacros.calories}</span>
              <span className="text-xs font-medium text-gray-500">/ {calorieGoal} kcal</span>
            </div>
          </div>
        </div>
      </GlassCard>

      <div className="grid grid-cols-2 gap-4">
        {macroStats.map((macro) => (
          <GlassCard key={macro.label} className="p-4 flex flex-col gap-4">
            <div className="flex justify-between items-start">
              <div 
                className={`p-2 rounded-xl shadow-lg ${macro.glow}`}
                style={{ color: macro.color, backgroundColor: `${macro.color}15` }}
              >
                {macro.icon}
              </div>
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-tight">{macro.label}</span>
            </div>
            <div>
              <div className="flex justify-between items-end mb-1.5">
                <span className="text-sm font-black">{macro.consumed.toFixed(0)}g</span>
                <span className="text-[9px] text-gray-600 font-bold uppercase tracking-tighter">Meta: {macro.goal}g</span>
              </div>
              <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                <div 
                  className="h-full rounded-full transition-all duration-1000 ease-out"
                  style={{ 
                    width: `${Math.min(100, (macro.consumed / macro.goal) * 100)}%`, 
                    backgroundColor: macro.color 
                  }}
                />
              </div>
            </div>
          </GlassCard>
        ))}

        <button 
          onClick={() => { setTempGoal(waterGoal); setShowWaterModal(true); }}
          className={`text-left p-4 glass rounded-[24px] flex flex-col gap-4 border-2 transition-all duration-500 active:scale-95 ${
            isGoalReached 
              ? 'border-green-500/40 bg-green-500/5 shadow-[0_0_20px_rgba(34,197,94,0.1)]' 
              : 'border-red-500/30 bg-red-500/5'
          }`}
        >
          <div className="flex justify-between items-start">
            <div className={`p-2 rounded-xl shadow-lg transition-colors ${isGoalReached ? 'bg-green-500/20 text-green-400' : 'bg-blue-500/20 text-blue-400'}`}>
              <Droplets size={18} />
            </div>
            <div className="flex flex-col items-end">
              <span className="text-[9px] text-gray-500 uppercase font-bold tracking-tight">Hidratação</span>
              {isGoalReached && <CheckCircle2 size={12} className="text-green-400 mt-1" />}
            </div>
          </div>
          
          <div>
            <div className="flex justify-between items-end mb-1.5">
              <span className={`text-sm font-black transition-colors ${isGoalReached ? 'text-green-400' : 'text-white'}`}>{waterIntake}ml</span>
              <span className="text-[8px] text-gray-600 font-bold uppercase tracking-tighter">Meta: {waterGoal}ml</span>
            </div>
            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
              <div 
                className={`h-full rounded-full transition-all duration-700 ease-out ${isGoalReached ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.6)]' : 'bg-blue-500 shadow-[0_0_8px_rgba(59,130,246,0.5)]'}`}
                style={{ width: `${waterProgress}%` }}
              />
            </div>
            <p className="text-[7px] text-gray-500 uppercase font-black mt-2 text-center tracking-widest">Clique para gerenciar</p>
          </div>
        </button>
      </div>

      {showWaterModal && (
        <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-6 animate-in fade-in duration-300">
          <GlassCard className="w-full max-w-[340px] p-6 border-white/10 shadow-2xl overflow-hidden relative">
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 blur-3xl rounded-full -mr-16 -mt-16 pointer-events-none"></div>
            <div className="flex justify-between items-center mb-6 relative z-10">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl bg-blue-500/10 text-blue-400`}>
                  <Droplets size={20} />
                </div>
                <div>
                  <h3 className="text-sm font-black uppercase tracking-widest">Controle de Água</h3>
                  <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest">Meta Diária</p>
                </div>
              </div>
              <button onClick={() => setShowWaterModal(false)} className="p-2 text-gray-500 hover:text-white transition-colors"><X size={24} /></button>
            </div>
            <div className="flex flex-col gap-5 relative z-10">
              <div className="flex flex-col items-center justify-center py-2">
                <div className="relative w-32 h-32 flex items-center justify-center">
                  <svg className="w-full h-full transform -rotate-90">
                    <circle cx="64" cy="64" r="56" stroke="currentColor" strokeWidth="6" fill="transparent" className="text-white/5" />
                    <circle 
                      cx="64" 
                      cy="64" 
                      r="56" 
                      stroke="currentColor" 
                      strokeWidth="6" 
                      fill="transparent" 
                      strokeDasharray={351.8} 
                      strokeDashoffset={351.8 - (351.8 * waterProgress) / 100} 
                      className={`transition-all duration-1000 ${isGoalReached ? 'text-green-500' : 'text-blue-500'}`}
                      strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black">{waterProgress}%</span>
                  </div>
                </div>
                <div className="mt-3 text-center">
                  <p className="text-2xl font-black tracking-tighter">{waterIntake} <span className="text-xs text-gray-500">ml</span></p>
                  <p className="text-[8px] text-gray-500 uppercase font-bold tracking-widest">de {waterGoal}ml objetivo</p>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[8px] text-gray-500 uppercase font-black tracking-widest ml-1">Ações Rápidas</label>
                <div className="grid grid-cols-2 gap-3">
                  <button onClick={() => handleAddWater(250)} className="flex flex-col items-center gap-1 p-3 glass rounded-[20px] border-white/5 hover:bg-blue-500/10 transition-all active:scale-95">
                    <Plus size={16} className="text-blue-400" />
                    <span className="text-[10px] font-black uppercase">+250ml</span>
                  </button>
                  <button onClick={() => handleAddWater(500)} className="flex flex-col items-center gap-1 p-3 glass rounded-[20px] border-white/5 hover:bg-blue-500/10 transition-all active:scale-95">
                    <Plus size={16} className="text-blue-600" />
                    <span className="text-[10px] font-black uppercase">+500ml</span>
                  </button>
                </div>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-[8px] text-gray-500 uppercase font-black tracking-widest ml-1">Adicionar Valor</label>
                <div className="glass rounded-2xl flex items-center p-1 border-white/10 bg-white/5 focus-within:border-blue-500/40 transition-all overflow-hidden h-12">
                  <Edit3 size={14} className="text-blue-400/50 mx-3 shrink-0" />
                  <input 
                    type="number" 
                    placeholder="ml..." 
                    className="bg-transparent flex-1 py-2 text-[13px] font-bold focus:outline-none placeholder:text-gray-600 min-w-0"
                    value={manualAmount}
                    onChange={(e) => setManualAmount(e.target.value)}
                  />
                  <button 
                    onClick={handleManualAdd}
                    disabled={!manualAmount}
                    className="px-4 h-full bg-blue-600 hover:bg-blue-500 disabled:opacity-30 rounded-xl text-[9px] font-black uppercase tracking-widest text-white shadow-lg active:scale-95 transition-all whitespace-nowrap shrink-0"
                  >
                    Registrar
                  </button>
                </div>
              </div>
              <button onClick={handleResetWater} className="flex items-center justify-center gap-2 py-4 text-red-400/80 hover:text-red-400 transition-colors text-[9px] font-black uppercase tracking-[0.2em] border-t border-white/5 mt-2 active:scale-95">
                <RotateCcw size={14} />
                Reiniciar Registro
              </button>
            </div>
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
