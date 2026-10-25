// Question bank for the quiz. Every question has exactly these 7 fields.
const QUESTIONS = [
  {
    topic: "Fundamental definitions",
    difficulty: "easy",
    question: "You pay your tuition fee online and the power goes out right after the charge and before you are assigned your place. Which property guarantees you do not lose your money?",
    options: ["Consistency", "Durability", "Atomicity", "Isolation"],
    correct: 2,
    explanation: "Atomicity: all the operations in the transaction execute, or none of them does. If the second operation fails, the first one is rolled back.",
    source: "p. 37"
  }
];
