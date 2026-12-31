export const model={
 state:`class MenuItem {
  private final String name;
  private final int cents;
  protected final int quantity;

  MenuItem(String name, int cents, int quantity) {
    if (cents < 0 || quantity < 1)
      throw new IllegalArgumentException();
    this.name = name;
    this.cents = cents;
    this.quantity = quantity;
  }

  public int calculatePrice() {
    return cents * quantity;
  }
}`,
 inherit:`class Burger extends MenuItem {
  private final boolean cheese;
  Burger(boolean cheese) {
    super("Burger", 700, 1);
    this.cheese = cheese;
  }
  @Override public int calculatePrice() {
    return super.calculatePrice() + (cheese ? 100 : 0);
  }
}`,
 override:`class Pizza extends MenuItem {
  private final int toppings;
  Pizza() { this(false, 1); }
  Pizza(boolean large, int toppings) {
    super("Pizza", large ? 1200 : 900, 1);
    if (toppings < 0) throw new IllegalArgumentException();
    this.toppings = toppings;
  }
  @Override public int calculatePrice() {
    return super.calculatePrice() + 150 * toppings;
  }
}`,
 overload:`class Coke extends MenuItem {
  Coke(int quantity) {
    super("Coke", 200, quantity);
  }
  public int calculatePrice(double discount) {
    if (!(discount >= 0 && discount <= 1))
      throw new IllegalArgumentException();
    return (int) Math.round(calculatePrice() * (1 - discount));
  }
}`,
 combo:`class Combo {
  private final Pizza pizza;
  private final Coke drinks;
  Combo(boolean large, int toppings, int quantity) {
    pizza = new Pizza(large, toppings);
    drinks = new Coke(quantity);
  }
  int total(double discount) {
    return pizza.calculatePrice()
         + drinks.calculatePrice(discount);
  }
}`,
 abstract:`interface Payment {
  String pay(int cents);
}`,
 contract:`class Upi implements Payment {
  public String pay(int cents) { return "UPI requested"; }
}
class Card implements Payment {
  public String pay(int cents) { return "Card requested"; }
}
class Cash implements Payment {
  public String pay(int cents) { return "Due on delivery"; }
}`
};
const chapters=[
 ["state","Encapsulation · Protect the price","A menu item keeps its price private and checks the value when it is created. A negative price would reduce the bill. We store whole cents and reject invalid orders before calculating totals.","Can we remove private?","The field becomes package-visible. final still prevents reassignment. A writable field would let code in the package bypass a setter’s checks.","Encapsulation protects a rule. Adding unrestricted setters can defeat it."],
 ["abstract","Abstraction · One way to pay","The checkout needs one operation to start payment. A provider can handle bank communication behind that operation. Our example returns simulated statuses only.","Do we need an abstract class?","No. An interface can express the operation without exposing the implementation.","Keep provider-specific work outside checkout."],
 ["inherit","Inheritance · Build the menu","A Burger is a MenuItem. The constructor calls super to reuse the price and quantity checks. One burger costs 700 cents. Cheese adds 100.","Can a constructor be overridden?","No. Constructors are not inherited. Each subclass initializes its parent using a constructor call.","Use inheritance when the child can stand in for its parent."],
 ["override","Overriding · Charge for toppings","A Pizza has the same no-argument method as MenuItem. It calls the parent method for the base amount, then adds 150 cents per topping. A regular pizza with one topping costs 1,050 cents.","What if Pizza omits the override?","It inherits the base calculation. The program compiles but forgets the topping charge.","@Override catches signature mistakes. Test the amount too."],
 ["dispatch","Polymorphism · Follow the call","The declared type tells the compiler which operations are legal. The actual object determines which override runs. Watch a reference point to a Pizza, then follow the price back.","Can static methods be overridden?","No. A same-signature static method in a subclass hides the inherited one. The compile-time type determines the static call.","Runtime dispatch applies to overridable instance methods."],
 ["overload","Overloading · Discount the drinks","Coke inherits calculatePrice() and adds a version with a discount parameter. The compiler chooses the signature from the declared types and arguments. Two drinks with 25% off cost 300 cents.","Could the return type alone distinguish these methods?","No. A call can discard its result, so Java requires a different parameter list for overloads.","Overloading chooses a signature at compile time. Overriding chooses an implementation at runtime."],
 ["combo","Composition · Bundle a meal","A Combo has a Pizza and a Coke line. It creates and owns both. A regular pizza with one topping and two drinks at 25% off costs 1,350 cents. Only the drinks are discounted.","Could Combo extend Pizza?","That would promise a combo can stand in for a pizza. The bundle also owns drinks, so a separate object models it better.","Use composition for owned parts. Aggregation links independently managed parts, such as dishes shared by several menus."],
 ["contract","Interfaces · Choose a payment","Checkout can use any Payment. Select the implementation at runtime and pass the total to pay. A new provider can implement this contract without changing the calculation.","Can unrelated classes be polymorphic?","Yes. Upi, Card and Cash all implement Payment without extending a shared payment class.","Depend on the contract so checkout can change providers."],
 ["order","Connecting the dots · Place an order","Choose the order, inspect its relationships and follow the total into checkout. All amounts are in cents. This is a local simulation with no bank calls.","Are these eight concepts all OOP pillars?","The four conventional pillars are encapsulation, abstraction, inheritance and polymorphism.","Overloading, overriding and interfaces are Java mechanisms. Composition is a design technique."]
];
export const calls={
 dispatch:'MenuItem item = new Pizza();\nSystem.out.println(item.calculatePrice());',
 order:`Combo meal = new Combo(false, 1, 2);
int total = meal.total(0.25);
String choice = "UPI";
Payment payment = switch (choice) {
  case "UPI" -> new Upi();
  case "Card" -> new Card();
  case "Cash" -> new Cash();
  default -> throw new IllegalArgumentException();
};
System.out.println(total);
System.out.println(payment.pay(total));`
};
export const javaSource=Object.values(model).join("\n\n")+"\n\nclass Checkout {\n  public static void main(String[] args) {\n    "+(calls.dispatch+"\n"+calls.order).replaceAll("\n","\n    ")+"\n  }\n}";
export const foodPages=chapters.map(([oop,name,text,question,result,rule],i)=>({
 oop,name,level:i<4?1:2,group:"Java OOP · Food orders",text,question,result,rule
}));
