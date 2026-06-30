import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../services/api';
import { Link } from 'react-router-dom';
import { AppNavbar } from '../components/common/AppNavbar';
import { useAuth } from '../context/AuthContext';

export function ProfilePage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState({
    age: 0,
    gender: '',
    height: 0,
    currentWeight: 0,
    targetWeight: 0,
    goalDeadline: '',
    dietType: '',
  });

  useEffect(() => {
    api.get('/users/profile').then((res) => {
      const p = res.data.profile || {};
      setProfile({
        age: p.age || 0,
        gender: p.gender || '',
        height: p.height || 0,
        currentWeight: p.currentWeight || 0,
        targetWeight: p.targetWeight || 0,
        goalDeadline: p.goalDeadline ? p.goalDeadline.split('T')[0] : '',
        dietType: p.dietType || '',
      });
      setLoading(false);
    });
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/users/profile', profile);
      toast.success(t('common.success'));
    } catch {
      toast.error(t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg-light dark:bg-bg-dark">
        <p className="text-text-light dark:text-text-dark">{t('common.loading')}</p>
      </div>
    );
  }

  const bmi = profile.height > 0
    ? (profile.currentWeight / Math.pow(profile.height / 100, 2)).toFixed(1)
    : '—';

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <AppNavbar />

      <div className="max-w-lg mx-auto px-4 pb-12">
        <h1 className="text-2xl font-bold mb-6 text-text-light dark:text-text-dark">
          {t('common.profile')}
        </h1>

        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-sm p-6 mb-6">
          <p className="text-sm text-gray-500 mb-1">{user?.name}</p>
          <p className="text-sm text-gray-500 mb-4">{user?.email}</p>

          <div className="p-3 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 mb-4">
            <p className="text-sm text-text-light dark:text-text-dark">
              BMI: <span className="font-bold">{bmi}</span>
            </p>
          </div>

          <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 mb-6">
            <p className="text-sm text-text-light dark:text-text-dark">
              {t('diet.dietType')}: <span className="font-bold">{profile.dietType ? t(`diet.${profile.dietType}`) : t('diet.noDietType')}</span>
            </p>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                  {t('onboarding.age')}
                </label>
                <input
                  type="number"
                  value={profile.age || ''}
                  onChange={(e) => setProfile({ ...profile, age: Number(e.target.value) })}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                  {t('onboarding.gender')}
                </label>
                <select
                  value={profile.gender}
                  onChange={(e) => setProfile({ ...profile, gender: e.target.value })}
                  className={inputClass}
                >
                  <option value="">—</option>
                  <option value="male">{t('onboarding.male')}</option>
                  <option value="female">{t('onboarding.female')}</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                {t('onboarding.height')}
              </label>
              <input
                type="number"
                value={profile.height || ''}
                onChange={(e) => setProfile({ ...profile, height: Number(e.target.value) })}
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                  {t('onboarding.currentWeight')}
                </label>
                <input
                  type="number"
                  value={profile.currentWeight || ''}
                  onChange={(e) => setProfile({ ...profile, currentWeight: Number(e.target.value) })}
                  step={0.1}
                  className={inputClass}
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                  {t('onboarding.targetWeight')}
                </label>
                <input
                  type="number"
                  value={profile.targetWeight || ''}
                  onChange={(e) => setProfile({ ...profile, targetWeight: Number(e.target.value) })}
                  step={0.1}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                {t('onboarding.goalDeadline')}
              </label>
              <input
                type="date"
                value={profile.goalDeadline}
                onChange={(e) => setProfile({ ...profile, goalDeadline: e.target.value })}
                className={inputClass}
              />
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full mt-6 py-3 bg-primary hover:bg-primary-light text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? t('common.loading') : t('common.save')}
          </button>
        </div>

        <Link
          to="/settings"
          className="block text-center text-primary hover:text-primary-light font-medium"
        >
          {t('common.settings')}
        </Link>
      </div>
    </div>
  );
}
