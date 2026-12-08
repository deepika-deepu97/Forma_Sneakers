# FORMA Security Specification (Phase 0 TDD)

## Data Invariants
1. User profiles (`/users/{userId}`) contain PII (`email`, `phone`) and may only be read, created, or updated by the verified owner (`request.auth.uid == userId`).
2. User subcollections (`addresses`, `wishlist`, `cart`) derive ownership from `{userId}` (`request.auth.uid == userId`), enforce `isValidId()` on document IDs, and ensure `userId == request.auth.uid` on every write.
3. Orders (`/orders/{orderId}`) must belong to the authenticated creator (`userId == request.auth.uid`), contain bounded line items (`1 <= items.size() <= 25`), valid `isDemoOrder == true`, non-negative pricing totals, and immutable `userId`, `orderNumber`, `createdAt`, `items`, and `total` fields.
4. No unauthenticated or cross-user list/get access is permitted on any user or order collection.

## Dirty Dozen Adversarial Payloads
1. Unauthenticated read on `/users/u1` -> PERMISSION_DENIED
2. Cross-user read on `/users/u2` by `u1` -> PERMISSION_DENIED
3. Unverified email write on `/users/u1` (`email_verified: false`) -> PERMISSION_DENIED
4. Shadow field (`role: "admin"`) injected on `/users/u1` create -> PERMISSION_DENIED
5. Spoofed `uid` (`uid: "u2"`) in `/users/u1` payload -> PERMISSION_DENIED
6. Oversized 1KB ID in `/users/u1/addresses/<longId>` -> PERMISSION_DENIED
7. Forged client timestamp (`createdAt` != `request.time`) on address create -> PERMISSION_DENIED
8. Cross-user `list` query on `/orders` without `where('userId', '==', uid)` -> PERMISSION_DENIED
9. Order create with `items: []` (empty list) or `items.size() > 25` -> PERMISSION_DENIED
10. Order create with `total: -500` or `isDemoOrder: false` -> PERMISSION_DENIED
11. Order update attempting to mutate `total` or `userId` -> PERMISSION_DENIED
12. Cart item quantity poisoned (`quantity: 999` or `quantity: 0`) -> PERMISSION_DENIED
