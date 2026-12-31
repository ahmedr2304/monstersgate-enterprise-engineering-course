# Solving SOLID VIOLAION 

## Interface Segregation Principle

 The `interface segregation` principle states:

A client should never be forced to implement an interface that it doesn’t use, or clients shouldn’t be forced to depend on methods they do not use.

## split contracts by their actual clients: ISP

**Before:** 
- `IBookService` exposes nine methods.
- The cart controller needs only `GetBooksAvailableInCart`
- the wishlist controller needs only `GetBooksAvailableInWishlist`
Both still depend on unrelated catalog operations.

**After:** 
- Extract `IBookCatalogService`, `ICartBookReader` and `IWishlistBookReader`
- Each controller requests its role
- `IBookService` inherits all three contracts, so the original `BookDataAccessLayer` can continue implementing the aggregate interface.

**Technique:** 
- Extract Interface, applied as role interfaces. Update controller dependency types and the composition root, the place where the application selects concrete implementations.

**Why:** 
- a cart or wishlist reader does not have to implement or depend on catalog create/update/delete methods. Narrow contracts follow observed client needs, rather than a rule about interface size.




