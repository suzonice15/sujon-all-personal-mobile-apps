// How a product and its chosen options become a cart line. The product page builds lines with this,
// and checkout builds them again from the latest product data.

// Package options ("price" and "product" variants) set the price. Size and colour change it only when theirs differs.
export const variantGroups = [
  { key: 'pack', label: 'প্যাকেজ', types: ['price', 'product'] },
  { key: 'size', label: 'সাইজ', types: ['size'] },
  { key: 'color', label: 'কালার', types: ['color'] },
];

export const getGroups = (product) => variantGroups
  .map((g) => ({ ...g, options: (product.variants || []).filter((v) => g.types.includes(v.type)) }))
  .filter((g) => g.options.length);

// the first option of each group is chosen until the user picks another
export const pickOptions = (groups, chosen = {}) => groups
  .map((g) => ({ key: g.key, option: g.options.find((v) => v.id === chosen[g.key]) || g.options[0] }));

export function buildLine(product, picked) {
  const pack = picked.find((p) => p.key === 'pack')?.option;
  const extra = picked.filter((p) => p.key !== 'pack').map((p) => p.option).find((v) => v.price !== product.price);
  const priced = pack || extra;
  const names = picked.map((p) => p.option.name).filter(Boolean).join(', ');

  return {
    ...product,
    // each combination of options is its own cart line with its own price
    id: [product.sku, ...picked.map((p) => p.option.id)].join(':'),
    title: names ? `${product.title} (${names})` : product.title,
    // whole taka, rounded the same way as on the server
    price: Math.round(priced ? priced.price : product.price),
    pointMax: priced ? Number(priced.point_max) || 0 : product.pointMax,
    // a package has its own price for its pieces, so its quantity cannot be changed
    fixedQty: !!pack,
    freeDeliveryLine: !!(product.freeDelivery || picked.some((p) => p.option.free_delivery)),
    options: picked.map((p) => ({ key: p.key, id: p.option.id, name: p.option.name })),
  };
}

// The same line made from the latest data of its product, or null when a chosen option is gone
export function rebuildLine(line, product) {
  // the id is the SKU followed by the option ids; a SKU may itself contain ":"
  const ids = String(line.id).slice(line.sku.length + 1).split(':').filter(Boolean);
  const groups = getGroups(product);
  if (groups.length !== ids.length) return null;

  const picked = [];
  for (const group of groups) {
    const saved = line.options?.find((o) => o.key === group.key);
    // Belora can give an option a new id when the product is saved, so the name is tried too
    const option = group.options.find((v) => ids.includes(String(v.id)))
      || (saved?.name ? group.options.find((v) => v.name === saved.name) : undefined);
    if (!option) return null;
    picked.push({ key: group.key, option });
  }
  const next = buildLine(product, picked);
  return { ...next, qty: next.fixedQty ? 1 : line.qty };
}

/**
 * Brings cart lines up to date with `products`. A line whose product is not among them is left as it is.
 * A line whose option is gone is marked `changed`: its price cannot be trusted.
 */
export function refreshCart(items, products) {
  const bySku = new Map(products.map((p) => [p.sku, p]));
  let priceChanged = false;
  const next = items.map((line) => {
    const product = bySku.get(line.sku);
    if (!product) return line;
    const fresh = rebuildLine(line, product);
    if (!fresh) return { ...line, pointMax: 0, changed: true };
    if (fresh.price !== line.price) priceChanged = true;
    return fresh;
  });
  return { items: next, priceChanged };
}
