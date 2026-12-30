# Coliaque.ma — Security Specification (`security_spec.md`)

## 1. Data Invariants

1. **Users (`/users/{userId}`)**:
   - Only the owning verified Google user or an administrator can read/list a profile document (prevents PII leakage of emails).
   - Users can never self-assign `role: "admin"`. `role` is strictly constrained to `"customer"`.
   - `createdAt` is immutable and must equal `request.time` on creation.
2. **Admins (`/admins/{adminUid}`)**:
   - Only verified admins (bootstrapped admin email `darwinedarwine8@gmail.com` with `email_verified == true` OR existing UID in `/admins/{uid}`) can read, list, create, or delete admin records.
   - Regular users can check their own UID document via `get` (`request.auth.uid == adminUid`) so the UI can verify admin status safely without exposing the full allowlist.
3. **Products (`/products/{productId}`)**:
   - Public visitors can read/list only active products (`resource.data.active == true`). Admins can read/list all products.
   - Only verified admins can create, update, or delete products.
   - Strict schema validation (`isValidProduct`) checks keys, types, string lengths, non-negative price/stock, and bounded arrays (`categories <= 10`, `images <= 12`).
4. **Categories (`/categories/{categoryId}`)**:
   - Publicly readable/listable; admin-only writes with strict schema validation.
5. **Recipes (`/recipes/{recipeId}`)**:
   - Publicly readable/listable; admin-only writes with strict schema validation and bounded `ingredients`/`steps`/`relatedProductIds` arrays.
6. **Orders (`/orders/{orderId}`)**:
   - Anyone (guest or signed-in customer) can create a Cash on Delivery order ONLY with initial status `"en_attente"`, valid totals, valid item count (`1..40`), and server timestamp `request.time`.
   - Reading/listing orders is restricted strictly to verified admins or the owning signed-in user (`resource.data.customerUid == request.auth.uid`). Guest PII cannot be scraped.
   - Updating order status or deleting orders is strictly admin-only.
7. **Website Settings (`/website_settings/{docId}`)**:
   - Publicly readable (`main` doc); admin-only writes with strict schema & length limits.

## 2. "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)

1. Unauthenticated write to `/products/evil` (`price: 10`).
2. Signed-in non-admin creating `/admins/{selfUid}` to self-escalate.
3. Non-admin updating `/users/{selfUid}` with `{ "role": "admin" }`.
4. Non-admin attempting `email: "darwinedarwine8@gmail.com"` with `email_verified: false`.
5. Non-admin reading another user's `/users/{otherUid}` PII.
6. Non-admin listing `/orders` to scrape customer addresses and phone numbers.
7. Guest creating an order with `{ "status": "livree" }` (state shortcutting).
8. Guest creating an order with `{ "total": -50 }` (negative price injection).
9. Admin creating a product with an extra ghost field `{ "isVerified": true }`.
10. Admin creating a product with a 5KB document ID (ID poisoning).
11. Non-admin updating `/website_settings/main` to deface the homepage banner.
12. Creating an order with client-forged `createdAt` timestamp not equal to `request.time`.
