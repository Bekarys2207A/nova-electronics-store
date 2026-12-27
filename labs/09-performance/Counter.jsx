import { Minus, Plus } from "lucide-react";

export default function Counter({ value, onChange }) {
  return (
    <section className="perf-counter" aria-labelledby="counter-title">
      <span className="perf-label">ПРОВЕРЬ ОПТИМИЗАЦИЮ</span>
      <h2 id="counter-title">Независимый счётчик</h2>
      <p>Меняет состояние родителя. Данные товаров остаются прежними.</p>
      <div className="perf-stepper">
        <button
          type="button"
          aria-label="Уменьшить счётчик"
          onClick={() => onChange((previous) => previous - 1)}
        >
          <Minus size={20} />
        </button>
        <output aria-label="Значение счётчика" aria-live="polite">
          {value}
        </output>
        <button
          type="button"
          aria-label="Увеличить счётчик"
          onClick={() => onChange((previous) => previous + 1)}
        >
          <Plus size={20} />
        </button>
      </div>
    </section>
  );
}
