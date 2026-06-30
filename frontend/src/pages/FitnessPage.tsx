import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { Trash2, Plus, Flame } from 'lucide-react';
import { fitnessService } from '../services/fitnessService';
import { AppNavbar } from '../components/common/AppNavbar';

interface Activity {
  sportType: string;
  duration: number;
  caloriesBurned: number;
}

export function FitnessPage() {
  const { t } = useTranslation();
  const [activities, setActivities] = useState<Activity[]>([]);
  const [totalBurned, setTotalBurned] = useState(0);
  const [sports, setSports] = useState<string[]>([]);
  const [sportType, setSportType] = useState('');
  const [duration, setDuration] = useState<number | ''>('');
  const [adding, setAdding] = useState(false);

  useEffect(() => {
    fitnessService.getSupportedSports().then((sportsRes) => {
      setSports(sportsRes.data || []);
      if (sportsRes.data?.length) setSportType(sportsRes.data[0]);
    }).catch(() => {});

    fitnessService.getTodayWorkout().then((workoutRes) => {
      if (workoutRes.data) {
        setActivities(workoutRes.data.activities || []);
        setTotalBurned(workoutRes.data.totalCaloriesBurned || 0);
      }
    }).catch(() => {});
  }, []);

  const handleAdd = async () => {
    if (!sportType || !duration) return;
    setAdding(true);
    try {
      const res = await fitnessService.addWorkout({ sportType, duration: Number(duration) });
      setActivities(res.data.activities);
      setTotalBurned(res.data.totalCaloriesBurned);
      setDuration('');
      toast.success(t('common.success'));
    } catch (err: any) {
      const msg = err.response?.data?.message || t('common.error');
      toast.error(msg);
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (index: number) => {
    try {
      const res = await fitnessService.removeActivity(index);
      setActivities(res.data.activities);
      setTotalBurned(res.data.totalCaloriesBurned);
    } catch (err: any) {
      const msg = err.response?.data?.message || t('common.error');
      toast.error(msg);
    }
  };

  const inputClass =
    'px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary';

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <AppNavbar />

      <div className="max-w-lg mx-auto px-4 pb-12">
        <h1 className="text-2xl font-bold mb-6 text-text-light dark:text-text-dark">
          {t('fitness.title')}
        </h1>

        {/* Total burned */}
        <div className="bg-secondary/10 dark:bg-secondary/20 rounded-2xl p-6 mb-6 text-center">
          <Flame className="w-8 h-8 mx-auto mb-2 text-secondary" />
          <p className="text-3xl font-bold text-secondary">{totalBurned}</p>
          <p className="text-sm text-gray-500">{t('fitness.caloriesBurned')}</p>
        </div>

        {/* Add workout form */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-text-light dark:text-text-dark">
            {t('fitness.addWorkout')}
          </h2>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                {t('fitness.sport')}
              </label>
              <select
                value={sportType}
                onChange={(e) => setSportType(e.target.value)}
                className={`w-full ${inputClass}`}
              >
                {sports.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                {t('fitness.duration')}
              </label>
              <input
                type="number"
                value={duration}
                onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : '')}
                min={1}
                placeholder="30"
                className={`w-full ${inputClass}`}
              />
            </div>
            <button
              onClick={handleAdd}
              disabled={adding || !duration}
              className="w-full flex items-center justify-center gap-2 py-3 bg-primary hover:bg-primary-light text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
            >
              <Plus className="w-4 h-4" />
              {adding ? t('common.loading') : t('fitness.addWorkout')}
            </button>
          </div>
        </div>

        {/* Today's activities */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4 text-text-light dark:text-text-dark">
            {t('fitness.todayActivities')}
          </h2>
          {activities.length === 0 ? (
            <p className="text-center text-gray-400 py-4">No activities yet</p>
          ) : (
            <div className="space-y-3">
              {activities.map((a, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-800"
                >
                  <div>
                    <p className="font-medium text-text-light dark:text-text-dark capitalize">
                      {a.sportType}
                    </p>
                    <p className="text-xs text-gray-500">{a.duration} min</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-secondary">
                      -{a.caloriesBurned} kcal
                    </span>
                    <button
                      onClick={() => handleRemove(i)}
                      className="text-gray-400 hover:text-error transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
