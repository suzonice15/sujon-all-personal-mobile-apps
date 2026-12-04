// The history pages, listed on the history page and in the side menu. `tab` is set when a page is in another tab.
const historyMenu = [
  {
    id: 'coin', title: 'কয়েন হিস্টোরি',
    subtitle: 'আপনার অর্জিত কয়েনের বিস্তারিত দেখুন',
    icon: 'monetization-on', color: '#F59E0B', screen: 'CoinHistory',
  },
  {
    id: 'withdraw', title: 'উইথড্র হিস্টোরি',
    subtitle: 'আপনার উত্তোলনের সব রেকর্ড',
    icon: 'account-balance-wallet', color: '#4F46E5', screen: 'WithdrawHistory',
  },
  {
    id: 'point', title: 'পয়েন্ট হিস্টোরি',
    subtitle: 'গল্প পড়ে অর্জিত পয়েন্টের তালিকা',
    icon: 'star', color: '#22C55E', screen: 'PointHistory',
  },
  {
    id: 'referral', title: 'রেফারেল সিস্টেম',
    subtitle: 'রেফারেল কোড, টিম, আয় ও আরও অনেক কিছু',
    icon: 'people-alt', color: '#4F46E5', screen: 'Referral', tab: 'Profile',
  },
  {
    id: 'order', title: 'অর্ডার হিস্টোরি',
    subtitle: 'আপনার অর্ডারের বর্তমান অবস্থা দেখুন',
    icon: 'inventory-2', color: '#EF4444', screen: 'OrderHistory',
  },
  {
    id: 'all-transactions', title: 'সবার পেমেন্ট',
    subtitle: 'সার্ভার থেকে সর্বশেষ ২০০ উইথড্র ও রিচার্জ',
    icon: 'cloud-sync', color: '#6366F1', screen: 'AllTransactionHistory',
  },
];

export default historyMenu;
