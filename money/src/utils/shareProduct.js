// The shop's product address with the sharer's referral id on it: https://tablighshop.com/product/2?ref=53
export const affiliateLink = (url, code) => {
  if (!url || !code) return url || '';
  const [address, hash] = String(url).split('#');
  const joined = `${address}${address.includes('?') ? '&' : '?'}ref=${encodeURIComponent(code)}`;
  return hash === undefined ? joined : `${joined}#${hash}`;
};

// what is sent to a friend; the commission is the sharer's business and stays out of it
export const shareMessage = (title, price, link) => `${title}\nমূল্য: ৳${price}\n\nঅর্ডার করতে:\n${link}`;
