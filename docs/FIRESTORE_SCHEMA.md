# Firestore Schema & Data Model (Vardhaman Scales)

## Collections

1. `users/{uid}`
   - `uid`, `email`, `name`, `role`, `createdAt`

2. `settings/shop`
   - `shopName`, `gstin`, `phone`, `address`, `upiId`, `serviceNoStart`, `serviceNoLimit`

3. `counters/service` & `counters/sales`
   - `current`: number

4. `customers/{id}`
   - `name`, `mobile`, `address`, `gstin`, `tags`, `notes`, `openingBalance`, `totalBusiness`, `totalDue`, `createdAt`

5. `suppliers/{id}`
   - `name`, `contactPerson`, `mobile`, `address`, `payableBalance`, `createdAt`

6. `products/{id}`
   - `name`, `sku`, `barcode`, `category`, `brand`, `purchasePrice`, `sellingPrice`, `mrp`, `stockQty`, `minStock`, `rack`, `serialTracked`, `active`, `createdAt`, `updatedAt`

7. `purchases/{id}`
   - `supplier`, `invoiceNo`, `date`, `lines`, `totalAmount`, `createdAt`

8. `stockMovements/{id}`
   - `productId`, `productName`, `type`, `qty`, `ref`, `by`, `at`

9. `serials/{id}`
   - `productId`, `serialNo`, `status`, `createdAt`

10. `sales/{id}`
    - `invoiceNo`, `customerName`, `mobile`, `items`, `subtotal`, `discount`, `total`, `paymentMode`, `received`, `balance`, `status`, `createdAt`

11. `payments/{id}`
    - `type`, `party`, `amount`, `mode`, `notes`, `at`

12. `parcels/{id}`
    - `lrNo`, `partner`, `customerName`, `mobile`, `address`, `city`, `pincode`, `status`, `freight`, `codAmount`, `createdAt`, `timeline`

13. `saleReturns/{id}` & `purchaseReturns/{id}` & `parcelReturns/{id}`
    - Return records, reasons, condition, ref, `at`

14. `pendingOrders/{id}`
    - `customerName`, `mobile`, `items`, `qty`, `advancePaid`, `expectedDate`, `priority`, `status`, `createdAt`

15. `serviceTickets/{id}`
    - `serviceNo`, `cycle`, `trackingToken`, `customerName`, `mobile`, `model`, `brand`, `serial`, `problem`, `accessories`, `estimateAmount`, `advancePaid`, `status`, `engineerId`, `parts`, `photos`, `approvalRecorded`, `createdAt`, `updatedAt`
    - Subcollection `timeline/{id}`: `status`, `note`, `amount`, `by`, `createdAt`

16. `publicTracking/{token}`
    - Sanitized copy of ticket.
