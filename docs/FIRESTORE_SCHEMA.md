# Firestore Schema & Data Model (Vardhaman Scales)

## Collections

1. `users/{uid}`
   - `uid`, `email`, `name`, `role` (`owner` | `manager` | `staff` | `engineer`), `createdAt`

2. `settings/shop`
   - `shopName`, `gstin`, `phone`, `address`, `upiId`, `serviceNoStart`, `serviceNoLimit`

3. `counters/service`
   - `current`: number (1 to 1000, cycling)

4. `customers/{id}`
   - `name`, `mobile`, `address`, `gstin`, `tags`, `notes`, `createdAt`

5. `suppliers/{id}`
   - `name`, `contact`, `address`, `gstin`, `productsSupplied`, `payableBalance`

6. `products/{id}`
   - `name`, `sku`, `barcode`, `category`, `brand`, `purchasePrice`, `sellingPrice`, `mrp`, `stockQty`, `minStock`, `rack`, `serialTracked`, `active`, `createdAt`, `updatedAt`

7. `purchases/{id}`
   - `supplier`, `invoiceNo`, `date`, `lines` (array of `{productId, name, qty, purchasePrice, sellingPrice}`), `totalAmount`, `createdAt`

8. `stockMovements/{id}`
   - `productId`, `productName`, `type` (`purchase|sale|return_in|return_out|service_use|adjustment|damage`), `qty`, `ref`, `by`, `at`

9. `serials/{id}`
   - `productId`, `serialNo`, `status` (`in_stock|sold|service|returned|damaged`), `createdAt`

10. `serviceTickets/{id}`
    - `serviceNo`, `cycle`, `trackingToken`, `customerName`, `mobile`, `model`, `brand`, `serial`, `problem`, `accessories`, `estimateAmount`, `advancePaid`, `status`, `engineerId`, `parts`, `photos`, `approvalRecorded`, `createdAt`, `updatedAt`
    - Subcollection `timeline/{id}`: `status`, `note`, `amount`, `by`, `createdAt`

11. `publicTracking/{token}`
    - Sanitized copy of ticket for unauthenticated public status check.

12. `sales/{id}`
    - `invoiceNo`, `customerId`, `items`, `subtotal`, `tax`, `discount`, `total`, `paymentMode`, `createdAt`, `createdBy`

13. `parcels/{id}`
    - `lrNo`, `partner`, `customerName`, `mobile`, `address`, `status`, `freight`, `codAmount`, `createdAt`
