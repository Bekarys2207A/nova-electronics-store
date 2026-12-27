import {
  Laptop,
  Headphones,
  Keyboard,
  Mouse,
  Monitor,
  Cable,
  Grid2X2,
} from "lucide-react";
export const categoryIcons = {
  Ноутбуки: Laptop,
  Наушники: Headphones,
  Клавиатуры: Keyboard,
  Мыши: Mouse,
  Мониторы: Monitor,
  Аксессуары: Cable,
  "Все товары": Grid2X2,
};

export default function CategoryFilter({
  categories,
  activeCategory,
  onChange,
}) {
  return (
    <div
      className="category-filter"
      role="group"
      aria-label="Категории товаров"
    >
      {categories.map((category) => {
        const Icon = categoryIcons[category] || Grid2X2;
        return (
          <button
            key={category}
            onClick={() => onChange(category)}
            className={activeCategory === category ? "active" : ""}
            aria-pressed={activeCategory === category}
          >
            <Icon size={19} />
            {category}
          </button>
        );
      })}
    </div>
  );
}
