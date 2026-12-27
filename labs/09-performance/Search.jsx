import { Search as SearchIcon, X } from "lucide-react";

export default function Search({
  query,
  onQueryChange,
  category,
  onCategoryChange,
  sort,
  onSortChange,
  categories,
}) {
  return (
    <div className="perf-filters">
      <div className="perf-search">
        <label className="perf-sr-only" htmlFor="performance-search">
          Поиск по названию
        </label>
        <SearchIcon size={18} aria-hidden="true" />
        <input
          id="performance-search"
          type="search"
          placeholder="Найди свою технику…"
          value={query}
          onChange={(event) => onQueryChange(event.target.value)}
        />
        {query && (
          <button
            type="button"
            aria-label="Очистить поиск"
            onClick={() => onQueryChange("")}
          >
            <X size={16} />
          </button>
        )}
      </div>
      <div className="perf-filter">
        <label htmlFor="performance-category">Категория</label>
        <select
          id="performance-category"
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
        >
          <option value="all">Все категории</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {item}
            </option>
          ))}
        </select>
      </div>
      <div className="perf-filter">
        <label htmlFor="performance-sort">Сортировка</label>
        <select
          id="performance-sort"
          value={sort}
          onChange={(event) => onSortChange(event.target.value)}
        >
          <option value="default">По умолчанию</option>
          <option value="price-asc">Сначала дешевле</option>
          <option value="price-desc">Сначала дороже</option>
          <option value="rating">По рейтингу</option>
        </select>
      </div>
    </div>
  );
}
