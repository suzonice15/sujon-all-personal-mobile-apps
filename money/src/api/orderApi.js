import { api } from './client';
import { apps_slug } from '../config/url';

// a new reference for each order; sending the same one again can never make a second order
export const newOrderRef = () => {
  const random = () => Math.random().toString(36).slice(2, 10).padEnd(8, '0');
  return `app-${Date.now().toString(36)}-${random()}${random()}`;
};

// the request body for the cart lines and the delivery form
export const buildOrderRequest = ({ deviceId, name, phone, address, note, area, lines, pay }) => ({
  slug: apps_slug,
  device_id: deviceId,
  client_ref: newOrderRef(),
  name,
  phone,
  address,
  note,
  area,
  // the server prices these itself; only what was chosen is sent
  items: lines.map((line) => ({
    sku: line.sku,
    option_ids: line.options
      ? line.options.map((option) => option.id)
      : String(line.id).slice(line.sku.length + 1).split(':').filter(Boolean),
    qty: line.qty,
  })),
  pay_with: pay.points > 0 ? 'point' : pay.coins > 0 ? 'coin' : null,
  coins: pay.coins,
  points: pay.points,
  // if the server's amount differs from what the customer saw, nothing is ordered
  expected_cash: Math.round(pay.payable),
});

const KNOWN = ['rejected', 'price_changed', 'not_created', 'unknown'];

function orderError(error) {
  const status = error?.response?.status;
  let code = error?.response?.data?.code;
  if (!KNOWN.includes(code)) {
    // an answer like "no such page" means nothing was made; no answer or a server error leaves it open
    code = [401, 403, 404, 405, 422, 429].includes(status) ? 'not_created' : 'unknown';
  }
  const message = error?.response?.data?.code
    ? error.response.data.message
    : code === 'not_created'
      ? 'এই মুহূর্তে অর্ডার নেওয়া যাচ্ছে না'
      : 'অর্ডারটি হয়েছে কিনা নিশ্চিত হওয়া যায়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।';
  return Object.assign(new Error(message), { code });
}

// Resolves with the saved order, or throws an error whose `code` is one of KNOWN
export const sendOrder = async (request) => {
  let res;
  try {
    // the server calls Belora while this waits
    res = await api.post('/v1/orders/place', request, { timeout: 90000 });
  } catch (error) {
    throw orderError(error);
  }
  if (!res?.success || !res.data?.invoice_id) throw orderError(null);
  return res.data;
};

// how these orders are on the server now
export const fetchOrderStatuses = async (deviceId, invoices) => {
  const res = await api.post('/v1/orders/status', { slug: apps_slug, device_id: deviceId, invoices }, { timeout: 30000 });
  if (!res?.success || !Array.isArray(res.data)) throw new Error('Bad order status answer');
  return res.data;
};

/**
 * Whether a failed order is certainly not saved, so it can be forgotten.
 * On a later try, "not created" says only that this try made nothing: the first one may have.
 */
export const isSurelyNotPlaced = (code, isRetry) =>
  code === 'rejected' || code === 'price_changed' || (!isRetry && code === 'not_created');
