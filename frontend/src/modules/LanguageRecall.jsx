
import React, { useState } from "react";
import "./LanguageRecall.css";
import { saveActivityResult } from "../utils/activityTracker";

// 10 activities with 10 questions each
const activities = [
  {
    id: 1,
    title: "Word Completion",
    icon: "🔤",
    description: "Complete the missing letters.",
    questions: [
      { question: "APP_E", options: ["L", "R", "T", "N"], answer: "L" },
      { question: "BAN_NA", options: ["E", "A", "I", "O"], answer: "A" },
      { question: "OR_NGE", options: ["A", "E", "I", "U"], answer: "A" },
      { question: "TAB_E", options: ["L", "R", "N", "S"], answer: "L" },
      { question: "CHA_R", options: ["I", "A", "O", "E"], answer: "I" },
      { question: "SCHO_L", options: ["A", "O", "E", "U"], answer: "O" },
      { question: "FLO_ER", options: ["W", "R", "L", "N"], answer: "W" },
      { question: "PEN_IL", options: ["S", "C", "T", "D"], answer: "C" },
      { question: "BOTT_E", options: ["L", "R", "N", "M"], answer: "L" },
      { question: "GARD_N", options: ["E", "A", "I", "O"], answer: "E" }
    ]
  },
  {
    id: 2,
    title: "Synonym Finder",
    icon: "📖",
    description: "Choose a word with a similar meaning.",
    questions: [
      { question: "Happy", options: ["Sad", "Joyful", "Angry", "Tired"], answer: "Joyful" },
      { question: "Big", options: ["Large", "Small", "Thin", "Short"], answer: "Large" },
      { question: "Quick", options: ["Slow", "Fast", "Weak", "Late"], answer: "Fast" },
      { question: "Beautiful", options: ["Ugly", "Pretty", "Bad", "Dark"], answer: "Pretty" },
      { question: "Begin", options: ["Stop", "End", "Start", "Close"], answer: "Start" },
      { question: "Smart", options: ["Clever", "Lazy", "Weak", "Quiet"], answer: "Clever" },
      { question: "Small", options: ["Huge", "Tiny", "Wide", "Tall"], answer: "Tiny" },
      { question: "Angry", options: ["Calm", "Furious", "Happy", "Kind"], answer: "Furious" },
      { question: "Silent", options: ["Noisy", "Quiet", "Loud", "Busy"], answer: "Quiet" },
      { question: "Easy", options: ["Difficult", "Simple", "Hard", "Complex"], answer: "Simple" }
    ]
  },
  {
    id: 3,
    title: "Antonym Finder",
    icon: "↔️",
    description: "Find the opposite meaning.",
    questions: [
      { question: "Hot", options: ["Warm", "Cold", "Heat", "Fire"], answer: "Cold" },
      { question: "Day", options: ["Morning", "Night", "Sun", "Light"], answer: "Night" },
      { question: "Up", options: ["Over", "High", "Down", "Top"], answer: "Down" },
      { question: "Happy", options: ["Joyful", "Sad", "Glad", "Excited"], answer: "Sad" },
      { question: "Fast", options: ["Quick", "Rapid", "Slow", "Speedy"], answer: "Slow" },
      { question: "Open", options: ["Start", "Close", "Wide", "Enter"], answer: "Close" },
      { question: "Clean", options: ["Fresh", "Dirty", "Neat", "Clear"], answer: "Dirty" },
      { question: "Strong", options: ["Powerful", "Weak", "Brave", "Hard"], answer: "Weak" },
      { question: "Early", options: ["Soon", "Late", "First", "Quick"], answer: "Late" },
      { question: "Full", options: ["Empty", "Complete", "Filled", "Enough"], answer: "Empty" }
    ]
  },
  {
    id: 4,
    title: "Category Identification",
    icon: "🧠",
    description: "Identify the category of each item.",
    questions: [
      { question: "Apple belongs to which category?", options: ["Animal", "Fruit", "Vehicle", "Flower"], answer: "Fruit" },
      { question: "Dog belongs to which category?", options: ["Bird", "Animal", "Plant", "Food"], answer: "Animal" },
      { question: "Carrot belongs to which category?", options: ["Fruit", "Vegetable", "Drink", "Grain"], answer: "Vegetable" },
      { question: "Rose belongs to which category?", options: ["Tree", "Flower", "Animal", "Fruit"], answer: "Flower" },
      { question: "Bus belongs to which category?", options: ["Vehicle", "Food", "Animal", "Furniture"], answer: "Vehicle" },
      { question: "Chair belongs to which category?", options: ["Clothing", "Furniture", "Food", "Toy"], answer: "Furniture" },
      { question: "Shirt belongs to which category?", options: ["Clothing", "Fruit", "Vehicle", "Animal"], answer: "Clothing" },
      { question: "Rice belongs to which category?", options: ["Drink", "Food", "Furniture", "Flower"], answer: "Food" },
      { question: "Eagle belongs to which category?", options: ["Fish", "Bird", "Insect", "Plant"], answer: "Bird" },
      { question: "Milk belongs to which category?", options: ["Fruit", "Drink", "Vegetable", "Grain"], answer: "Drink" }
    ]
  },
  {
    id: 5,
    title: "Word Association",
    icon: "🔗",
    description: "Choose the word related to the given word.",
    questions: [
      { question: "Doctor", options: ["Hospital", "School", "Bank", "Garden"], answer: "Hospital" },
      { question: "Teacher", options: ["Court", "School", "Airport", "Market"], answer: "School" },
      { question: "Chef", options: ["Kitchen", "Library", "Garage", "Garden"], answer: "Kitchen" },
      { question: "Pilot", options: ["Train", "Airplane", "Ship", "Bicycle"], answer: "Airplane" },
      { question: "Farmer", options: ["Field", "Office", "Cinema", "Hospital"], answer: "Field" },
      { question: "Painter", options: ["Brush", "Spoon", "Hammer", "Clock"], answer: "Brush" },
      { question: "Writer", options: ["Pen", "Ball", "Plate", "Cup"], answer: "Pen" },
      { question: "Dentist", options: ["Teeth", "Hair", "Eyes", "Hands"], answer: "Teeth" },
      { question: "Postman", options: ["Letters", "Vegetables", "Medicine", "Furniture"], answer: "Letters" },
      { question: "Tailor", options: ["Clothes", "Books", "Food", "Cars"], answer: "Clothes" }
    ]
  },
  {
    id: 6,
    title: "Sentence Completion",
    icon: "✍️",
    description: "Choose the correct word to complete the sentence.",
    questions: [
      { question: "The sun rises in the ____.", options: ["West", "East", "North", "South"], answer: "East" },
      { question: "We drink ____ when we are thirsty.", options: ["Water", "Sand", "Paper", "Wood"], answer: "Water" },
      { question: "Birds can ____ in the sky.", options: ["Swim", "Fly", "Drive", "Read"], answer: "Fly" },
      { question: "We use our eyes to ____.", options: ["Hear", "See", "Smell", "Taste"], answer: "See" },
      { question: "A week has ____ days.", options: ["Five", "Six", "Seven", "Eight"], answer: "Seven" },
      { question: "We sleep at ____.", options: ["Night", "Noon", "Morning", "Afternoon"], answer: "Night" },
      { question: "Fish live in ____.", options: ["Water", "Trees", "Deserts", "Houses"], answer: "Water" },
      { question: "A baby dog is called a ____.", options: ["Kitten", "Puppy", "Calf", "Cub"], answer: "Puppy" },
      { question: "We brush our ____ every day.", options: ["Shoes", "Teeth", "Books", "Bags"], answer: "Teeth" },
      { question: "The opposite of day is ____.", options: ["Morning", "Evening", "Night", "Noon"], answer: "Night" }
    ]
  },
  {
    id: 7,
    title: "Everyday Objects",
    icon: "🏠",
    description: "Identify the use of everyday objects.",
    questions: [
      { question: "What do we use to tell time?", options: ["Clock", "Plate", "Pillow", "Spoon"], answer: "Clock" },
      { question: "What do we use to cut paper?", options: ["Scissors", "Cup", "Book", "Brush"], answer: "Scissors" },
      { question: "What do we use to write?", options: ["Pen", "Shoe", "Fork", "Towel"], answer: "Pen" },
      { question: "What do we use to open a lock?", options: ["Key", "Spoon", "Pencil", "Comb"], answer: "Key" },
      { question: "What do we use when it rains?", options: ["Umbrella", "Sunglasses", "Fan", "Blanket"], answer: "Umbrella" },
      { question: "What do we use to comb hair?", options: ["Comb", "Plate", "Bottle", "Ruler"], answer: "Comb" },
      { question: "What do we use to brush teeth?", options: ["Toothbrush", "Spoon", "Towel", "Cup"], answer: "Toothbrush" },
      { question: "What do we use to sweep the floor?", options: ["Broom", "Pen", "Knife", "Pillow"], answer: "Broom" },
      { question: "What do we use to make a phone call?", options: ["Telephone", "Television", "Refrigerator", "Washing machine"], answer: "Telephone" },
      { question: "What do we use to light a dark room?", options: ["Lamp", "Chair", "Table", "Bag"], answer: "Lamp" }
    ]
  },
  {
    id: 8,
    title: "Memory and Recall",
    icon: "💭",
    description: "Remember simple facts and answer questions.",
    questions: [
      { question: "Remember: Rani bought 3 apples. How many apples did she buy?", options: ["2", "3", "4", "5"], answer: "3" },
      { question: "Remember: The cat is white. What is the cat's colour?", options: ["Black", "Brown", "White", "Grey"], answer: "White" },
      { question: "Remember: Ravi travels by bus. How does Ravi travel?", options: ["Car", "Bus", "Train", "Bicycle"], answer: "Bus" },
      { question: "Remember: Meena has two brothers. How many brothers does she have?", options: ["One", "Two", "Three", "Four"], answer: "Two" },
      { question: "Remember: The flower is red. What colour is the flower?", options: ["Blue", "Yellow", "Red", "Green"], answer: "Red" },
      { question: "Remember: Arun works in a bank. Where does Arun work?", options: ["School", "Bank", "Hospital", "Shop"], answer: "Bank" },
      { question: "Remember: The meeting is on Monday. Which day is the meeting?", options: ["Sunday", "Monday", "Tuesday", "Friday"], answer: "Monday" },
      { question: "Remember: Priya has a pet dog. Which pet does Priya have?", options: ["Cat", "Dog", "Bird", "Fish"], answer: "Dog" },
      { question: "Remember: The bag is under the table. Where is the bag?", options: ["On the table", "Under the table", "Near the door", "On the chair"], answer: "Under the table" },
      { question: "Remember: Kumar bought a blue shirt. What colour is the shirt?", options: ["Red", "Green", "Blue", "White"], answer: "Blue" }
    ]
  },
  {
    id: 9,
    title: "Daily Conversation",
    icon: "💬",
    description: "Choose suitable responses to everyday situations.",
    questions: [
      { question: "Someone says 'Good morning'. What do you reply?", options: ["Good morning", "Good night", "Goodbye", "Sorry"], answer: "Good morning" },
      { question: "Someone says 'Thank you'. What do you reply?", options: ["Welcome", "Goodbye", "No", "Stop"], answer: "Welcome" },
      { question: "Someone asks 'How are you?'", options: ["I am fine", "Good night", "See you", "Thank you"], answer: "I am fine" },
      { question: "You want to know the time. What do you ask?", options: ["What is your name?", "What time is it?", "Where are you?", "How old are you?"], answer: "What time is it?" },
      { question: "You meet someone for the first time. What do you say?", options: ["Nice to meet you", "Good night", "Go away", "Be quiet"], answer: "Nice to meet you" },
      { question: "You accidentally hurt someone. What do you say?", options: ["Sorry", "Thanks", "Hello", "Welcome"], answer: "Sorry" },
      { question: "You are leaving your friend. What do you say?", options: ["Goodbye", "Good morning", "Thank you", "Welcome"], answer: "Goodbye" },
      { question: "Someone asks your name. What do you say?", options: ["My name is Ravi", "I am hungry", "It is raining", "Good night"], answer: "My name is Ravi" },
      { question: "You need help. What do you say?", options: ["Can you help me?", "Go away", "Goodbye", "Be silent"], answer: "Can you help me?" },
      { question: "Someone offers you food. What do you say to accept politely?", options: ["Yes, please", "Never", "Go away", "Stop"], answer: "Yes, please" }
    ]
  },
  {
    id: 10,
    title: "Story Recall",
    icon: "📚",
    description: "Read a short story and answer questions.",
    questions: [
      { question: "Story: Ravi went to the park. Where did Ravi go?", options: ["School", "Park", "Shop", "Hospital"], answer: "Park" },
      { question: "Story: Ravi went to the park. Who went to the park?", options: ["Ravi", "Mohan", "Priya", "Arun"], answer: "Ravi" },
      { question: "Story: Meena bought a red bag. What did Meena buy?", options: ["A book", "A red bag", "A blue dress", "A pen"], answer: "A red bag" },
      { question: "Story: Meena bought a red bag. What colour was the bag?", options: ["Green", "Blue", "Red", "Yellow"], answer: "Red" },
      { question: "Story: A boy named Arun planted a mango tree. What did Arun plant?", options: ["Rose plant", "Mango tree", "Apple tree", "Neem tree"], answer: "Mango tree" },
      { question: "Story: A boy named Arun planted a mango tree. Who planted the tree?", options: ["Ravi", "Arun", "Kumar", "Mani"], answer: "Arun" },
      { question: "Story: Sita made tea for her mother. What did Sita make?", options: ["Coffee", "Juice", "Tea", "Milk"], answer: "Tea" },
      { question: "Story: Sita made tea for her mother. For whom did she make tea?", options: ["Father", "Brother", "Mother", "Friend"], answer: "Mother" },
      { question: "Story: The children played football in the evening. What game did they play?", options: ["Cricket", "Football", "Tennis", "Chess"], answer: "Football" },
      { question: "Story: The children played football in the evening. When did they play?", options: ["Morning", "Afternoon", "Evening", "Night"], answer: "Evening" }
    ]
  }
];

