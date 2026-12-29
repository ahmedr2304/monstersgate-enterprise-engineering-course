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
   //  add new function calculateSubtotal as applying extract method refactoring technique 
  function calculateSubtotal(items: Item[]): number {
    let subtotal = 0;
    for (const item of items) {
        subtotal += item.price * item.qty;
    }

    return subtotal;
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

        let subtotal = calculateSubtotal(items);
        //extract the discount calculation into a separate method - REFACTORING
      //03- Code smell : magic numbers
      // 04-Code smell : Poor naming
        // discount
        let discount = 0;
        if (customer.type == "regular") {
          if (subtotal > 500) discount = subtotal * 0.02;
        } else if (customer.type == "gold") {
          discount = subtotal * 0.05;
          if (new Date().getFullYear() - customer.joinedYear > 5) discount = discount + subtotal * 0.02;
        } else if (customer.type == "platinum") {
          discount = subtotal * 0.1;
          if (new Date().getFullYear() - customer.joinedYear > 5) discount = discount + subtotal * 0.02;
        } else if (customer.type == "employee") {
          discount = subtotal * 0.3;
        }
        //EXTRACTED COUPON CODE VALIDATION INTO A SEPARATE METHOD - REFACTORING
        // coupon
        if (couponCode != null && couponCode != "") {
          if (couponCode == "WELCOME10" && customer.orders.length == 0) {
            discount = discount + subtotal * 0.1;
          } else if (couponCode == "BLACKFRIDAY" && new Date().getMonth() == 10) {
            discount = discount + 50;
          } else {
            this.log.push("Invalid coupon " + couponCode);
          }
        }

        subtotal = subtotal - discount;
//EXTRACTED SHIPPING CALCULATION INTO A SEPARATE METHOD - REFACTORING
        // shipping
        let shipping = 0;
        if (customer.country == "EG") {
          if (express) {
            shipping = 80;
          } else {
            shipping = 40;
          }
          if (customer.city == "Cairo" || customer.city == "Giza") shipping = shipping - 10;
        } else if (customer.country == "SA" || customer.country == "AE") {
          if (express) shipping = 250;
          else shipping = 150;
        } else {
          if (express) shipping = 400;
          else shipping = 300;
        }

        let weight = 0;
        for (const i of items) {
          if (i.category == "electronics") weight += 2 * i.qty;
          else if (i.category == "books") weight += 0.5 * i.qty;
          else weight += 1 * i.qty;
        }
        if (weight > 10) shipping = shipping + (weight - 10) * 5;

        if (subtotal > 1000 && customer.type != "regular") shipping = 0;

        if (giftWrap) {
          subtotal = subtotal + 25;
        }
        subtotal = subtotal + shipping;
      //EXTRACTED TAX CALCULATION INTO A SEPARATE METHOD - REFACTORING
        // tax
        let tax = 0;
        if (customer.country == "EG") tax = subtotal * 0.14;
        else if (customer.country == "SA") tax = subtotal * 0.15;
        else if (customer.country == "AE") tax = subtotal * 0.05;
        subtotal = subtotal + tax;

        subtotal = Math.round(subtotal * 100) / 100;

        if (!isTest) {
          customer.orders.push({ items: items, total: subtotal, date: new Date() });
          customer.points = customer.points + Math.floor(subtotal / 10);
          if (customer.type == "employee") customer.points = 0; // employees don't earn points
          this.sendEmail(
            customer.email,
            "Order confirmed",
            "Hi " + customer.name + ", your total is " + subtotal + " EGP. Shipping to " +
              customer.street + ", " + customer.city + ", " + customer.zip + ", " + customer.country
          );
          this.log.push("Order processed for " + customer.email + " total=" + subtotal);
        }

        return subtotal;
      } else {
        this.log.push("No items");
        return -1;
      }
    } else {
      this.log.push("No customer");
      return -2;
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