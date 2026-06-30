import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend,
} from 'recharts';
import { Utensils, Activity, Scale, Droplets, User, ChefHat } from 'lucide-react';
import { fitnessService } from '../services/fitnessService';
import { dietService } from '../services/dietService';
import { AppNavbar } from '../components/common/AppNavbar';

interface DashboardMeal {
  recipeName: string;
  mealType: string;
  calories: number;
  macros: { protein: number; carbs: number; fat: number };
  consumed?: boolean;
}

interface TodayPlan {
  _id: string;
  meals: DashboardMeal[];
  totalCalories: number;
}

const mealTypeBorder: Record<string, string> = {
  breakfast: 'border-l-yellow-400',
  lunch: 'border-l-green-400',
  dinner: 'border-l-blue-400',
  snack: 'border-l-purple-400',
};

interface Summary {
  totalIntake: number;
  totalBurned: number;
  netCalories: number;
  score: number;
}

export function DashboardPage() {
  const { t, i18n } = useTranslation();
  const bg = i18n.language === 'bg';
  const [summary, setSummary] = useState<Summary | null>(null);
  const [weightHistory, setWeightHistory] = useState<any[]>([]);
  const [summaryHistory, setSummaryHistory] = useState<any[]>([]);
  const [weight, setWeight] = useState<number | ''>('');
  const [loggingWeight, setLoggingWeight] = useState(false);
  const [todayPlan, setTodayPlan] = useState<TodayPlan | null>(null);

  useEffect(() => {
    fitnessService.getTodaySummary()
      .then((res) => setSummary(res.data))
      .catch(() => {});

    fitnessService.getWeightHistory()
      .then((res) => setWeightHistory(
        (res.data || []).reverse().map((w: any) => ({ date: w.date, weight: w.weight })),
      ))
      .catch(() => {});

    fitnessService.getSummaryHistory()
      .then((res) => setSummaryHistory(
        (res.data || []).reverse().map((s: any) => ({
          date: s.date,
          intake: s.totalIntake,
          burned: s.totalBurned,
        })),
      ))
      .catch(() => {});

    dietService.getTodayMealPlan()
      .then((res) => setTodayPlan(res.data || null))
      .catch(() => {});
  }, []);

  const refreshSummary = async () => {
    try {
      const res = await fitnessService.getTodaySummary();
      setSummary(res.data);
    } catch {
      // ignore
    }
  };

  const handleToggleMeal = async (mealIndex: number) => {
    if (!todayPlan) return;
    // Optimistic UI update
    const updatedMeals = todayPlan.meals.map((m, i) =>
      i === mealIndex ? { ...m, consumed: !m.consumed } : m,
    );
    setTodayPlan({ ...todayPlan, meals: updatedMeals });
    try {
      await dietService.toggleMealConsumed(todayPlan._id, mealIndex);
      await refreshSummary();
    } catch {
      // Revert on error
      setTodayPlan(todayPlan);
      toast.error(t('common.error'));
    }
  };

  const consumedCalories = (todayPlan?.meals || [])
    .filter((m) => m.consumed)
    .reduce((sum, m) => sum + (m.calories || 0), 0);

  const handleLogWeight = async () => {
    if (!weight) return;
    setLoggingWeight(true);
    try {
      await fitnessService.logWeight(Number(weight));
      toast.success(t('common.success'));
      const res = await fitnessService.getWeightHistory();
      setWeightHistory(
        (res.data || []).reverse().map((w: any) => ({ date: w.date, weight: w.weight })),
      );
      setWeight('');
    } catch (err: any) {
      const msg = err.response?.data?.message || t('common.error');
      toast.error(msg);
    } finally {
      setLoggingWeight(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <AppNavbar />

      <div className="max-w-6xl mx-auto px-4 pb-12">
        {/* Water reminder */}
        <div className="bg-accent/10 dark:bg-accent/20 rounded-xl p-4 mb-6 flex items-center gap-3">
          <Droplets className="w-6 h-6 text-accent" />
          <p className="text-sm text-text-light dark:text-text-dark">
            {t('dashboard.waterReminder')}
          </p>
        </div>

        {/* Daily summary cards */}
        <h2 className="text-xl font-bold mb-4 text-text-light dark:text-text-dark">
          {t('dashboard.dailySummary')}
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-5 text-center">
            <p className="text-xs text-gray-500 mb-1">{t('dashboard.totalIntake')}</p>
            <p className="text-2xl font-bold text-primary">{summary?.totalIntake || 0}</p>
            <p className="text-xs text-gray-400">kcal</p>
          </div>
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-5 text-center">
            <p className="text-xs text-gray-500 mb-1">{t('dashboard.totalBurned')}</p>
            <p className="text-2xl font-bold text-secondary">{summary?.totalBurned || 0}</p>
            <p className="text-xs text-gray-400">kcal</p>
          </div>
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-5 text-center">
            <p className="text-xs text-gray-500 mb-1">{t('dashboard.netCalories')}</p>
            <p className="text-2xl font-bold text-accent">{summary?.netCalories || 0}</p>
            <p className="text-xs text-gray-400">kcal</p>
          </div>
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-5 text-center">
            <p className="text-xs text-gray-500 mb-1">{t('dashboard.score')}</p>
            <p className="text-2xl font-bold text-success">{summary?.score || 0}</p>
            <p className="text-xs text-gray-400">/100</p>
          </div>
        </div>

        {/* 3-column row: menu / calorie history / weight progress */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* 1. Today's meal plan */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <ChefHat className="w-5 h-5 text-primary" />
                <h3 className="text-lg font-semibold text-text-light dark:text-text-dark">
                  {bg ? 'Меню за деня' : "Today's menu"}
                </h3>
              </div>
              <Link to="/meal-plan" className="text-sm text-primary hover:underline">
                {bg ? 'Виж цялото' : 'View all'}
              </Link>
            </div>

            {todayPlan && todayPlan.meals?.length > 0 ? (
              <>
                <div className="space-y-3">
                  {todayPlan.meals.map((meal, index) => (
                    <label
                      key={index}
                      className={`flex items-center gap-3 p-3 rounded-lg bg-bg-light dark:bg-bg-dark border-l-4 cursor-pointer transition-opacity ${mealTypeBorder[meal.mealType] || 'border-l-gray-300'} ${meal.consumed ? 'opacity-60' : ''}`}
                    >
                      <input
                        type="checkbox"
                        checked={!!meal.consumed}
                        onChange={() => handleToggleMeal(index)}
                        className="w-5 h-5 accent-primary shrink-0 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs uppercase tracking-wider text-gray-500">
                          {t(`diet.${meal.mealType}`)}
                        </p>
                        <p className={`text-sm font-medium text-text-light dark:text-text-dark truncate ${meal.consumed ? 'line-through' : ''}`}>
                          {meal.recipeName}
                        </p>
                        <p className="text-xs text-gray-400 mt-0.5">
                          P: {meal.macros.protein}g · C: {meal.macros.carbs}g · F: {meal.macros.fat}g
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-primary shrink-0">
                        {meal.calories} kcal
                      </span>
                    </label>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-gray-200 dark:border-gray-700 space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">{bg ? 'Консумирано' : 'Consumed'}</span>
                    <span className="font-semibold text-primary">
                      {consumedCalories} / {todayPlan.totalCalories} kcal
                    </span>
                  </div>
                  <p className="text-xs text-gray-400">
                    {bg
                      ? 'Отметни ястията, които си консумирал.'
                      : 'Check off the meals you ate.'}
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-400 text-sm mb-3">
                  {bg ? 'Няма генерирано меню за днес' : 'No meal plan for today'}
                </p>
                <Link
                  to="/meal-plan"
                  className="inline-block px-4 py-2 bg-primary hover:bg-primary-light text-white text-sm rounded-lg transition-colors"
                >
                  {bg ? 'Генерирай меню' : 'Generate menu'}
                </Link>
              </div>
            )}
          </div>

          {/* 2. Calorie history chart */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6">
            <h3 className="text-lg font-semibold mb-4 text-text-light dark:text-text-dark">
              {bg ? 'История на калориите' : 'Calorie history'}
            </h3>
            {summaryHistory.length > 0 ? (
              <ResponsiveContainer width="100%" height={250}>
                <BarChart data={summaryHistory}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip />
                  <Legend />
                  <Bar dataKey="intake" fill="#22C55E" name={t('dashboard.totalIntake')} />
                  <Bar dataKey="burned" fill="#F97316" name={t('dashboard.totalBurned')} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-gray-400 text-sm py-8">
                {bg ? 'Няма история все още' : 'No history yet'}
              </p>
            )}
          </div>

          {/* 3. Weight progress */}
          <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-6">
            <div className="flex items-center gap-2 mb-4">
              <Scale className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold text-text-light dark:text-text-dark">
                {t('dashboard.weightProgress')}
              </h3>
            </div>
          <div className="flex gap-2 mb-4">
            <input
              type="number"
              value={weight}
              onChange={(e) => setWeight(e.target.value ? Number(e.target.value) : '')}
              placeholder="kg"
              step={0.1}
              className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm"
            />
            <button
              onClick={handleLogWeight}
              disabled={loggingWeight || !weight}
              className="px-4 py-2 bg-primary text-white rounded-lg text-sm hover:bg-primary-light disabled:opacity-50"
            >
              {t('common.save')}
            </button>
          </div>
          {weightHistory.length > 0 ? (
            <>
              {weightHistory.length === 1 ? (
                <div className="text-center py-8">
                  <p className="text-2xl font-bold text-primary">{weightHistory[0].weight} kg</p>
                  <p className="text-xs text-gray-400 mt-1">{weightHistory[0].date}</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={weightHistory}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis domain={['auto', 'auto']} tick={{ fontSize: 10 }} />
                    <Tooltip />
                    <Line type="monotone" dataKey="weight" stroke="#22C55E" strokeWidth={2} dot />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </>
          ) : (
            <p className="text-center text-gray-400 text-sm py-8">
              {bg ? 'Запиши тегло, за да видиш прогрес' : 'Log weight to see progress'}
            </p>
          )}
          </div>
        </div>

        {/* Quick actions */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <Link
            to="/meal-plan"
            className="flex flex-col items-center gap-2 p-4 bg-surface-light dark:bg-surface-dark rounded-xl hover:shadow-md transition-shadow"
          >
            <Utensils className="w-6 h-6 text-primary" />
            <span className="text-sm text-text-light dark:text-text-dark">{t('diet.mealPlan')}</span>
          </Link>
          <Link
            to="/fitness"
            className="flex flex-col items-center gap-2 p-4 bg-surface-light dark:bg-surface-dark rounded-xl hover:shadow-md transition-shadow"
          >
            <Activity className="w-6 h-6 text-secondary" />
            <span className="text-sm text-text-light dark:text-text-dark">{t('fitness.title')}</span>
          </Link>
          <Link
            to="/preferences"
            className="flex flex-col items-center gap-2 p-4 bg-surface-light dark:bg-surface-dark rounded-xl hover:shadow-md transition-shadow"
          >
            <Utensils className="w-6 h-6 text-accent" />
            <span className="text-sm text-text-light dark:text-text-dark">{t('diet.allergies')}</span>
          </Link>
          <Link
            to="/profile"
            className="flex flex-col items-center gap-2 p-4 bg-surface-light dark:bg-surface-dark rounded-xl hover:shadow-md transition-shadow"
          >
            <User className="w-6 h-6 text-success" />
            <span className="text-sm text-text-light dark:text-text-dark">{t('common.profile')}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