function LanguageRecall({ onBack }) {
  const [selectedActivity, setSelectedActivity] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState("");
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const startActivity = (activity) => {
    setSelectedActivity(activity);
    setCurrentQuestion(0);
    setSelectedAnswer("");
    setScore(0);
    setFinished(false);
  };

  const handleAnswer = (answer) => {
    if (selectedAnswer !== "") return;

    setSelectedAnswer(answer);

    const question = selectedActivity.questions[currentQuestion];
    const updatedScore =
      answer === question.answer ? score + 1 : score;

    setScore(updatedScore);

    if (currentQuestion === selectedActivity.questions.length - 1) {
      saveActivityResult(
        "language",
        selectedActivity.title,
        updatedScore,
        selectedActivity.questions.length
      );

      setFinished(true);
    }
  };

  const nextQuestion = () => {
    setCurrentQuestion((previous) => previous + 1);
    setSelectedAnswer("");
  };

  const backToActivities = () => {
    setSelectedActivity(null);
    setCurrentQuestion(0);
    setSelectedAnswer("");
    setScore(0);
    setFinished(false);
  };

  // Activity selection screen
  if (!selectedActivity) {
    return (
      <div className="language-container">
        <button className="language-back" onClick={onBack}>
          ← Return to Dashboard
        </button>

        <h1>Language and Recall Training</h1>
        <p>Choose an activity to improve your language and memory skills.</p>

        <div className="language-activities">
          {activities.map((activity) => (
            <div className="language-card" key={activity.id}>
              <div className="language-icon">{activity.icon}</div>
              <h2>{activity.title}</h2>
              <p>{activity.description}</p>
              <p>10 Questions</p>

              <button onClick={() => startActivity(activity)}>
                Start Activity
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Result screen
  if (finished) {
    const accuracy = Math.round(
      (score / selectedActivity.questions.length) * 100
    );

    return (
      <div className="language-container">
        <div className="language-result">
          <h1>Activity Completed!</h1>
          <h2>{selectedActivity.title}</h2>

          <div className="language-score">
            {score} / {selectedActivity.questions.length}
          </div>

          <h3>Accuracy: {accuracy}%</h3>

          <p>
            {accuracy >= 80
              ? "Excellent work! Keep it up."
              : accuracy >= 50
              ? "Good effort! Keep practising."
              : "Keep practising. You can improve!"}
          </p>

          <button onClick={() => startActivity(selectedActivity)}>
            Try Again
          </button>

          <button onClick={backToActivities}>
            Back to Activities
          </button>
        </div>
      </div>
    );
  }

  // Question screen
  const question = selectedActivity.questions[currentQuestion];

  return (
    <div className="language-container">
      <button className="language-back" onClick={backToActivities}>
        ← Back to Activities
      </button>

      <div className="language-quiz">
        <h1>{selectedActivity.title}</h1>

        <p>
          Question {currentQuestion + 1} of{" "}
          {selectedActivity.questions.length}
        </p>

        <div className="language-progress">
          <div
            className="language-progress-fill"
            style={{
              width: `${
                ((currentQuestion + 1) /
                  selectedActivity.questions.length) *
                100
              }%`
            }}
          />
        </div>

        <h2>{question.question}</h2>

        <div className="language-options">
          {question.options.map((option, index) => {
            const isCorrect = option === question.answer;
            const isSelected = option === selectedAnswer;

            let className = "language-option";

            if (selectedAnswer !== "") {
              if (isCorrect) {
                className += " correct";
              } else if (isSelected) {
                className += " incorrect";
              }
            }

            return (
              <button
                key={index}
                className={className}
                onClick={() => handleAnswer(option)}
                disabled={selectedAnswer !== ""}
              >
                {option}
              </button>
            );
          })}
        </div>

        {selectedAnswer !== "" && (
          <div className="language-feedback">
            <p>
              {selectedAnswer === question.answer
                ? "Correct answer!"
                : `Correct answer: ${question.answer}`}
            </p>

            {currentQuestion < selectedActivity.questions.length - 1 ? (
              <button onClick={nextQuestion}>
                Next Question →
              </button>
            ) : (
              <p>Showing your result...</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default LanguageRecall;
