import { useMemo } from "react";
import { averagePrice, averageRating, calculateSomething } from "./catalog.js";

function calculate(label, products, mode, fn) {
  console.log(`[NOVA lab9] ${label}`, mode, products.length);
  return fn(products);
}

function StatsView({ count, price, rating, checksum }) {
  return (
    <section className="perf-stats" aria-label="Статистика товаров">
      <div>
        <span>Найдено товаров</span>
        <strong data-stat="count">{count.toLocaleString("ru-RU")}</strong>
        <small>в текущей подборке</small>
      </div>
      <div>
        <span>Средняя цена</span>
        <strong data-stat="price">
          {price.toLocaleString("ru-RU", { maximumFractionDigits: 0 })}{" "}
          <em>₸</em>
        </strong>
        <small>по найденным товарам</small>
      </div>
      <div>
        <span>Средний рейтинг</span>
        <strong data-stat="rating">
          {rating ? rating.toFixed(2) : "—"} <em>/ 5</em>
        </strong>
        <small>по товарам с оценками</small>
      </div>
      <div className="perf-computation">
        <span>Тяжёлое вычисление</span>
        <strong data-stat="checksum">{checksum.toFixed(0)}</strong>
        <small>учебная контрольная сумма</small>
      </div>
    </section>
  );
}

export function UnoptimizedProductStats({ products }) {
  const price = calculate("averagePrice", products, "before", averagePrice);
  const rating = calculate("averageRating", products, "before", averageRating);
  const checksum = calculate("heavy", products, "before", calculateSomething);
  return (
    <StatsView
      count={products.length}
      price={price}
      rating={rating}
      checksum={checksum}
    />
  );
}

export default function ProductStats({ products }) {
  // Каждый расчёт имеет собственный useMemo. Counter и корзина не входят
  // в зависимости: их изменение не меняет данные для статистики.
  const price = useMemo(
    () => calculate("averagePrice", products, "after", averagePrice),
    [products],
  );
  const rating = useMemo(
    () => calculate("averageRating", products, "after", averageRating),
    [products],
  );
  const checksum = useMemo(
    () => calculate("heavy", products, "after", calculateSomething),
    [products],
  );
  return (
    <StatsView
      count={products.length}
      price={price}
      rating={rating}
      checksum={checksum}
    />
  );
}
