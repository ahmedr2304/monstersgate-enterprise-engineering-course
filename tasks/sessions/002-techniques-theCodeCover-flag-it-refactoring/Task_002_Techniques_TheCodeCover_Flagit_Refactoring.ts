// ============================================================================
//  LEGACY CHECKOUT MODULE
//  This code is running in production and customers are paying through it.
//  TASK: Refactor it. Behavior (including outputs and side effects) must not change.
//  If you think something is a BUG, do NOT silently fix it. Flag it.
// ============================================================================

type Item = {
  sku: string;
  name: string;
  price: number;
  qty: number;
  category: string; // "electronics" | "books" | "other"
};

export class Customer {
  public name: string;
  public type: string; // "regular" | "gold" | "platinum" | "employee"
  public email: string;
  public street: string;
  public city: string;
  public country: string;
  public zip: string;
  public joinedYear: number;
  public orders: any[] = [];
  public points: number = 0;
//05- code smell : long paramter list && Data Class
  constructor(
    name: string,
    type: string,
    email: string,
    street: string,
    city: string,
    country: string,
    zip: string,
    joinedYear: number
  ) {
    this.name = name;
    this.type = type;
    this.email = email;
    this.street = street;
    this.city = city;
    this.country = country;
    this.zip = zip;
    this.joinedYear = joinedYear;
  }
}
// Replace Magic Numbers
// const Discounts 
const REGULAR_DISCOUNT_THRESHOLD = 500;
const REGULAR_DISCOUNT_RATE = 0.02;
const GOLD_DISCOUNT_RATE = 0.05;
const PLATINUM_DISCOUNT_RATE = 0.1;
const EMPLOYEE_DISCOUNT_RATE = 0.3;
const LOYALTY_YEARS_THRESHOLD = 5;
const LOYALTY_DISCOUNT_RATE = 0.02;
const WELCOME_DISCOUNT_RATE = 0.1;
const BLACK_FRIDAY_DISCOUNT = 50;
//coupon code validation
const NOVEMBER_MONTH_INDEX = 10;

// Shipping consts
const EGYPT_STANDARD_SHIPPING = 40;
const EGYPT_EXPRESS_SHIPPING = 80;
const CAIRO_GIZA_SHIPPING_REDUCTION = 10;
const GULF_STANDARD_SHIPPING = 150;
const GULF_EXPRESS_SHIPPING = 250;
const OTHER_STANDARD_SHIPPING = 300;
const OTHER_EXPRESS_SHIPPING = 400;
//Weight Consts
const ELECTRONICS_UNIT_WEIGHT = 2;
const BOOK_UNIT_WEIGHT = 0.5;
const OTHER_UNIT_WEIGHT = 1;
const WEIGHT_THRESHOLD = 10;
const EXCESS_WEIGHT_CHARGE = 5;
const FREE_SHIPPING_THRESHOLD = 1000;
const GIFT_WRAP_CHARGE = 25;

const EGYPT_VAT_PERCENTAGE = 14;
const SAUDI_VAT_PERCENTAGE = 15;
const UAE_VAT_PERCENTAGE = 5;
const PERCENTAGE_SCALE = 100;
const MONEY_PRECISION = 100;
const POINTS_DIVISOR = 10;

//
const NO_ITEMS = -1;
const NO_CUSTOMER = -2;
   //  add new function calculateSubtotal as applying extract method refactoring technique 
  function calculateSubtotal(items: Item[]): number {
    let subtotal = 0;
    for (const item of items) {
        subtotal += item.price * item.qty;
    }

    return subtotal;
  }
  //  add new function calculateCustomerDiscount as applying extract method refactoring technique
