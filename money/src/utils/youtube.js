// The 11-letter video id of a YouTube link (watch, youtu.be, shorts, embed, live), or ''.
export const youtubeId = (url) => {
  const found = String(url || '').match(
    /^https?:\/\/(?:www\.|m\.)?(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/i,
  );
  return found ? found[1] : '';
};

export const isShort = (url) => /youtube\.com\/shorts\//i.test(String(url || ''));

export const thumbnailOf = (id) => `https://img.youtube.com/vi/${id}/hqdefault.jpg`;
