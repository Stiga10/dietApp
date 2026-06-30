import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../services/api';
import { DarkModeToggle } from '../components/common/DarkModeToggle';

interface OnboardingData {
  age: number | '';
  gender: string;
  height: number | '';
  currentWeight: number | '';
  targetWeight: number | '';
  goalDeadline: string;
}

export function OnboardingPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    age: '',
    gender: '',
    height: '',
    currentWeight: '',
    targetWeight: '',
    goalDeadline: '',
  });

  const update = (field: keyof OnboardingData, value: any) => {
    setData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async () => {
    setLoading(true);
    try {
      await api.put('/users/profile', {
        age: Number(data.age),
        gender: data.gender,
        height: Number(data.height),
        currentWeight: Number(data.currentWeight),
        targetWeight: Number(data.targetWeight),
        goalDeadline: data.goalDeadline,
      });
      toast.success(t('common.success'));
      navigate('/dashboard');
    } catch {
      toast.error(t('common.error'));
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    'w-full px-4 py-3 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary';

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark flex flex-col">
      <div className="flex justify-end p-4">
        <DarkModeToggle />
      </div>

      <div className="flex-1 flex items-center justify-center px-4">
        <div className="w-full max-w-lg bg-surface-light dark:bg-surface-dark rounded-2xl shadow-lg p-8">
          <h1 className="text-2xl font-bold text-center mb-2 text-text-light dark:text-text-dark">
            {t('onboarding.title')}
          </h1>

          {/* Progress bar */}
          <div className="flex gap-2 mb-8">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`flex-1 h-2 rounded-full ${s <= step ? 'bg-primary' : 'bg-gray-200 dark:bg-gray-700'}`}
              />
            ))}
          </div>

          {/* Step 1: Basic info */}
          {step === 1 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                  {t('onboarding.age')}
                </label>
                <input
                  type="number"
                  value={data.age}
                  onChange={(e) => update('age', e.target.value ? Number(e.target.value) : '')}
                  min={10}
                  max={120}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                  {t('onboarding.gender')}
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {(['male', 'female'] as const).map((g) => (
                    <button
                      key={g}
                      type="button"
                      onClick={() => update('gender', g)}
                      className={`py-2 rounded-lg border text-sm font-medium transition-colors ${
                        data.gender === g
                          ? 'bg-primary text-white border-primary'
                          : 'border-gray-300 dark:border-gray-600 text-text-light dark:text-text-dark hover:bg-gray-50 dark:hover:bg-gray-700'
                      }`}
                    >
                      {t(`onboarding.${g}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                  {t('onboarding.height')}
                </label>
                <input
                  type="number"
                  value={data.height}
                  onChange={(e) => update('height', e.target.value ? Number(e.target.value) : '')}
                  min={100}
                  max={250}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* Step 2: Weight */}
          {step === 2 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                  {t('onboarding.currentWeight')}
                </label>
                <input
                  type="number"
                  value={data.currentWeight}
                  onChange={(e) => update('currentWeight', e.target.value ? Number(e.target.value) : '')}
                  min={30}
                  max={300}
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
                  value={data.targetWeight}
                  onChange={(e) => update('targetWeight', e.target.value ? Number(e.target.value) : '')}
                  min={30}
                  max={300}
                  step={0.1}
                  className={inputClass}
                />
              </div>
            </div>
          )}

          {/* Step 3: Goal deadline */}
          {step === 3 && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-text-light dark:text-text-dark">
                  {t('onboarding.goalDeadline')}
                </label>
                <input
                  type="date"
                  value={data.goalDeadline}
                  onChange={(e) => update('goalDeadline', e.target.value)}
                  min={new Date().toISOString().split('T')[0]}
                  className={inputClass}
                />
              </div>

              {/* BMI Preview */}
              {data.currentWeight && data.height && (
                <div className="p-4 rounded-lg bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800">
                  <p className="text-sm text-text-light dark:text-text-dark">
                    BMI:{' '}
                    <span className="font-bold">
                      {(Number(data.currentWeight) / Math.pow(Number(data.height) / 100, 2)).toFixed(1)}
                    </span>
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Navigation buttons */}
          <div className="flex justify-between mt-8">
            {step > 1 ? (
              <button
                onClick={() => setStep(step - 1)}
                className="px-6 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-text-light dark:text-text-dark hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                {t('onboarding.back')}
              </button>
            ) : (
              <div />
            )}

            {step < 3 ? (
              <button
                onClick={() => setStep(step + 1)}
                className="px-6 py-2 bg-primary hover:bg-primary-light text-white font-semibold rounded-lg transition-colors"
              >
                {t('onboarding.next')}
              </button>
            ) : (
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="px-6 py-2 bg-primary hover:bg-primary-light text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? t('common.loading') : t('onboarding.finish')}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
