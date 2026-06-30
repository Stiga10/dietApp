import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import toast from 'react-hot-toast';
import { dietService } from '../services/dietService';
import { AppNavbar } from '../components/common/AppNavbar';

interface ProductItem {
  name: string;
  category: string;
}

export function PreferencesPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [allergens, setAllergens] = useState<string[]>([]);
  const [dislikedFoods, setDislikedFoods] = useState<string[]>([]);
  const [allergenTypes, setAllergenTypes] = useState<string[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [search, setSearch] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      dietService.getPreferences(),
      dietService.getAllergenTypes(),
      dietService.getProductList(i18n.language),
    ]).then(([prefsRes, allergensRes, productsRes]) => {
      setAllergens(prefsRes.data.allergens || []);
      setDislikedFoods(prefsRes.data.dislikedFoods || []);
      setAllergenTypes(allergensRes.data || []);
      setProducts(productsRes.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, [i18n.language]);

  const toggleAllergen = (allergen: string) => {
    setAllergens((prev) =>
      prev.includes(allergen) ? prev.filter((a) => a !== allergen) : [...prev, allergen],
    );
  };

  const toggleDisliked = (food: string) => {
    setDislikedFoods((prev) =>
      prev.includes(food) ? prev.filter((f) => f !== food) : [...prev, food],
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await dietService.setPreferences({ allergens, dislikedFoods });
      toast.success(t('common.success'));
      navigate('/meal-plan');
    } catch {
      toast.error(t('common.error'));
    } finally {
      setSaving(false);
    }
  };

  const filteredProducts = search
    ? products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
    : products;

  // Group products by category
  const grouped = filteredProducts.reduce<Record<string, ProductItem[]>>((acc, p) => {
    (acc[p.category] = acc[p.category] || []).push(p);
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
        <AppNavbar />
        <p className="text-center text-text-light dark:text-text-dark mt-12">{t('common.loading')}</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-light dark:bg-bg-dark">
      <AppNavbar />

      <div className="max-w-lg mx-auto px-4 pb-12">
        <h1 className="text-2xl font-bold mb-6 text-text-light dark:text-text-dark">
          {t('diet.allergies')} & {t('diet.dislikedFoods')}
        </h1>

        {/* Allergens */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-3 text-text-light dark:text-text-dark">
            {t('diet.allergies')}
          </h2>
          <div className="flex flex-wrap gap-2">
            {allergenTypes.map((allergen) => (
              <button
                key={allergen}
                onClick={() => toggleAllergen(allergen)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors border ${
                  allergens.includes(allergen)
                    ? 'bg-red-500 text-white border-red-500'
                    : 'border-gray-300 dark:border-gray-600 text-text-light dark:text-text-dark hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {t(`diet.allergen_${allergen}`)}
              </button>
            ))}
          </div>
          {allergens.length > 0 && (
            <p className="mt-3 text-xs text-gray-500">
              {allergens.length} {i18n.language === 'bg' ? 'избрани' : 'selected'}
            </p>
          )}
        </div>

        {/* Disliked Foods */}
        <div className="bg-surface-light dark:bg-surface-dark rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-lg font-semibold mb-3 text-text-light dark:text-text-dark">
            {t('diet.dislikedFoods')}
          </h2>

          {/* Search */}
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t('diet.searchProducts')}
            className="w-full px-4 py-2 mb-4 rounded-lg border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-text-light dark:text-text-dark focus:outline-none focus:ring-2 focus:ring-primary text-sm"
          />

          {/* Selected tags */}
          {dislikedFoods.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {dislikedFoods.map((food) => (
                <span
                  key={food}
                  className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm bg-orange-100 dark:bg-orange-900/30 text-orange-800 dark:text-orange-300"
                >
                  {food}
                  <button onClick={() => toggleDisliked(food)} className="text-red-500 hover:text-red-700">
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Product list grouped by category */}
          <div className="max-h-72 overflow-y-auto space-y-4">
            {Object.entries(grouped).map(([category, items]) => (
              <div key={category}>
                <p className="text-xs font-semibold uppercase text-gray-400 mb-1">{category}</p>
                <div className="space-y-1">
                  {items.map((product) => (
                    <label
                      key={product.name}
                      className="flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={dislikedFoods.includes(product.name)}
                        onChange={() => toggleDisliked(product.name)}
                        className="w-4 h-4 rounded border-gray-300 text-orange-500 focus:ring-orange-500"
                      />
                      <span className="text-sm text-text-light dark:text-text-dark">{product.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-3 bg-primary hover:bg-primary-light text-white font-semibold rounded-lg transition-colors disabled:opacity-50"
        >
          {saving ? t('common.loading') : t('common.save')}
        </button>
      </div>
    </div>
  );
}
