import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Utensils, Activity, User, Settings } from 'lucide-react';
import { DarkModeToggle } from './DarkModeToggle';
import { useAuth } from '../../context/AuthContext';

export function AppNavbar() {
  const { t, i18n } = useTranslation();
  const { logout } = useAuth();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'bg' ? 'en' : 'bg';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  return (
    <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
      <Link to="/dashboard" className="text-xl font-bold text-primary">
        {t('common.appName')}
      </Link>
      <div className="flex items-center gap-3">
        <Link to="/meal-plan" className="text-sm text-gray-500 hover:text-primary">
          <Utensils className="w-5 h-5" />
        </Link>
        <Link to="/fitness" className="text-sm text-gray-500 hover:text-primary">
          <Activity className="w-5 h-5" />
        </Link>
        <Link to="/profile" className="text-sm text-gray-500 hover:text-primary">
          <User className="w-5 h-5" />
        </Link>
        <Link to="/settings" className="text-sm text-gray-500 hover:text-primary">
          <Settings className="w-5 h-5" />
        </Link>
        <button
          onClick={toggleLanguage}
          className="px-2 py-1 text-xs rounded border border-gray-300 dark:border-gray-600 text-text-light dark:text-text-dark"
        >
          {i18n.language === 'bg' ? 'EN' : 'BG'}
        </button>
        <DarkModeToggle />
        <button
          onClick={logout}
          className="text-sm text-gray-500 hover:text-error"
        >
          {t('common.logout')}
        </button>
      </div>
    </nav>
  );
}