function calculateCustomerDiscount(customer: Customer, subtotal: number):number{
  let discount = 0;
        if (customer.type == "regular") {
          if (subtotal > REGULAR_DISCOUNT_THRESHOLD) discount = subtotal * REGULAR_DISCOUNT_RATE;
        } else if (customer.type == "gold") {
          discount = subtotal * GOLD_DISCOUNT_RATE;
          if (new Date().getFullYear() - customer.joinedYear > LOYALTY_YEARS_THRESHOLD) discount = discount + subtotal * LOYALTY_DISCOUNT_RATE;
        } else if (customer.type == "platinum") {
          discount = subtotal * PLATINUM_DISCOUNT_RATE;
          if (new Date().getFullYear() - customer.joinedYear > LOYALTY_YEARS_THRESHOLD) discount = discount + subtotal * LOYALTY_DISCOUNT_RATE;
        } else if (customer.type == "employee") {
          discount = subtotal * EMPLOYEE_DISCOUNT_RATE;
        }
        return discount;
}
// add new function evaluateCoupon as applying extract method refactoring technique
function evaluateCoupon(
  customer: Customer,
  couponCode: string,
  subtotal: number,
  customerDiscount: number
): { discount: number; invalid: boolean } {
  if (couponCode != null && couponCode != "") {
    if (couponCode == "WELCOME10" && customer.orders.length == 0) {
      return { discount: customerDiscount + subtotal * WELCOME_DISCOUNT_RATE, invalid: false };
    } else if (couponCode == "BLACKFRIDAY" && new Date().getMonth() == NOVEMBER_MONTH_INDEX) {
      return { discount: customerDiscount + BLACK_FRIDAY_DISCOUNT, invalid: false };
    } else {
      return { discount: customerDiscount, invalid: true };
    }
  }
  return { discount: customerDiscount, invalid: false };
}
//Extract Method / Decompose Conditional
// add new function calculateBaseShipping as applying extract method refactoring technique
function calculateBaseShipping(customer: Customer, express: boolean): number {
  let shipping = 0;
  if (customer.country == "EG") {
    shipping = express ? EGYPT_EXPRESS_SHIPPING : EGYPT_STANDARD_SHIPPING;
    if (customer.city == "Cairo" || customer.city == "Giza") {
      shipping = shipping - CAIRO_GIZA_SHIPPING_REDUCTION;
    }
  } else if (customer.country == "SA" || customer.country == "AE") {
    shipping = express ? GULF_EXPRESS_SHIPPING : GULF_STANDARD_SHIPPING;
  } else {
    shipping = express ? OTHER_EXPRESS_SHIPPING : OTHER_STANDARD_SHIPPING;
  }
  return shipping;
}
// add new function calculateWeight as applying extract method refactoring technique
function calculateWeight(items: Item[]): number {
  let weight = 0;
  for (const item of items) {
    if (item.category == "electronics") weight += ELECTRONICS_UNIT_WEIGHT * item.qty;
    else if (item.category == "books") weight += BOOK_UNIT_WEIGHT * item.qty;
    else weight += OTHER_UNIT_WEIGHT * item.qty;
  }
  return weight;
}
// add new function isEligibleForFreeShipping as applying extract method refactoring technique

function isEligibleForFreeShipping(customer: Customer, discountedTotal: number): boolean {
  return discountedTotal > FREE_SHIPPING_THRESHOLD && customer.type != "regular";
}
// add new function calculateShipping as applying extract method refactoring technique
function calculateShipping(
  customer: Customer,
  items: Item[],
  express: boolean,
  discountedTotal: number
): number
{
    
         let shipping = calculateBaseShipping(customer, express);
       ///REmoved this code as it is refactored into a separate method calculateBaseShipping
        // if (customer.country == "EG") {
        //   if (express) {
        //     shipping = EGYPT_EXPRESS_SHIPPING;
        //   } else {
        //     shipping = EGYPT_STANDARD_SHIPPING;
        //   }
        //   if (customer.city == "Cairo" || customer.city == "Giza") shipping = shipping - CAIRO_GIZA_SHIPPING_REDUCTION;
        // } else if (customer.country == "SA" || customer.country == "AE") {
        //   if (express) shipping = GULF_EXPRESS_SHIPPING;
        //   else shipping = GULF_STANDARD_SHIPPING;
        // } else {
        //   if (express) shipping = OTHER_EXPRESS_SHIPPING;
        //   else shipping = OTHER_STANDARD_SHIPPING;
        // }

        //let weight = 0;
        // moved this code as it is refactored into a separate method calculateWeight
        const weight = calculateWeight(items);
        // for (const i of items) {
        //   if (i.category == "electronics") weight += ELECTRONICS_UNIT_WEIGHT * i.qty;
        //   else if (i.category == "books") weight += BOOK_UNIT_WEIGHT * i.qty;
        //   else weight += OTHER_UNIT_WEIGHT * i.qty;
        // }

        if (weight > WEIGHT_THRESHOLD) shipping = shipping + (weight - WEIGHT_THRESHOLD) * EXCESS_WEIGHT_CHARGE;
        if (isEligibleForFreeShipping(customer, discountedTotal)) shipping = 0;
        return shipping;

}
// add new function calculateTax as applying extract method refactoring technique
function calculateTax(customer: Customer, taxableTotal: number): number 
{
      let tax = 0;
        if (customer.country == "EG") tax = taxableTotal * (EGYPT_VAT_PERCENTAGE / PERCENTAGE_SCALE);
        else if (customer.country == "SA") tax = taxableTotal * (SAUDI_VAT_PERCENTAGE / PERCENTAGE_SCALE);
        else if (customer.country == "AE") tax = taxableTotal * (UAE_VAT_PERCENTAGE / PERCENTAGE_SCALE);
        return tax;
}
//add new function roundMoney as applying extract method refactoring technique
function roundMoney(total: number): number {
  return Math.round(total * MONEY_PRECISION) / MONEY_PRECISION;
}
//add new function formatAddress as applying extract method refactoring technique and Shared formatting
function formatAddress(customer: Customer): string {
  return customer.street + ", " + customer.city + ", " + customer.zip + ", " + customer.country;
}
//add new function completeOrder as applying extract method refactoring technique 
function completeOrder(
  processor: OrderProcessor, customer: Customer, items: Item[], total: number
): void {
  customer.orders.push({ items: items, total: total, date: new Date() });
  customer.points = customer.points + Math.floor(total / POINTS_DIVISOR);
  if (customer.type == "employee") customer.points = 0;

  processor.sendEmail(
    customer.email,
    "Order confirmed",
    "Hi " + customer.name + ", your total is " + total + " EGP. Shipping to " +
      formatAddress(customer)
  );
  processor.log.push("Order processed for " + customer.email + " total=" + total);
}
//add new function getVatPercentage as applying extract method refactoring technique and Extract Method
 
