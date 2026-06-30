import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Leaf, Utensils, Activity, Brain } from 'lucide-react';
import { DarkModeToggle } from '../components/common/DarkModeToggle';

export function LandingPage() {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'bg' ? 'en' : 'bg';
    i18n.changeLanguage(newLang);
    localStorage.setItem('language', newLang);
  };

  const features = [
    {
      icon: <Brain className="w-8 h-8 text-primary" />,
      title: i18n.language === 'bg' ? 'AI Персонализация' : 'AI Personalization',
      description:
        i18n.language === 'bg'
          ? 'Интелигентни агенти анализират твоите нужди и създават уникален план.'
          : 'Smart agents analyze your needs and create a unique plan.',
    },
    {
      icon: <Utensils className="w-8 h-8 text-secondary" />,
      title: i18n.language === 'bg' ? 'Хранителни планове' : 'Meal Plans',
      description:
        i18n.language === 'bg'
          ? 'Дневни менюта с рецепти, калории и макронутриенти.'
          : 'Daily menus with recipes, calories, and macronutrients.',
    },
    {
      icon: <Activity className="w-8 h-8 text-accent" />,
      title: i18n.language === 'bg' ? 'Фитнес тракер' : 'Fitness Tracker',
      description:
        i18n.language === 'bg'
          ? 'Проследявай тренировките и изгорените калории в реално време.'
          : 'Track workouts and burned calories in real time.',
    },
    {
      icon: <Leaf className="w-8 h-8 text-success" />,
      title: i18n.language === 'bg' ? 'Здравословни цели' : 'Healthy Goals',
      description:
        i18n.language === 'bg'
          ? 'Постигни целевото си тегло с безопасен и научно обоснован подход.'
          : 'Reach your target weight with a safe, science-based approach.',
    },
  ];

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-6 py-4 max-w-6xl mx-auto">
        <h2 className="text-xl font-bold text-primary">
          {t('common.appName')}
        </h2>
        <div className="flex items-center gap-3">
          <button
            onClick={toggleLanguage}
            className="px-3 py-1 text-sm rounded-lg border border-gray-300 dark:border-gray-600 text-text-light dark:text-text-dark hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
          >
            {i18n.language === 'bg' ? 'EN' : 'BG'}
          </button>
          <DarkModeToggle />
          <Link
            to="/login"
            className="px-4 py-2 text-sm font-medium text-text-light dark:text-text-dark hover:text-primary transition-colors"
          >
            {t('common.login')}
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 text-sm font-medium bg-primary hover:bg-primary-light text-white rounded-lg transition-colors"
          >
            {t('common.register')}
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="text-center py-20 px-6 max-w-4xl mx-auto">
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-text-light dark:text-text-dark mb-6">
          {t('landing.hero')}
        </h1>
        <p className="text-lg sm:text-xl text-gray-500 dark:text-gray-400 mb-10 max-w-2xl mx-auto">
          {t('landing.subtitle')}
        </p>
        <Link
          to="/register"
          className="inline-block px-8 py-4 bg-primary hover:bg-primary-light text-white font-semibold text-lg rounded-xl transition-colors shadow-lg"
        >
          {t('landing.getStarted')}
        </Link>
      </section>

      {/* Features */}
      <section className="py-16 px-6 max-w-6xl mx-auto">
        <h2 className="text-3xl font-bold text-center text-text-light dark:text-text-dark mb-12">
          {t('landing.features')}
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, i) => (
            <div
              key={i}
              className="p-6 bg-surface-light dark:bg-surface-dark rounded-xl shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="mb-4">{feature.icon}</div>
              <h3 className="text-lg font-semibold mb-2 text-text-light dark:text-text-dark">
                {feature.title}
              </h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
