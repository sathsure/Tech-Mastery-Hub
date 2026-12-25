// The guide owns the explanation. Keep scored questions in Interview practice only.
export const courses = {
  map: {
    topics:["HTML","JavaScript","HTTP","REST API","Spring Boot","JPA","SQL","Redis","Kafka"],
    examples:[
      {
        question:"Which part keeps a confirmed booking after a browser restart?",
        choices:["The page's JavaScript memory","The server's database"], correct:1,
        reason:"A durable database record is available on later requests, including from another device."
      },
      {
        question:"How can an API handle retries after a payment timeout?",
        choices:["Use a new key for each retry","Reuse the original purchase key"],correct:1,
        reason:"A server that records the key and result can return the original receipt for a repeated attempt."
      }
    ]
  },
  java: {
    title:"Java essentials", icon:"coffee",
    topics:["JVM","Collections","HashMap","Concurrency","Before and after"],
    examples:[
      {
        question:"Two equal keys with matching hash codes are inserted into a HashMap. How many entries do they create?",
        choices:["One","Two"],correct:0,
        reason:"The second put replaces the value for the existing key."
      },
      {
        question:"Does volatile make a shared counter increment atomic?",
        choices:["Yes","No"],correct:1,
        reason:"Visibility alone cannot keep two increments from overlapping. Use an atomic increment or a lock."
      }
    ]
  },
  spring: {
    title:"Spring Boot essentials", icon:"leaf",
    topics:["Spring Boot","Dependency injection","JPA","Hibernate","Spring Security","Before and after"],
    examples:[
      {
        question:"Which injection style makes a required dependency explicit when constructing a service?",
        choices:["Constructor injection","Field injection"],correct:0,
        reason:"The caller has to provide the dependency when creating the object. A test can pass a fake."
      },
      {
        question:"In Spring's default proxy mode, does calling this.save() apply save's own transaction settings?",
        choices:["Yes","No"],correct:1,
        reason:"A direct call within the object skips its proxy. Any transaction already active can still apply."
      }
    ]
  },
  angular: {
    title:"Angular essentials", icon:"hexagon",
    topics:["TypeScript","Angular signals","HttpClient","RxJS","Before and after"],
    examples:[
      {
        question:"A child component needs to notify its parent about a selection. Which direction fits?",
        choices:["An input from the parent","An output from the child"],correct:1,
        reason:"The child emits an event. The parent decides how to respond."
      },
      {
        question:"Which RxJS operator lets a new search replace the previous one?",
        choices:["switchMap","concatMap"],correct:0,
        reason:"switchMap stops listening to the previous request. concatMap would wait for it to complete."
      }
    ]
  }
};
