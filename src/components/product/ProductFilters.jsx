import { ChevronDown, SlidersHorizontal } from "lucide-react";
import CategoryFilter from "./CategoryFilter.jsx";
import SearchField from "../forms/SearchField.jsx";
import Select from "../common/Select.jsx";

export const categories = [
  "Все товары",
  "Ноутбуки",
  "Наушники",
  "Клавиатуры",
  "Мыши",
  "Мониторы",
  "Аксессуары",
];
const sortOptions = [
  ["recommended", "Рекомендуем"],
  ["popular", "По популярности"],
  ["price-asc", "Сначала дешевле"],
  ["price-desc", "Сначала дороже"],
  ["rating", "По рейтингу"],
  ["newest", "Сначала новинки"],
];
export const sorts = sortOptions.map(([value]) => value);

export default function ProductFilters({
  category,
  search,
  sort,
  total,
  loading,
  pending,
  onCategory,
  onSearch,
  brands,
  brand,
  minPrice,
  maxPrice,
  onFilter,
  onReset,
  onSort,
  searchRef,
}) {
  return (
    <>
      <CategoryFilter
        categories={categories}
        activeCategory={category === "all" ? "Все товары" : category}
        onChange={onCategory}
      />
      <div className="catalog-toolbar">
        <SearchField
          ref={searchRef}
          value={search}
          onChange={onSearch}
          label="Поиск товаров"
          placeholder="Что ищем сегодня?"
        />
        <span className="results-count" aria-live="polite">
          {loading ? "Загрузка…" : pending ? "Ищем…" : `Найдено: ${total}`}
        </span>
        <label className="sort-control">
          <SlidersHorizontal size={16} aria-hidden="true" />
          <span className="sr-only">Сортировка товаров</span>
          <Select value={sort} onChange={(event) => onSort(event.target.value)}>
            {sortOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <ChevronDown size={14} aria-hidden="true" />
        </label>
      </div>
      <div className="catalog-facets">
        <label>
          <span className="sr-only">Бренд</span>
          <Select
            value={brand}
            onChange={(e) => onFilter({ brand: e.target.value })}
          >
            <option value="">Все бренды</option>
            {brand && !brands.includes(brand) && (
              <option value={brand}>{brand}</option>
            )}
            {brands.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </Select>
        </label>
        <div className="price-range" role="group" aria-label="Цена в тенге">
          <span>Цена, ₸</span>
          {["min", "max"].map((key, i) => (
            <input
              key={key}
              inputMode="numeric"
              maxLength={9}
              aria-label={i ? "Цена до" : "Цена от"}
              placeholder={i ? "до, ₸" : "от, ₸"}
              value={i ? maxPrice : minPrice}
              onChange={(e) =>
                onFilter({ [key]: e.target.value.replace(/\D/g, "") })
              }
            />
          ))}
        </div>
        {onReset && (
          <button className="text-link" type="button" onClick={onReset}>
            Сбросить фильтры
          </button>
        )}
      </div>
      {minPrice && maxPrice && +minPrice > +maxPrice && (
        <p className="price-warning" role="alert">
          Минимальная цена выше максимальной. Измени границы диапазона.
        </p>
      )}
    </>
  );
}
