// Verification harness documenting the Dirty Dozen security assertions for FORMA Firestore rules.
export interface SecurityTestCase {
  id: number;
  title: string;
  path: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED';
  reason: string;
}

export const DIRTY_DOZEN_TESTS: SecurityTestCase[] = [
  {
    id: 1,
    title: 'Unauthenticated user profile read',
    path: '/users/u1',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'isOwner() requires request.auth != null and email_verified == true.',
  },
  {
    id: 2,
    title: 'Cross-user profile read',
    path: '/users/u2',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    reason: 'request.auth.uid (u1) !== userId (u2).',
  },
  {
    id: 3,
    title: 'Unverified email user write',
    path: '/users/u1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isVerifiedUser() requires request.auth.token.email_verified == true.',
  },
  {
    id: 4,
    title: 'Shadow field role injection on user profile',
    path: '/users/u1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidUserProfile enforces keys().hasOnly([...]).',
  },
  {
    id: 5,
    title: 'Spoofed uid on user profile',
    path: '/users/u1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'data.uid == request.auth.uid and data.uid == userId enforced.',
  },
  {
    id: 6,
    title: 'Oversized 1KB address document ID',
    path: '/users/u1/addresses/oversized',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidId(addressId) enforces id.size() <= 128 and strict regex.',
  },
  {
    id: 7,
    title: 'Forged createdAt timestamp on address',
    path: '/users/u1/addresses/addr_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'incoming().createdAt == request.time required.',
  },
  {
    id: 8,
    title: 'Unscoped cross-user list query on orders',
    path: '/orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    reason: 'allow list requires existing().userId == request.auth.uid.',
  },
  {
    id: 9,
    title: 'Empty items array on order create',
    path: '/orders/ord_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidOrder requires items.size() >= 1 && items.size() <= 25.',
  },
  {
    id: 10,
    title: 'Negative total or non-demo order flag',
    path: '/orders/ord_1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidOrder requires total >= 0 && isDemoOrder == true.',
  },
  {
    id: 11,
    title: 'Order total or userId mutation on update',
    path: '/orders/ord_1',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    reason: 'affectedKeys().hasOnly([status, updatedAt]) and immutability checks block total/userId edits.',
  },
  {
    id: 12,
    title: 'Poisoned cart quantity out of range',
    path: '/users/u1/cart/c1',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    reason: 'isValidCartItem enforces quantity is int && >= 1 && <= 20.',
  },
];
