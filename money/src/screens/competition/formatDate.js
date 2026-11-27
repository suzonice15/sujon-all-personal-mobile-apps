const MONTHS = ['জানুয়ারি', 'ফেব্রুয়ারি', 'মার্চ', 'এপ্রিল', 'মে', 'জুন', 'জুলাই', 'আগস্ট', 'সেপ্টেম্বর', 'অক্টোবর', 'নভেম্বর', 'ডিসেম্বর'];

// 126 -> "১২৬"
export const toBn = (value) => String(value).replace(/\d/g, (d) => '০১২৩৪৫৬৭৮৯'[d]);

// "2026-11-01" -> "১ নভেম্বর ২০২৬"
export const formatDate = (value) => {
  const [year, month, day] = String(value).slice(0, 10).split('-').map(Number);
  return MONTHS[month - 1] ? toBn(`${day} ${MONTHS[month - 1]} ${year}`) : String(value);
};
