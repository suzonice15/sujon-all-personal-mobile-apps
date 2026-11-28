// the groups the server puts an order in
export const orderStates = {
  processing: { label: 'প্রক্রিয়াধীন', color: '#6366F1', bg: '#EEF2FF', icon: 'sync' },
  courier: { label: 'কুরিয়ারে', color: '#F59E0B', bg: '#FEF3C7', icon: 'local-shipping' },
  delivered: { label: 'ডেলিভারি', color: '#059669', bg: '#D1FAE5', icon: 'check-circle' },
  returned: { label: 'রিটার্ন', color: '#EF4444', bg: '#FEE2E2', icon: 'assignment-return' },
  cancelled: { label: 'বাতিল', color: '#6B7280', bg: '#F3F4F6', icon: 'cancel' },
};

export const stateOf = (order) => orderStates[order.state] || orderStates.processing;
