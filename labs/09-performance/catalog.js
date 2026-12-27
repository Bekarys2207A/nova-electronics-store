// Pure calculations: React decides when to run them through useMemo in App.
export function createDemoProducts(baseProducts, count = baseProducts.length) {
  if (!Number.isSafeInteger(count) || count < 0) {
    throw new RangeError(
      "Количество товаров должно быть целым и неотрицательным",
    );
  }
  if (baseProducts.length === 0) return [];

  return Array.from({ length: count }, (_, index) => {
    const product = baseProducts[index % baseProducts.length];
    // The original catalog keeps both its IDs and its object references.
    if (index < baseProducts.length) return product;
    const series = Math.floor(index / baseProducts.length) + 1;
    return {
      ...product,
      id: `lab9-${index}-${product.id}`,
      name: `${product.name} · серия ${series}`,
      price: product.price + (series - 1) * 500,
    };
  });
}

export function filterAndSortProducts(
  products,
  query = "",
  category = "all",
  sort = "default",
) {
  const search = query.trim().toLocaleLowerCase("ru-RU");
  // filter creates a new array but preserves each product's object reference.
  const result = products.filter(
    (product) =>
      (category === "all" || product.category === category) &&
      product.name.toLocaleLowerCase("ru-RU").includes(search),
  );
  const comparators = {
    "price-asc": (a, b) => a.price - b.price,
    "price-desc": (a, b) => b.price - a.price,
    rating: (a, b) => b.rating - a.rating,
  };
  if (comparators[sort]) result.sort(comparators[sort]);
  return result;
}

export function averagePrice(products) {
  if (products.length === 0) return 0;
  return (
    products.reduce((sum, product) => sum + product.price, 0) / products.length
  );
}

export function averageRating(products) {
  const rated = products.filter((product) => product.rating > 0);
  if (rated.length === 0) return 0;
  return rated.reduce((sum, product) => sum + product.rating, 0) / rated.length;
}

// Artificial workload for the lesson, not a real recommendation or price model.
// Fixed work per item avoids an unbounded loop or a deliberate UI freeze.
export function calculateSomething(products) {
  let checksum = 0;
  for (const product of products) {
    const seed = product.price + product.rating * 100;
    for (let step = 1; step <= 600; step += 1) {
      checksum = (checksum + Math.sqrt(seed + step)) % 1_000_003;
    }
  }
  return Math.round(checksum);
}
