import { api } from './client';
import { api_url, apps_slug } from '../config/url';
import { bnToNumber } from '../utils/helper';
import { readDelivery, readDescription, readExpiry, readItems, replaceList, saveDelivery } from '../db/products';
import { runWhenDue } from '../db/apiTimes';

// The API only fills the phone's database (syncProducts). Everything shown is read from that database.

const MAX_AGE_MS = 6 * 60 * 60 * 1000;
const PATHS = { home: '/v1/products/home', all: '/v1/products' };
const source = `${api_url}|${apps_slug}`;
const running = {};

const toProduct = (p) => ({
  id: p.sku,
  sku: p.sku,
  title: p.title,
  price: p.price,
  // taka the customer gets for this product; Belora keeps it as text
  commission: Math.max(0, bnToNumber(p.affiliate_commision)),
  regularPrice: p.regular_price,
  discount: p.discount_percent,
  image: p.image,
  images: p.images || [],
  inStock: p.in_stock !== false,
  // Belora marks a product with free delivery by delivery_fee; options have their own free_delivery
  freeDelivery: Number(p.delivery_fee) > 0,
  // taka that points may pay for one of this product, worked out by the server
  pointMax: Number(p.point_max) || 0,
  // the product's page on the shop's website, for sharing
  url: p.url || '',
  categories: p.categories || [],
  variants: p.variants || [],
});

async function download(list, force) {
  if (!force) {
    const left = (await readExpiry(list, source)) - Date.now();
    // more than 6 hours left means the phone clock was moved back
    if (left > 0 && left <= MAX_AGE_MS) return false;
  }
  // details: the lists come with descriptions, so nothing else has to be asked for later
  const res = await api.post(PATHS[list], { slug: apps_slug, details: true }, { timeout: 30000 });
  if (!res?.success || !Array.isArray(res.data)) throw new Error(res?.message || 'Product request failed');
  // the server says how long its data stays fresh, at most 6 hours
  const age = Math.min((Number(res.expires_in) || 0) * 1000, MAX_AGE_MS);
  await replaceList(list, source, res.data, Date.now() + age);
  return true;
}

/**
 * Loads a list ("home" or "all") from the API into the database when the saved one is 6 hours old.
 * Returns true when new data was saved. When it fails, the saved data stays.
 */
export const syncProducts = (list, force = false) => {
  const key = `${list}:${force}`;
  if (!running[key]) {
    running[key] = download(list, force).finally(() => { delete running[key]; });
  }
  return running[key];
};

export const readProducts = async (list) => (await readItems(list, source)).map(toProduct);

const fetchDelivery = async () => {
  const res = await api.post('/v1/delivery-charge', { slug: apps_slug });
  if (!res?.success || !res.data) throw new Error(res?.message || 'Delivery charge request failed');
  await saveDelivery(source, res.data, Date.now() + MAX_AGE_MS);
  return res.data;
};

const toSettings = (data) => ({
  insideDhaka: Number(data.inside_dhaka),
  outsideDhaka: Number(data.outside_dhaka),
  defaultArea: data.default_area === 'inside_dhaka' ? 'inside' : 'outside',
  // 0 means that way of paying is not available
  coinRate: Number(data.coin_rate) || 0,
  pointRate: Number(data.point_rate) || 0,
});

/**
 * What checkout needs: delivery charges and how many coins and points make one taka.
 * Money is involved, so the API is asked every time. The answer is saved in the database for when that fails.
 */
export const getCheckoutSettings = async () => {
  let data;
  try {
    data = await fetchDelivery();
  } catch (error) {
    data = (await readDelivery(source))?.data;
    if (!data) throw error;
  }
  return toSettings(data);
};

// The same settings where no money moves (the balance boxes): the saved answer, asked again only when due
export const getSavedCheckoutSettings = async () => {
  const have = (await readDelivery(source))?.data;
  try {
    await runWhenDue('delivery_charge', fetchDelivery, { force: !have });
  } catch (error) {
    if (!have) throw error;
  }
  return toSettings((await readDelivery(source))?.data || have);
};

export const getProductDescription = (sku) => readDescription(sku, source);
