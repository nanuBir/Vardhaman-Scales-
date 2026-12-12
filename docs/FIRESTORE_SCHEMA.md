# Firestore Schema & Data Model (Vardhaman Scales)

## Collections

1. `users/{uid}`
   - `uid`: string (Firebase Auth UID)
   - `email`: string
   - `name`: string
   - `role`: string (`owner` | `manager` | `staff` | `engineer`)
   - `createdAt`: timestamp

2. `settings/shop`
   - `shopName`, `gstin`, `phone`, `address`, `upiId`, `serviceNoStart`, `serviceNoLimit`

3. `counters/service`
   - `current`: number (1 to 1000, cycling)

4. `customers/{id}`
   - `name`, `mobile`, `address`, `gstin`, `tags`, `notes`, `createdAt`

5. `suppliers/{id}`
   - `name`, `contact`, `address`, `gstin`, `productsSupplied`, `payableBalance`

6. `products/{id}`
   - `name`, `sku`, `barcode`, `category`, `brand`, `purchasePrice`, `sellingPrice`, `mrp`, `stockQty`, `minStock`, `serialTracked`

7. `stockMovements/{id}`
   - `productId`, `type` (`purchase|sale|service_use|adjustment`), `qty`, `ref`, `by`, `createdAt`

8. `serviceTickets/{id}`
   - `serviceNo`, `cycle`, `trackingToken`, `customerName`, `mobile`, `model`, `brand`, `serial`, `problem`, `accessories`, `estimateAmount`, `advancePaid`, `status`, `engineerId`, `parts`, `photos`, `approvalRecorded`, `createdAt`, `updatedAt`
   - Subcollection `timeline/{id}`: `status`, `note`, `amount`, `by`, `createdAt`

9. `publicTracking/{token}`
   - Sanitized copy of ticket for unauthenticated public status check.

10. `sales/{id}`
    - `invoiceNo`, `customerId`, `items`, `subtotal`, `tax`, `discount`, `total`, `paymentMode`, `createdAt`, `createdBy`

11. `parcels/{id}`
    - `lrNo`, `partner`, `customerName`, `mobile`, `address`, `status`, `freight`, `codAmount`, `createdAt`