function getVatPercentage(customer: Customer): number {
  if (customer.country == "EG") return EGYPT_VAT_PERCENTAGE;
  if (customer.country == "SA") return SAUDI_VAT_PERCENTAGE;
  if (customer.country == "AE") return UAE_VAT_PERCENTAGE;
  return 0;
}


export class OrderProcessor {
  public log: string[] = [];
//01- code smell : long menthod
//05- code smell : long paramter list
  process(
    customer: Customer | null,
    items: Item[],
    couponCode: string,
    express: boolean,
    giftWrap: boolean,
    isTest: boolean
  ): number 
  {
    //02- Code smell : Deeply nested code

  // Replace Nested Conditional
   if (customer == null)
    {
      this.log.push("No customer");
      return NO_CUSTOMER;
    }
// Replace Nested Conditional
    if(items.length == 0)
      {
        this.log.push("No items");
        return NO_ITEMS;        
      }

    
        let subtotal = calculateSubtotal(items);
        //extract the discount calculation into a separate method - REFACTORING
      //03- Code smell : magic numbers
      // 04-Code smell : Poor naming
        
      // discount
      let  customerDiscount = calculateCustomerDiscount(customer, subtotal);

   // Removed this code as it is refactored into a separate method calculateCustomerDiscount
        // let discount = 0;  
        // if (customer.type == "regular") {
        //   if (subtotal > REGULAR_DISCOUNT_THRESHOLD) discount = subtotal * REGULAR_DISCOUNT_RATE;
        // } else if (customer.type == "gold") {
        //   discount = subtotal * GOLD_DISCOUNT_RATE;
        //   if (new Date().getFullYear() - customer.joinedYear > LOYALTY_YEARS_THRESHOLD) discount = discount + subtotal * LOYALTY_DISCOUNT_RATE;
        // } else if (customer.type == "platinum") {
        //   discount = subtotal * PLATINUM_DISCOUNT_RATE;
        //   if (new Date().getFullYear() - customer.joinedYear > LOYALTY_YEARS_THRESHOLD) discount = discount + subtotal * LOYALTY_DISCOUNT_RATE;
        // } else if (customer.type == "employee") {
        //   discount = subtotal * EMPLOYEE_DISCOUNT_RATE;
        // }


        //EXTRACTED COUPON CODE VALIDATION INTO A SEPARATE METHOD - REFACTORING
        // coupon
        const couponEvaluation = evaluateCoupon(customer, couponCode, subtotal, customerDiscount);
        if (couponEvaluation.invalid) this.log.push("Invalid coupon " + couponCode);

   ///Removed this code as it is refactored into a separate method  evaluateCoupon
        // if (couponCode != null && couponCode != "") {
        //   if (couponCode == "WELCOME10" && customer.orders.length == 0) {
        //     customerDiscount = customerDiscount + subtotal * WELCOME_DISCOUNT_RATE;
        //   } else if (couponCode == "BLACKFRIDAY" && new Date().getMonth() == NOVEMBER_MONTH_INDEX) {
        //     customerDiscount = customerDiscount + BLACK_FRIDAY_DISCOUNT;
        //   } else {
        //     this.log.push("Invalid coupon " + couponCode);
        //   }
        // }

       let discountedTotal = subtotal - couponEvaluation.discount;

//EXTRACTED SHIPPING CALCULATION INTO A SEPARATE METHOD - REFACTORING
        // shipping
        let shipping = calculateShipping(customer, items, express, discountedTotal);
 /// Removed this code as it is refactored into a separate method calculateShipping
        // if (customer.country == "EG") {
        //   if (express) {
        //     shipping = EGYPT_EXPRESS_SHIPPING;
        //   } else {
        //     shipping = EGYPT_STANDARD_SHIPPING;
        //   }
        //   if (customer.city == "Cairo" || customer.city == "Giza") shipping = shipping - CAIRO_GIZA_SHIPPING_REDUCTION;
        // } else if (customer.country == "SA" || customer.country == "AE") {
        //   if (express) shipping = GULF_EXPRESS_SHIPPING;
        //   else shipping = GULF_STANDARD_SHIPPING;
        // } else {
        //   if (express) shipping = OTHER_EXPRESS_SHIPPING;
        //   else shipping = OTHER_STANDARD_SHIPPING;
        // }

      //   let weight = 0;
      //   // 
      //   weight = calculateWeight(items);
      //   // for (const i of items) {
      //   //   if (i.category == "electronics") weight += ELECTRONICS_UNIT_WEIGHT * i.qty;
      //   //   else if (i.category == "books") weight += BOOK_UNIT_WEIGHT * i.qty;
      //   //   else weight += OTHER_UNIT_WEIGHT * i.qty;
      //   // }


      //   if (weight > WEIGHT_THRESHOLD) shipping = shipping + (weight - WEIGHT_THRESHOLD) * EXCESS_WEIGHT_CHARGE;
      // //EXTRACTED FREE SHIPPING ELIGIBILITY CHECK INTO A SEPARATE METHOD
      //   if (isEligibleForFreeShipping(customer, discountedTotal)) shipping = 0;
      //  if (discountedTotal > FREE_SHIPPING_THRESHOLD && customer.type != "regular") shipping = 0;

     // set new variable taxableTotal to calculate the total amount before tax to avoid code duplication
      let taxableTotal = discountedTotal;
        if (giftWrap) {
          taxableTotal = taxableTotal + GIFT_WRAP_CHARGE;
        }
        taxableTotal = taxableTotal + shipping;



      //EXTRACTED TAX CALCULATION INTO A SEPARATE METHOD - REFACTORING
        // tax
        const tax = calculateTax(customer, taxableTotal);

        // if (customer.country == "EG") tax = taxableTotal * (EGYPT_VAT_PERCENTAGE / PERCENTAGE_SCALE);
        // else if (customer.country == "SA") tax = taxableTotal * (SAUDI_VAT_PERCENTAGE / PERCENTAGE_SCALE);
        // else if (customer.country == "AE") tax = taxableTotal * (UAE_VAT_PERCENTAGE / PERCENTAGE_SCALE);
        subtotal = taxableTotal + tax;

        //subtotal = Math.round(subtotal * MONEY_PRECISION) / MONEY_PRECISION;
        const total = roundMoney(subtotal);
        if (!isTest) {
           completeOrder(this, customer, items, total);
          // customer.orders.push({ items: items, total: total, date: new Date() });
          // customer.points = customer.points + Math.floor(total / POINTS_DIVISOR);
          // if (customer.type == "employee") customer.points = 0; // employees don't earn points
          // this.sendEmail(
          //   customer.email,
          //   "Order confirmed",
          //   "Hi " + customer.name + ", your total is " + total + " EGP. Shipping to " +
          //    formatAddress(customer)
          //   //  customer.street + ", " + customer.city + ", " + customer.zip + ", " + customer.country
          // );
          // this.log.push("Order processed for " + customer.email + " total=" + total);
        }

        return total;
       
    
    
 


  }
// seprate in another class to acheive single responsibility principle


  printInvoice(customer: Customer, items: Item[], total: number): string {
    let out = "INVOICE\n";
    out += customer.name + "\n";
    out += formatAddress(customer) + "\n";
    out += "----------------\n";
    let subtotal = 0;
    for (const item of items) {
      out += item.name + " x" + item.qty + " = " + item.price * item.qty + "\n";
      subtotal = subtotal + item.price * item.qty;
    }
    out += "Subtotal: " + subtotal + "\n";

    // let tax = 0;
    // if (customer.country == "EG") tax = EGYPT_VAT_PERCENTAGE;
    // else if (customer.country == "SA") tax = SAUDI_VAT_PERCENTAGE;
    // else if (customer.country == "AE") tax = UAE_VAT_PERCENTAGE;
    
    out += "VAT: " + getVatPercentage(customer) + "%\n";
    out += "TOTAL: " + total + " EGP\n";
    return out;
  }
// seprate in another class to acheive single responsibility principle
  sendEmail(to: string, subject: string, body: string): void {
    console.log("EMAIL to=" + to + " subject=" + subject + " body=" + body);
  }
}