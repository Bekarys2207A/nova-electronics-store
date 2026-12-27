import { useId } from "react";
import { ChevronDown, SlidersHorizontal } from "lucide-react";
import { PRODUCT_CATEGORIES } from "../../data/categories.js";
import CategoryFilter from "./CategoryFilter.jsx";
import SearchField from "../forms/SearchField.jsx";
import Select from "../common/Select.jsx";

export const categories = ["Все товары", ...PRODUCT_CATEGORIES];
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
  const id = useId();
  const invalidRange =
    minPrice !== "" && maxPrice !== "" && Number(minPrice) > Number(maxPrice);
  const prices = [
    { key: "min", label: "Цена от", placeholder: "от, ₸", value: minPrice },
    { key: "max", label: "Цена до", placeholder: "до, ₸", value: maxPrice },
  ];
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
        <div className="sort-control">
          <SlidersHorizontal size={16} aria-hidden="true" />
          <label className="sr-only" htmlFor={`${id}-sort`}>
            Сортировка товаров
          </label>
          <Select
            id={`${id}-sort`}
            value={sort}
            onChange={(event) => onSort(event.target.value)}
          >
            {sortOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </Select>
          <ChevronDown size={14} aria-hidden="true" />
        </div>
      </div>
      <div className="catalog-facets">
        <div>
          <label className="sr-only" htmlFor={`${id}-brand`}>
            Бренд
          </label>
          <Select
            id={`${id}-brand`}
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
        </div>
        <div className="price-range" role="group" aria-label="Цена в тенге">
          <span>Цена, ₸</span>
          {prices.map(({ key, label, placeholder, value }) => (
            <div key={key}>
              <label className="sr-only" htmlFor={`${id}-${key}`}>
                {label}
              </label>
              <input
                id={`${id}-${key}`}
                inputMode="numeric"
                maxLength={9}
                aria-invalid={invalidRange}
                aria-describedby={
                  invalidRange ? `${id}-price-error` : undefined
                }
                placeholder={placeholder}
                value={value}
                onChange={(e) =>
                  onFilter({ [key]: e.target.value.replace(/\D/g, "") })
                }
              />
            </div>
          ))}
        </div>
        {onReset && (
          <button className="text-link" type="button" onClick={onReset}>
            Сбросить фильтры
          </button>
        )}
      </div>
      {invalidRange && (
        <p className="price-warning" id={`${id}-price-error`} role="alert">
          Минимальная цена выше максимальной. Измени границы диапазона.
        </p>
      )}
    </>
  );
}
