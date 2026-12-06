import { CATEGORIES } from '../data/catalog';
import { FilterCategory } from '../types';

interface CategorySectionProps {
  activeCategory: FilterCategory;
  onSelectCategory: (category: FilterCategory) => void;
}

export function CategorySection({ activeCategory, onSelectCategory }: CategorySectionProps) {
  return (
    <section id="categories" aria-labelledby="categories-heading" className="flex flex-col gap-4">
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="categories-heading" className="font-headline text-headline-md text-on-surface">
          Shop by Category
        </h2>
        <div className="flex items-center gap-3">
          {activeCategory !== 'All' && (
            <button
              type="button"
              onClick={() => onSelectCategory('All')}
              className="font-label text-label-sm text-primary hover:underline cursor-pointer whitespace-nowrap"
            >
              Show all items
            </button>
          )}
          <span className="font-body text-body-md text-on-surface-variant whitespace-nowrap">4 fresh aisles</span>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 items-stretch">
        {CATEGORIES.map((category) => {
          const isSelected = activeCategory === category.id;
          return (
            <button
              key={category.id}
              type="button"
              onClick={() => onSelectCategory(category.id)}
              aria-pressed={isSelected}
              className={`h-full cursor-pointer rounded-lg border transition-colors duration-100 p-5 sm:p-6 flex items-center gap-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary ${
                isSelected
                  ? 'bg-surface-container border-primary'
                  : 'bg-surface-container-low border-outline-variant hover:border-primary hover:bg-surface-container'
              }`}
            >
              <div
                className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 transition-colors duration-100 ${
                  isSelected
                    ? 'bg-primary text-on-primary'
                    : 'bg-secondary-container text-on-secondary-container'
                }`}
              >
                <span className="material-symbols-outlined text-[24px]" aria-hidden="true">
                  {category.icon}
                </span>
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline justify-between gap-2">
                  <h3 className="font-title text-title-md text-on-surface truncate">{category.title}</h3>
                  <span className="font-mono text-body-sm text-primary tabular-nums shrink-0">
                    {category.itemCount}
                  </span>
                </div>
                <p className="font-body text-body-sm text-on-surface-variant truncate">{category.subtitle}</p>
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
