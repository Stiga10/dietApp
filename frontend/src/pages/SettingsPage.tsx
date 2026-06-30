import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import { AppNavbar } from '../components/common/AppNavbar';
import { DarkModeToggle } from '../components/common/DarkModeToggle';

export function SettingsPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [notifications, setNotifications] = useState({
    inApp: true,
    email: true,
    push: false,
  });
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  useEffect(() => {
    api.get('/users/profile').then((res) => {
      const prefs = res.data.notificationPreferences;
      if (prefs) {
        setNotifications(prefs);
      }
    });
  }, []);

  const handleNotificationToggle = async (key: 'inApp' | 'email' | 'push') => {
    const updated = { ...notifications, [key]: !notifications[key] };
    setNotifications(updated);
    try {
      await api.put('/users/notifications', updated);
      toast.success(t('common.success'));
    } catch {
      toast.error(t('common.error'));
      setNotifications(notifications);
    }
  };

  const handleLanguageChange = async (lang: string) => {
    i18n.changeLanguage(lang);
    localStorage.setItem('language', lang);
    try {
      await api.put('/users/language', { language: lang });
    } catch {
      // silent — local change is enough
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.delete('/users/account');
      logout();
      navigate('/');
      toast.success('Account deleted');
    } catch {
      toast.error(t('common.error'));
    }
  };

  const toggleClass =
    'relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none';

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <AppNavbar />

      <div className="max-w-lg mx-auto px-4 pb-12">
        <h1 className="text-2xl font-bold mb-6 text-text-light dark:text-text-dark">
          {t('settings.title')}
        </h1>

        {/* Notifications */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-text-light dark:text-text-dark">
            {t('settings.notifications')}
          </h2>

          {([
            { key: 'inApp' as const, label: t('settings.inApp') },
            { key: 'email' as const, label: t('settings.emailNotif') },
            { key: 'push' as const, label: t('settings.pushNotif') },
          ]).map(({ key, label }) => (
            <div key={key} className="flex items-center justify-between py-3 border-b border-gray-100 dark:border-gray-700 last:border-0">
              <span className="text-sm text-text-light dark:text-text-dark">{label}</span>
              <button
                onClick={() => handleNotificationToggle(key)}
                className={`${toggleClass} ${notifications[key] ? 'bg-primary' : 'bg-gray-300 dark:bg-gray-600'}`}
              >
                <span
                  className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                    notifications[key] ? 'translate-x-6' : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          ))}
        </div>

        {/* Language */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-4 text-text-light dark:text-text-dark">
            {t('common.language')}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            {[
              { code: 'bg', label: 'Български' },
              { code: 'en', label: 'English' },
            ].map(({ code, label }) => (
              <button
                key={code}
                onClick={() => handleLanguageChange(code)}
                className={`py-2 rounded-lg border text-sm font-medium transition-colors ${
                  i18n.language === code
                    ? 'bg-primary text-white border-primary'
                    : 'border-gray-300 dark:border-gray-600 text-text-light dark:text-text-dark hover:bg-gray-50 dark:hover:bg-gray-700'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Dark Mode */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-sm p-6 mb-6">
          <div className="flex items-center justify-between">
            <span className="text-sm font-semibold text-text-light dark:text-text-dark">
              {t('common.darkMode')}
            </span>
            <DarkModeToggle />
          </div>
        </div>

        {/* Danger Zone */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-sm p-6">
          <h2 className="text-lg font-semibold mb-4 text-error">
            {t('settings.deleteAccount')}
          </h2>

          {!showDeleteConfirm ? (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="w-full py-2 border-2 border-error text-error rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors font-medium"
            >
              {t('settings.deleteAccount')}
            </button>
          ) : (
            <div className="space-y-3">
              <p className="text-sm text-gray-500">{t('settings.deleteConfirm')}</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-text-light dark:text-text-dark"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={handleDeleteAccount}
                  className="flex-1 py-2 bg-error text-white rounded-lg font-medium"
                >
                  {t('settings.deleteAccount')}
                </button>
              </div>
            </div>
          )}
        </div>

        <Link
          to="/profile"
          className="block text-center mt-6 text-primary hover:text-primary-light font-medium"
        >
          {t('common.profile')}
        </Link>
      </div>
    </div>
  );
}
