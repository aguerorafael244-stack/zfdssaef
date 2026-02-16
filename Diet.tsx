
import React, { useState, useEffect, useMemo } from 'react';
import { Plus, Trash2, Clock, Utensils, X, Search, Apple, ChevronRight, Check, AlertCircle, Scale, Box, Droplet } from 'lucide-react';
import { GlassCard } from './GlassCard';
import { FoodItem, Meal } from '../types';
import { SYSTEM_FOODS } from '../foodData';

interface DietProps {
  user: any;
  onUpdateUser?: (newData: any) => void;
}

const Diet: React.FC<DietProps> = ({ user, onUpdateUser }) => {
  const [showMealModal, setShowMealModal] = useState(false);
  const [showFoodModal, setShowFoodModal] = useState<string | null>(null);
  const [newMeal, setNewMeal] = useState({ name: '', time: '08:00' });
  const [foodSearch, setFoodSearch] = useState('');
  const [quantity, setQuantity] = useState<number>(100);
  const [selectedUnit, setSelectedUnit] = useState<'g' | 'un' | 'ml'>('g');
  const [baseFood, setBaseFood] = useState<FoodItem | null>(null);
  const [newFood, setNewFood] = useState({ name: '', calories: 0, protein: 0, carbs: 0, fat: 0 });

  const meals = user?.mealHistory || [];
  const userLibrary = user?.foodDatabase || [];

  const allAvailableFoods = useMemo(() => [...SYSTEM_FOODS, ...userLibrary], [userLibrary]);

  const totals = useMemo(() => {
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

  const isMealTime = (mealTime: string) => {
    const now = new Date();
    const [hours, minutes] = mealTime.split(':').map(Number);
    const mealDate = new Date();
    mealDate.setHours(hours, minutes, 0, 0);
    return now >= mealDate;
  };

  const updateMealStatus = (mealId: string, status: 'completed' | 'failed' | 'pending') => {
    const updatedMeals = meals.map((m: Meal) => {
      if (m.id === mealId) {
        return { ...m, status, lastStatusDate: new Date().toISOString() };
      }
      return m;
    });
    onUpdateUser?.({ ...user, mealHistory: updatedMeals });
  };

  const addMeal = () => {
    if (!newMeal.name) return;
    const meal: Meal = {
      id: Math.random().toString(36).substr(2, 9),
      name: newMeal.name,
      time: newMeal.time,
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0,
      status: 'pending',
      items: []
    };
    onUpdateUser?.({ ...user, mealHistory: [...meals, meal] });
    setShowMealModal(false);
  };

  const removeMeal = (id: string) => {
    onUpdateUser?.({ ...user, mealHistory: meals.filter((m: Meal) => m.id !== id) });
  };

  const addFood = (mealId: string) => {
    if (!newFood.name) return;
    const updatedMeals = meals.map((m: Meal) => {
      if (m.id === mealId) {
        const foodWithQty = { ...newFood, name: `${newFood.name} (${quantity}${selectedUnit})` };
        const items = [...(m.items || []), { ...foodWithQty, id: Math.random().toString() }];
        return {
          ...m,
          items,
          calories: items.reduce((sum, i) => sum + i.calories, 0),
          protein: items.reduce((sum, i) => sum + i.protein, 0),
          carbs: items.reduce((sum, i) => sum + i.carbs, 0),
          fat: items.reduce((sum, i) => sum + i.fat, 0),
        };
      }
      return m;
    });
    onUpdateUser?.({ ...user, mealHistory: updatedMeals });
    setFoodSearch('');
    setBaseFood(null);
    setShowFoodModal(null);
  };

  const removeFood = (mealId: string, foodId: string) => {
    const updatedMeals = meals.map((m: Meal) => {
      if (m.id === mealId) {
        const items = (m.items || []).filter(i => i.id !== foodId);
        return {
          ...m,
          items,
          calories: items.reduce((sum, i) => sum + i.calories, 0),
          protein: items.reduce((sum, i) => sum + i.protein, 0),
          carbs: items.reduce((sum, i) => sum + i.carbs, 0),
          fat: items.reduce((sum, i) => sum + i.fat, 0),
        };
      }
      return m;
    });
    onUpdateUser?.({ ...user, mealHistory: updatedMeals });
  };

  useEffect(() => {
    if (baseFood) {
      let multiplier = (selectedUnit === 'g' || selectedUnit === 'ml') 
        ? quantity / 100 
        : (quantity * (baseFood.gramsPerUnit || 100)) / 100;
        
      setNewFood({
        name: baseFood.name,
        calories: Math.round(baseFood.calories * multiplier),
        protein: parseFloat((baseFood.protein * multiplier).toFixed(1)),
        carbs: parseFloat((baseFood.carbs * multiplier).toFixed(1)),
        fat: parseFloat((baseFood.fat * multiplier).toFixed(1))
      });
    }
  }, [quantity, selectedUnit, baseFood]);

  const filteredFoods = useMemo(() => {
    if (!foodSearch || baseFood) return [];
    return allAvailableFoods.filter(f => f.name.toLowerCase().includes(foodSearch.toLowerCase())).slice(0, 10);
  }, [foodSearch, baseFood, allAvailableFoods]);

  return (
    <div className="flex flex-col gap-6 animate-in slide-in-from-bottom duration-500 pb-28">
      <GlassCard className="p-5 bg-gradient-to-br from-blue-900/10 to-transparent border-blue-500/10">
        <h4 className="text-[10px] text-gray-500 uppercase font-bold tracking-widest mb-4">Consumo Concluído (Check-in)</h4>
        <div className="grid grid-cols-4 gap-2 text-center">
          <div><p className="text-lg font-black">{totals.calories}</p><p className="text-[8px] text-gray-500 uppercase font-bold">Kcal</p></div>
          <div><p className="text-lg font-black text-purple-400">{totals.protein.toFixed(0)}g</p><p className="text-[8px] text-gray-500 uppercase font-bold">Prot</p></div>
          <div><p className="text-lg font-black text-green-400">{totals.carbs.toFixed(0)}g</p><p className="text-[8px] text-gray-500 uppercase font-bold">Carb</p></div>
          <div><p className="text-lg font-black text-yellow-500">{totals.fat.toFixed(1)}g</p><p className="text-[8px] text-gray-500 uppercase font-bold">Gord</p></div>
        </div>
      </GlassCard>

      <div className="flex flex-col gap-4">
        {meals.map((m: Meal) => {
          const ready = isMealTime(m.time);
          const isCompleted = m.status === 'completed';
          const isFailed = m.status === 'failed';

          return (
            <GlassCard key={m.id} className={`p-0 overflow-hidden border-2 transition-all duration-500 ${isCompleted ? 'border-green-500/40 bg-green-500/5' : isFailed ? 'border-red-500/40 bg-red-500/5' : 'border-white/5'}`}>
              <div className="p-4 flex items-center justify-between bg-white/[0.02]">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${isCompleted ? 'bg-green-500/20 text-green-400' : isFailed ? 'bg-red-500/20 text-red-400' : 'bg-blue-500/10 text-blue-400'}`}>
                    {isCompleted ? <Check size={18} /> : isFailed ? <AlertCircle size={18} /> : <Utensils size={18} />}
                  </div>
                  <div>
                    <h5 className="font-bold text-sm text-white">{m.name}</h5>
                    <div className="flex items-center gap-1 text-[10px] text-gray-500">
                      <Clock size={10} /> {m.time}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="block text-xs font-black text-blue-400">{m.calories.toFixed(0)} kcal</span>
                  </div>
                  <button onClick={() => removeMeal(m.id)} className="p-2 text-gray-700 hover:text-red-400 transition-colors"><Trash2 size={16} /></button>
                </div>
              </div>
              <div className="p-4 flex flex-col gap-2">
                {m.items?.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between py-2 border-b border-white/[0.03] last:border-0 group">
                    <div className="flex flex-col">
                      <span className="text-xs font-medium text-gray-300">{item.name}</span>
                      <span className="text-[9px] text-gray-600 uppercase font-bold">{item.calories.toFixed(0)} kcal</span>
                    </div>
                    <button onClick={() => removeFood(m.id, item.id)} className="opacity-0 group-hover:opacity-100 p-1 text-gray-700 hover:text-red-400 transition-all"><X size={12} /></button>
                  </div>
                ))}
                {!isCompleted && !isFailed && (
                  <button onClick={() => { setShowFoodModal(m.id); setFoodSearch(''); setBaseFood(null); }} className="mt-2 w-full py-2 border border-dashed border-white/10 rounded-xl text-[9px] font-bold uppercase text-gray-500 hover:text-blue-400 transition-all flex items-center justify-center gap-2">
                    <Plus size={12} /> Adicionar Item
                  </button>
                )}
              </div>
            </GlassCard>
          );
        })}
      </div>

      {showFoodModal && (
        <div className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-xl flex items-center justify-center p-6 animate-in fade-in duration-300">
          <GlassCard className="w-full max-w-[340px] p-6 border-white/10 shadow-2xl flex flex-col gap-5 overflow-visible">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black uppercase tracking-widest">Adicionar Item</h3>
              <button onClick={() => setShowFoodModal(null)} className="p-1 text-gray-500 hover:text-white transition-colors"><X size={20} /></button>
            </div>
            {!baseFood ? (
              <div className="flex flex-col gap-2 relative">
                <input autoFocus className="glass rounded-xl px-4 py-3 text-sm focus:outline-none" placeholder="Buscar..." value={foodSearch} onChange={e => setFoodSearch(e.target.value)} />
                {filteredFoods.length > 0 && (
                  <div className="absolute top-[calc(100%+4px)] left-0 right-0 z-[110] glass rounded-xl overflow-hidden shadow-2xl">
                    {filteredFoods.map(food => (
                      <button key={food.id} onClick={() => { setBaseFood(food); setSelectedUnit(food.unit || 'g'); }} className="w-full p-4 text-left border-b border-white/5 hover:bg-white/10 text-xs font-bold uppercase">{food.name}</button>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="glass p-4 rounded-2xl flex items-center justify-between">
                  <span className="text-sm font-black">{baseFood.name}</span>
                  <div className="flex bg-white/5 p-1 rounded-xl gap-0.5">
                    {['g', 'ml', 'un'].map((u: any) => (
                      <button key={u} onClick={() => setSelectedUnit(u)} className={`px-2 py-1 rounded-lg text-[7px] font-black uppercase ${selectedUnit === u ? 'bg-blue-600 text-white' : 'text-gray-500'}`}>{u}</button>
                    ))}
                  </div>
                </div>
                <input type="number" className="glass rounded-2xl p-4 text-xl font-black focus:outline-none" value={quantity} onChange={e => setQuantity(parseFloat(e.target.value) || 0)} />
                <button onClick={() => addFood(showFoodModal)} className="w-full py-4 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl text-[11px] font-black uppercase text-white shadow-xl active:scale-95 transition-all">Salvar Item</button>
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
};

export default Diet;
