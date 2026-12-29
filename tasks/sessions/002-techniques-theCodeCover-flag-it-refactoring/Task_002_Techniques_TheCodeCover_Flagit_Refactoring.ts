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
 

    if (customer != null) {
    if (items.length > 0) {

        let total = calculateSubtotal(items);
        //extract the discount calculation into a separate method - REFACTORING
      //03- Code smell : magic numbers
      // 04-Code smell : Poor naming
        // discount
        let d = 0;
        if (customer.type == "regular") {
          if (total > 500) d = total * 0.02;
        } else if (customer.type == "gold") {
          d = total * 0.05;
          if (new Date().getFullYear() - customer.joinedYear > 5) d = d + total * 0.02;
        } else if (customer.type == "platinum") {
          d = total * 0.1;
          if (new Date().getFullYear() - customer.joinedYear > 5) d = d + total * 0.02;
        } else if (customer.type == "employee") {
          d = total * 0.3;
        }
        //EXTRACTED COUPON CODE VALIDATION INTO A SEPARATE METHOD - REFACTORING
        // coupon
        if (couponCode != null && couponCode != "") {
          if (couponCode == "WELCOME10" && customer.orders.length == 0) {
            d = d + total * 0.1;
          } else if (couponCode == "BLACKFRIDAY" && new Date().getMonth() == 10) {
            d = d + 50;
          } else {
            this.log.push("Invalid coupon " + couponCode);
          }
        }

        total = total - d;
//EXTRACTED SHIPPING CALCULATION INTO A SEPARATE METHOD - REFACTORING
        // shipping
        let s = 0;
        if (customer.country == "EG") {
          if (express) {
            s = 80;
          } else {
            s = 40;
          }
          if (customer.city == "Cairo" || customer.city == "Giza") s = s - 10;
        } else if (customer.country == "SA" || customer.country == "AE") {
          if (express) s = 250;
          else s = 150;
        } else {
          if (express) s = 400;
          else s = 300;
        }

        let w = 0;
        for (const i of items) {
          if (i.category == "electronics") w += 2 * i.qty;
          else if (i.category == "books") w += 0.5 * i.qty;
          else w += 1 * i.qty;
        }
        if (w > 10) s = s + (w - 10) * 5;

        if (total > 1000 && customer.type != "regular") s = 0;

        if (giftWrap) {
          total = total + 25;
        }
        total = total + s;
      //EXTRACTED TAX CALCULATION INTO A SEPARATE METHOD - REFACTORING
        // tax
        let tax = 0;
        if (customer.country == "EG") tax = total * 0.14;
        else if (customer.country == "SA") tax = total * 0.15;
        else if (customer.country == "AE") tax = total * 0.05;
        total = total + tax;

        total = Math.round(total * 100) / 100;

        if (!isTest) {
          customer.orders.push({ items: items, total: total, date: new Date() });
          customer.points = customer.points + Math.floor(total / 10);
          if (customer.type == "employee") customer.points = 0; // employees don't earn points
          this.sendEmail(
            customer.email,
            "Order confirmed",
            "Hi " + customer.name + ", your total is " + total + " EGP. Shipping to " +
              customer.street + ", " + customer.city + ", " + customer.zip + ", " + customer.country
          );
          this.log.push("Order processed for " + customer.email + " total=" + total);
        }

        return total;
      } else {
        this.log.push("No items");
        return -1;
      }
    } else {
      this.log.push("No customer");
      return -2;
    }
    //  add new function calculateSubtotal as applying extract method refactoring technique 
  function calculateSubtotal(items: Item[]): number {
    let subtotal = 0;
    for (const item of items) {
        subtotal += item.price * item.qty;
    }

    return subtotal;
     }


  }
// seprate in another class to acheive single responsibility principle


  printInvoice(customer: Customer, items: Item[], total: number): string {
    let out = "INVOICE\n";
    out += customer.name + "\n";
    out += customer.street + ", " + customer.city + ", " + customer.zip + ", " + customer.country + "\n";
    out += "----------------\n";
    let sub = 0;
    for (const i of items) {
      out += i.name + " x" + i.qty + " = " + i.price * i.qty + "\n";
      sub = sub + i.price * i.qty;
    }
    out += "Subtotal: " + sub + "\n";
    let tax = 0;
    if (customer.country == "EG") tax = 14;
    else if (customer.country == "SA") tax = 15;
    else if (customer.country == "AE") tax = 5;
    out += "VAT: " + tax + "%\n";
    out += "TOTAL: " + total + " EGP\n";
    return out;
  }
// seprate in another class to acheive single responsibility principle
  sendEmail(to: string, subject: string, body: string): void {
    console.log("EMAIL to=" + to + " subject=" + subject + " body=" + body);
  }
}