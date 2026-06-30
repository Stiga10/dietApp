import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { CalendarDays, ChevronLeft, ChevronRight, RefreshCw } from 'lucide-react';
import { dietService } from '../services/dietService';
import { AppNavbar } from '../components/common/AppNavbar';

interface Meal {
  recipeName: string;
  mealType: string;
  calories: number;
  macros: { protein: number; carbs: number; fat: number };
  ingredients: { name: string; amount: string; calories: number }[];
}

interface DayPlan {
  _id: string;
  date: string;
  dietType: string;
  meals: Meal[];
  totalCalories: number;
  totalMacros: { protein: number; carbs: number; fat: number };
}

const DAY_NAMES_BG = ['Пон', 'Вт', 'Ср', 'Чет', 'Пет', 'Съб', 'Нед'];
const DAY_NAMES_EN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

const MONTH_NAMES_BG = ['Ян', 'Фев', 'Мар', 'Апр', 'Май', 'Юни', 'Юли', 'Авг', 'Сеп', 'Окт', 'Ное', 'Дек'];
const MONTH_NAMES_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

function getMondayOfDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - diff);
  return d.toISOString().split('T')[0];
}

function addDays(dateStr: string, days: number): string {
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

const mealTypeColor: Record<string, string> = {
  breakfast: 'border-l-yellow-400',
  lunch: 'border-l-green-400',
  dinner: 'border-l-blue-400',
  snack: 'border-l-purple-400',
};

export function MealPlanPage() {
  const { t, i18n } = useTranslation();
  const [weekPlans, setWeekPlans] = useState<DayPlan[]>([]);
  const [weekDates, setWeekDates] = useState<string[]>([]);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [maxDailyCalories, setMaxDailyCalories] = useState<string>('');

  const today = new Date().toISOString().split('T')[0];
  const bg = i18n.language === 'bg';
  const dayNames = bg ? DAY_NAMES_BG : DAY_NAMES_EN;
  const monthNames = bg ? MONTH_NAMES_BG : MONTH_NAMES_EN;

  const [weekStart, setWeekStart] = useState<string>(() => getMondayOfDate(today));

  useEffect(() => {
    loadWeek(weekStart);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [weekStart]);

  const loadWeek = async (targetWeekStart: string) => {
    setLoading(true);
    try {
      const res = await dietService.getWeekMealPlans(targetWeekStart);
      setWeekDates(res.data.dates || []);
      setWeekPlans(res.data.plans || []);
      // Select today if current week, else first day of week
      const firstDate = res.data.dates?.[0] || targetWeekStart;
      const isCurrentWeek = res.data.dates?.includes(today);
      if (isCurrentWeek) {
        setSelectedDate(today);
      } else {
        setSelectedDate(firstDate);
      }
    } catch {
      // empty week
    } finally {
      setLoading(false);
    }
  };

  const goToPreviousWeek = () => setWeekStart(addDays(weekStart, -7));
  const goToNextWeek = () => setWeekStart(addDays(weekStart, 7));
  const goToCurrentWeek = () => setWeekStart(getMondayOfDate(today));

  const isCurrentWeek = weekStart === getMondayOfDate(today);

  const formatWeekRange = () => {
    if (weekDates.length === 0) return '';
    const start = new Date(weekDates[0] + 'T00:00:00');
    const end = new Date(weekDates[6] + 'T00:00:00');
    const startStr = `${start.getDate()} ${monthNames[start.getMonth()]}`;
    const endStr = `${end.getDate()} ${monthNames[end.getMonth()]} ${end.getFullYear()}`;
    return `${startStr} – ${endStr}`;
  };

  const handleGenerateWeek = async () => {
    const parsed = parseInt(maxDailyCalories, 10);
    if (maxDailyCalories && (isNaN(parsed) || parsed < 500)) {
      toast.error(bg ? 'Минимум 500 kcal/ден' : 'Minimum 500 kcal/day');
      return;
    }
    setGenerating(true);
    try {
      const res = await dietService.generateWeeklyMealPlan(
        maxDailyCalories ? parsed : undefined,
        weekStart,
      );
      setWeekPlans(res.data.weekPlans || []);
      // Rebuild dates from plans
      const dates = (res.data.weekPlans || []).map((p: DayPlan) => p.date);
      setWeekDates(dates);
      setSelectedDate(isCurrentWeek ? today : dates[0] || weekStart);
      toast.success(t('common.success'));
    } catch {
      toast.error(t('common.error'));
    } finally {
      setGenerating(false);
    }
  };

  const selectedPlan = weekPlans.find((p) => p.date === selectedDate);

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    return `${d.getDate()}.${String(d.getMonth() + 1).padStart(2, '0')}`;
  };

  const getDayIndex = (dateStr: string) => {
    const d = new Date(dateStr + 'T00:00:00');
    const day = d.getDay();
    return day === 0 ? 6 : day - 1; // Mon=0 ... Sun=6
  };

  const mealTypeLabel = (type: string) => t(`diet.${type}`);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-light dark:bg-bg-dark">
        <p className="text-text-light dark:text-text-dark">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <AppNavbar />

      <div className="max-w-2xl mx-auto px-4 pb-12">
        {/* Header + Generate button */}
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-text-light dark:text-text-dark">
            {t('diet.mealPlan')}
          </h1>
          <button
            onClick={handleGenerateWeek}
            disabled={generating}
            className="flex items-center gap-2 px-4 py-2 bg-primary hover:bg-primary-light text-white rounded-lg transition-colors disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${generating ? 'animate-spin' : ''}`} />
            {generating
              ? t('common.loading')
              : bg ? 'Генерирай план за 7 дни' : 'Generate 7-day plan'}
          </button>
        </div>

        {/* Week navigator */}
        <div className="flex items-center justify-between bg-surface-light dark:bg-surface-dark rounded-xl p-3 mb-4">
          <button
            onClick={goToPreviousWeek}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-text-light dark:text-text-dark transition-colors"
            aria-label={bg ? 'Предишна седмица' : 'Previous week'}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex flex-col items-center">
            <span className="text-sm font-semibold text-text-light dark:text-text-dark">
              {formatWeekRange()}
            </span>
            {!isCurrentWeek && (
              <button
                onClick={goToCurrentWeek}
                className="text-xs text-primary hover:underline mt-1"
              >
                {bg ? 'Към текущата седмица' : 'Jump to current week'}
              </button>
            )}
            {isCurrentWeek && (
              <span className="text-xs text-gray-400 mt-1">
                {bg ? 'Текуща седмица' : 'Current week'}
              </span>
            )}
          </div>

          <button
            onClick={goToNextWeek}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 text-text-light dark:text-text-dark transition-colors"
            aria-label={bg ? 'Следваща седмица' : 'Next week'}
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Max daily calories input */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-4 mb-6">
          <label htmlFor="maxCalories" className="block text-sm font-medium text-text-light dark:text-text-dark mb-2">
            {bg ? 'Максимум калории на ден (незадължително)' : 'Max calories per day (optional)'}
          </label>
          <div className="flex items-center gap-2">
            <input
              id="maxCalories"
              type="number"
              min={500}
              step={50}
              placeholder={bg ? 'напр. 1800' : 'e.g. 1800'}
              value={maxDailyCalories}
              onChange={(e) => setMaxDailyCalories(e.target.value)}
              className="flex-1 px-3 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <span className="text-sm text-gray-500">kcal</span>
            {maxDailyCalories && (
              <button
                onClick={() => setMaxDailyCalories('')}
                className="text-xs text-gray-500 hover:text-primary px-2"
              >
                {bg ? 'Изчисти' : 'Clear'}
              </button>
            )}
          </div>
          <p className="mt-2 text-xs text-gray-400">
            {bg
              ? 'Ако е празно, се използва препоръчаната стойност от профила.'
              : 'If empty, the recommended value from your profile is used.'}
          </p>
        </div>

        {/* Week day tabs */}
        {weekDates.length > 0 && (
          <div className="grid grid-cols-7 gap-2 mb-6">
            {weekDates.map((date) => {
              const dayIdx = getDayIndex(date);
              const isToday = date === today;
              const isSelected = date === selectedDate;
              const hasPlan = weekPlans.some((p) => p.date === date);

              return (
                <button
                  key={date}
                  onClick={() => setSelectedDate(date)}
                  className={`flex flex-col items-center py-3 rounded-xl text-sm transition-all ${
                    isSelected
                      ? 'bg-primary text-white shadow-md'
                      : isToday
                        ? 'bg-surface-light dark:bg-surface-dark ring-2 ring-primary text-text-light dark:text-text-dark'
                        : 'bg-surface-light dark:bg-surface-dark text-text-light dark:text-text-dark hover:bg-gray-100 dark:hover:bg-gray-700'
                  } ${!hasPlan && !isSelected ? 'opacity-50' : ''}`}
                >
                  <span className="font-semibold">{dayNames[dayIdx]}</span>
                  <span className={`text-xs mt-1 ${isSelected ? 'text-white/80' : 'text-gray-400'}`}>
                    {formatDate(date)}
                  </span>
                  {hasPlan && !isSelected && (
                    <div className="w-1.5 h-1.5 rounded-full bg-primary mt-1" />
                  )}
                </button>
              );
            })}
          </div>
        )}

        {/* No plan state */}
        {!selectedPlan && weekPlans.length === 0 ? (
          <div className="text-center py-16 bg-surface-light dark:bg-surface-dark rounded-2xl">
            <CalendarDays className="w-12 h-12 mx-auto mb-4 text-gray-300" />
            <p className="text-gray-500 mb-4">
              {bg ? 'Няма генериран план за тази седмица' : 'No meal plan for this week'}
            </p>
            <button
              onClick={handleGenerateWeek}
              disabled={generating}
              className="px-6 py-3 bg-primary hover:bg-primary-light text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              {generating
                ? t('common.loading')
                : bg ? 'Генерирай план за 7 дни' : 'Generate 7-day plan'}
            </button>
          </div>
        ) : !selectedPlan ? (
          <div className="text-center py-12 bg-surface-light dark:bg-surface-dark rounded-2xl">
            <p className="text-gray-500">
              {bg ? 'Няма план за този ден' : 'No plan for this day'}
            </p>
          </div>
        ) : (
          <>
            {/* Day summary */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-4 text-center">
                <p className="text-xs text-gray-500">{t('diet.calories')}</p>
                <p className="text-xl font-bold text-text-light dark:text-text-dark">
                  {selectedPlan.totalCalories}
                </p>
              </div>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-4 text-center">
                <p className="text-xs text-gray-500">{t('diet.protein')}</p>
                <p className="text-xl font-bold text-primary">{selectedPlan.totalMacros?.protein}g</p>
              </div>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-4 text-center">
                <p className="text-xs text-gray-500">{t('diet.carbs')}</p>
                <p className="text-xl font-bold text-secondary">{selectedPlan.totalMacros?.carbs}g</p>
              </div>
              <div className="bg-surface-light dark:bg-surface-dark rounded-xl p-4 text-center">
                <p className="text-xs text-gray-500">{t('diet.fat')}</p>
                <p className="text-xl font-bold text-accent">{selectedPlan.totalMacros?.fat}g</p>
              </div>
            </div>

            {/* Meals */}
            <div className="space-y-4">
              {selectedPlan.meals.map((meal, index) => (
                <div
                  key={index}
                  className={`bg-surface-light dark:bg-surface-dark rounded-xl p-5 border-l-4 ${mealTypeColor[meal.mealType] || 'border-l-gray-300'}`}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium uppercase tracking-wider text-gray-500">
                      {mealTypeLabel(meal.mealType)}
                    </span>
                    <span className="text-sm font-semibold text-text-light dark:text-text-dark">
                      {meal.calories} kcal
                    </span>
                  </div>
                  <h3 className="text-lg font-semibold mb-3 text-text-light dark:text-text-dark">
                    {meal.recipeName}
                  </h3>

                  <div className="flex gap-4 text-xs text-gray-500 mb-3">
                    <span>P: {meal.macros.protein}g</span>
                    <span>C: {meal.macros.carbs}g</span>
                    <span>F: {meal.macros.fat}g</span>
                  </div>

                  <div className="space-y-1">
                    {meal.ingredients.map((ing, i) => (
                      <div key={i} className="flex justify-between text-sm text-gray-600 dark:text-gray-400">
                        <span>{ing.name} ({ing.amount})</span>
                        <span>{ing.calories} kcal</span>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <p className="text-center text-xs text-gray-400 mt-6">
              {bg ? 'Тип диета' : 'Diet type'}: {selectedPlan.dietType}
            </p>
          </>
        )}
      </div>
    </div>
  );
}
