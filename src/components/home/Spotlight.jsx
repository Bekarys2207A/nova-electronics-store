import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { formatPrice } from "../../utils/helpers.js";

const featured = [
  {
    id: "sony-wh-ch720n",
    tone: "sound",
    label: "Беспроводные наушники",
    copy: "До 35 часов музыки с активным шумоподавлением. Всего 192 грамма.",
  },
  {
    id: "macbook-air-m5",
    tone: "book",
    label: "Ноутбуки Apple · 13″",
    shortName: "MacBook Air M5",
    copy: "Экран 13,6″, 16 ГБ памяти и SSD на 512 ГБ в небесно-голубом корпусе.",
  },
  {
    id: "ajazz-ak820",
    tone: "keys",
    label: "Клавиатуры",
    copy: "82 клавиши, переключатели Moon и RGB-подсветка в компактном корпусе.",
  },
];

// Кривые с разным изгибом собираются в одну звуковую волну.
const wavePaths = Array.from(
  { length: 36 },
  (_, i) =>
    `M 220 ${385 - i * 1.8} C 510 ${480 - i * 5} 633 ${27 + 10 * i} 845 ${234 + i * 2} S 1115 ${89 - i * 3} 1270 ${74 + i * 6}`,
);

function SoundWave() {
  return (
    <svg
      className="sound-wave"
      viewBox="0 0 1200 450"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="line-color">
          <stop stopColor="currentColor" stopOpacity="0" />
          <stop offset=".36" stopColor="currentColor" stopOpacity=".6" />
          <stop offset=".8" stopColor="currentColor" stopOpacity=".92" />
          <stop offset="1" stopColor="currentColor" stopOpacity=".45" />
        </linearGradient>
      </defs>
      <g fill="none" stroke="url(#line-color)" strokeWidth=".85">
        {wavePaths.map((path) => (
          <path key={path} d={path} />
        ))}
      </g>
    </svg>
  );
}

export default function Spotlight({ products }) {
  const [index, setIndex] = useState(0);
  const touchStart = useRef(null);
  const slides = featured
    .map((feature) => ({
      ...feature,
      item: products.find(({ id }) => id === feature.id),
    }))
    .filter(({ item }) => item?.inStock);
  if (!slides.length) return <h1>Техника NOVA</h1>;
  const current = index % slides.length;
  const { item, label, copy, tone } = slides[current];
  const url = "/products/" + item.id;
  const step = (direction) =>
    setIndex(
      (previous) => (previous + direction + slides.length) % slides.length,
    );
  function handleSwipe(event) {
    const point = touchStart.current;
    touchStart.current = null;
    if (!point) return;
    const { clientX, clientY } = event.changedTouches[0];
    const dx = clientX - point.clientX;
    if (
      Math.abs(dx) > 54 &&
      Math.abs(dx) > Math.abs(clientY - point.clientY) * 1.5
    )
      step(dx < 0 ? 1 : -1);
  }

  return (
    <section
      className={`spotlight spotlight--${tone}`}
      aria-label="Витрина NOVA"
      aria-roledescription="Карусель"
      onKeyDown={(event) => {
        if (event.altKey || event.metaKey || event.ctrlKey) return;
        if (event.key === "ArrowRight") step(1);
        if (event.key === "ArrowLeft") step(-1);
      }}
      onTouchStart={(event) => {
        touchStart.current =
          event.touches.length === 1 ? event.touches[0] : null;
      }}
      onTouchEnd={handleSwipe}
    >
      <SoundWave />
      <div className="spot-copy">
        <div aria-live="polite" aria-atomic="true">
          <div key={item.id} className="spot-summary">
            <span className="spot-caption">
              <i aria-hidden="true" />
              {label}
            </span>
            <h1>{slides[current].shortName || item.name}</h1>
            <p>{copy}</p>
            <div className="spot-price">
              <strong>{formatPrice(item.price)}</strong>
              {item.oldPrice > item.price && (
                <del>{formatPrice(item.oldPrice)}</del>
              )}
            </div>
          </div>
        </div>
        <div className="spot-links">
          <Link className="button" to="/products">
            Открыть каталог <ArrowUpRight size={18} />
          </Link>
          <Link to={url} state={{ from: "/" }}>
            О товаре <ArrowRight size={16} />
          </Link>
        </div>
      </div>
      <Link
        className="spot-art"
        to={url}
        state={{ from: "/" }}
        aria-label={`Посмотреть ${item.name}`}
      >
        <img
          key={item.id}
          src={item.image}
          alt=""
          fetchPriority="high"
          draggable="false"
        />
      </Link>
      {slides.length > 1 && (
        <>
          <div
            className="spot-dots"
            role="group"
            aria-label="Модели на витрине"
          >
            {slides.map(({ item: model }, i) => (
              <button
                key={model.id}
                aria-label={`Показать ${model.name}`}
                aria-pressed={i === current}
                onClick={() => setIndex(i)}
              />
            ))}
          </div>
          <div className="spot-controls">
            <button aria-label="Предыдущая модель" onClick={() => step(-1)}>
              <ArrowLeft size={19} />
            </button>
            <button aria-label="Следующая модель" onClick={() => step(1)}>
              <ArrowRight size={19} />
            </button>
          </div>
        </>
      )}
    </section>
  );
}
