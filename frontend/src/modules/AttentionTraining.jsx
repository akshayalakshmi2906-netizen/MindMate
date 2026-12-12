
import React, { useState, useEffect, useRef } from "react";
import "./AttentionTraining.css";
import { saveActivityResult } from "../utils/activityTracker";

// GAME DATA
const games = [
  { id: "target", name: "Find the Target", icon: "🎯" },
  { id: "odd", name: "Odd One Out", icon: "🔍" },
  { id: "symbol", name: "Symbol Focus", icon: "⭐" },
  { id: "color", name: "Color Confusion", icon: "🎨" },
  { id: "number", name: "Number Trail", icon: "🔢" },
  { id: "shape", name: "Shape Detective", icon: "🕵️" }
];

const levels = {
  Easy: { count: 9, time: 60 },
  Medium: { count: 16, time: 45 },
  Hard: { count: 25, time: 35 }
};

const symbols = ["★", "●", "▲", "■", "◆", "♥"];

const colors = [
  { name: "Red", value: "#e53935" },
  { name: "Blue", value: "#1976d2" },
  { name: "Green", value: "#159b64" },
  { name: "Orange", value: "#f28c28" },
  { name: "Purple", value: "#9333b8" }
];

const shapes = ["●", "▲", "■", "★"];

function shuffle(items) {
  return [...items].sort(() => Math.random() - 0.5);
}

function AttentionTraining({ onBack }) {
  const [game, setGame] = useState("target");
  const [level, setLevel] = useState("Easy");

  const [question, setQuestion] = useState(null);

  const [score, setScore] = useState(0);
  const [correct, setCorrect] = useState(0);
  const [attempts, setAttempts] = useState(0);

  const [time, setTime] = useState(60);
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);

  const [feedback, setFeedback] = useState("");
  const [selected, setSelected] = useState([]);
  const [nextNumber, setNextNumber] = useState(1);

  // Prevent duplicate activity tracking
  const savedRef = useRef(false);

  // Manage next-question timeout
  const nextTimerRef = useRef(null);

  const config = levels[level];

  const currentGame = games.find(item => item.id === game);

  const accuracy = attempts
    ? Math.round((correct / attempts) * 100)
    : 0;

  // =====================================
  // FINISH TRAINING AND SAVE RESULT
  // =====================================

  function finishTraining() {
    if (!started || savedRef.current) return;

    savedRef.current = true;

    clearTimeout(nextTimerRef.current);

    setStarted(false);
    setFinished(true);

    // Save activity to dashboard
    try {
      saveActivityResult(
        "Attention",
        currentGame.name,
        correct,
        attempts
      );
    } catch (error) {
      console.error("Activity tracking error:", error);
    }
  }

  // =====================================
  // TIMER
  // =====================================

  useEffect(() => {
    if (!started || finished) return;

    if (time <= 0) {
      finishTraining();
      return;
    }

    const timer = setTimeout(() => {
      setTime(prev => prev - 1);
    }, 1000);

    return () => clearTimeout(timer);
  }, [started, finished, time]);

  // =====================================
  // GENERATE QUESTIONS
  // =====================================

  function generateQuestion() {
    const count = config.count;

    setSelected([]);
    setNextNumber(1);
    setFeedback("");

    // GAME 1: FIND THE TARGET
    if (game === "target") {
      const target =
        symbols[Math.floor(Math.random() * symbols.length)];

      const others = symbols.filter(s => s !== target);

      let items = Array.from({ length: count }, () =>
        others[Math.floor(Math.random() * others.length)]
      );

      const position = Math.floor(Math.random() * count);

      items[position] = target;
      items = shuffle(items);

      setQuestion({
        type: "grid",
        items,
        target,
        answer: target
      });
    }

    // GAME 2: ODD ONE OUT
    else if (game === "odd") {
      const main =
        symbols[Math.floor(Math.random() * symbols.length)];

      const different = symbols.filter(s => s !== main);

      const odd =
        different[Math.floor(Math.random() * different.length)];

      let items = Array(count).fill(main);

      items[Math.floor(Math.random() * count)] = odd;

      items = shuffle(items);

      setQuestion({
        type: "grid",
        items,
        target: odd,
        answer: odd
      });
    }

    // GAME 3: SYMBOL FOCUS
    else if (game === "symbol") {
      const target =
        symbols[Math.floor(Math.random() * symbols.length)];

      let items = Array.from({ length: count }, () =>
        symbols[Math.floor(Math.random() * symbols.length)]
      );

      const targetCount = Math.max(2, Math.floor(count / 4));

      for (let i = 0; i < targetCount; i++) {
        items[i] = target;
      }

      items = shuffle(items);

      const answers = items
        .map((item, index) => item === target ? index : -1)
        .filter(index => index !== -1);

      setQuestion({
        type: "multiple",
        items,
        target,
        answers
      });
    }

    // GAME 4: COLOR CONFUSION
    else if (game === "color") {
      const word =
        colors[Math.floor(Math.random() * colors.length)];

      let ink =
        colors[Math.floor(Math.random() * colors.length)];

      while (ink.name === word.name) {
        ink = colors[Math.floor(Math.random() * colors.length)];
      }

      setQuestion({
        type: "color",
        word: word.name,
        ink: ink.value,
        answer: ink.name,
        options: shuffle(colors)
      });
    }

    // GAME 5: NUMBER TRAIL
    else if (game === "number") {
      const items = shuffle(
        Array.from({ length: count }, (_, i) => i + 1)
      );

      setQuestion({
        type: "number",
        items
      });
    }

    // GAME 6: SHAPE DETECTIVE
    else if (game === "shape") {
      const target =
        shapes[Math.floor(Math.random() * shapes.length)];

      const items = Array.from({ length: count }, () =>
        shapes[Math.floor(Math.random() * shapes.length)]
      );

      // Ensure at least two target shapes
      items[0] = target;
      items[1] = target;

      const actualCount = items.filter(
        item => item === target
      ).length;

      const options = shuffle([
        actualCount,
        actualCount + 1,
        Math.max(1, actualCount - 1),
        actualCount + 2
      ]);

      setQuestion({
        type: "shape",
        items: shuffle(items),
        target,
        answer: actualCount,
        options
      });
    }
  }

  // =====================================
  // START GAME
  // =====================================

  function startGame() {
    clearTimeout(nextTimerRef.current);

    savedRef.current = false;

    setScore(0);
    setCorrect(0);
    setAttempts(0);

    setTime(config.time);

    setSelected([]);
    setFeedback("");
    setFinished(false);

    generateQuestion();

    setStarted(true);
  }

  // =====================================
  // NEXT QUESTION
  // =====================================

  function nextQuestion() {
    clearTimeout(nextTimerRef.current);

    nextTimerRef.current = setTimeout(() => {
      generateQuestion();
    }, 600);
  }

  // =====================================
  // HANDLE ANSWERS
  // =====================================

  function handleAnswer(value) {
    if (!started || finished || !question) return;

    // NUMBER TRAIL
    if (game === "number") {
      const selectedNumber = Number(value);

      setAttempts(prev => prev + 1);

      if (selectedNumber === nextNumber) {
        setCorrect(prev => prev + 1);
        setScore(prev => prev + 5);

        setFeedback("Excellent! Correct number.");

        if (nextNumber === config.count) {
          setScore(prev => prev + 20);
          setFeedback("Amazing! Number trail completed!");

          nextQuestion();
        } else {
          setNextNumber(prev => prev + 1);
        }
      } else {
        setFeedback("Try the next number in order.");
      }

      return;
    }

    // MULTIPLE SYMBOL SELECTION
    if (game === "symbol") {
      if (selected.includes(value)) return;

      setAttempts(prev => prev + 1);

      if (question.answers.includes(value)) {
        const newSelected = [...selected, value];

        setSelected(newSelected);

        setCorrect(prev => prev + 1);
        setScore(prev => prev + 5);

        setFeedback("Correct! Keep going.");

        if (newSelected.length === question.answers.length) {
          setFeedback("Wonderful! All symbols found!");

          setScore(prev => prev + 20);

          nextQuestion();
        }
      } else {
        setFeedback("That is not the target. Look carefully!");
      }

      return;
    }

    // NORMAL GRID GAMES
    setAttempts(prev => prev + 1);

    // SHAPE DETECTIVE
    if (game === "shape") {
      if (Number(value) === question.answer) {
        setCorrect(prev => prev + 1);
        setScore(prev => prev + 10);

        setFeedback("Correct! Great observation.");

        nextQuestion();
      } else {
        setFeedback("Not quite. Count the shapes again.");
      }

      return;
    }

    // COLOR CONFUSION
    if (game === "color") {
      if (value === question.answer) {
        setCorrect(prev => prev + 1);
        setScore(prev => prev + 10);

        setFeedback("Excellent! You identified the font color.");

        nextQuestion();
      } else {
        setFeedback("Look at the color of the letters, not the word.");
      }

      return;
    }

    // FIND TARGET AND ODD ONE OUT
    if (value === question.answer) {
      setCorrect(prev => prev + 1);
      setScore(prev => prev + 10);

      setFeedback("Excellent! Correct answer.");

      nextQuestion();
    } else {
      setFeedback("Try again! Focus carefully.");
    }
  }

  // =====================================
  // CHANGE GAME
  // =====================================

  function changeGame(value) {
    clearTimeout(nextTimerRef.current);

    setGame(value);

    setStarted(false);
    setFinished(false);

    setQuestion(null);
    setSelected([]);

    setFeedback("");
    setTime(config.time);

    savedRef.current = false;
  }

  // =====================================
  // CHANGE DIFFICULTY
  // =====================================

  function changeLevel(value) {
    clearTimeout(nextTimerRef.current);

    setLevel(value);

    setStarted(false);
    setFinished(false);

    setQuestion(null);
    setSelected([]);

    setFeedback("");
    setTime(levels[value].time);

    savedRef.current = false;
  }

  // Clear pending timeout on unmount
  useEffect(() => {
    return () => clearTimeout(nextTimerRef.current);
  }, []);

  // =====================================
  // UI
  // =====================================

  return (
    <div className="attention-page">

      {/* HEADER */}
      <div className="attention-header">

        <button
          className="attention-back"
          onClick={onBack}
        >
          ← Back
        </button>

        <div>
          <span className="attention-tag">MODULE 02</span>

          <h1>Attention Training</h1>

          <p>
            Improve focus, concentration and visual attention.
          </p>
        </div>

      </div>

      {/* STATISTICS */}
      <div className="attention-stats">

        <div className="attention-stat">
          <span>⭐</span>
          <div>
            <small>Score</small>
            <h2>{score}</h2>
          </div>
        </div>

        <div className="attention-stat">
          <span>⏱️</span>
          <div>
            <small>Time Left</small>
            <h2>{time}s</h2>
          </div>
        </div>

        <div className="attention-stat">
          <span>🎯</span>
          <div>
            <small>Accuracy</small>
            <h2>{accuracy}%</h2>
          </div>
        </div>

      </div>

      {/* GAME SELECTION */}
      <div className="attention-game-tabs">

        {games.map(item => (
          <button
            key={item.id}
            className={game === item.id ? "active" : ""}
            onClick={() => changeGame(item.id)}
          >
            {item.icon} {item.name}
          </button>
        ))}

      </div>

      {/* DIFFICULTY */}
      <div className="attention-level">

        <label>Select Difficulty:</label>

        {Object.keys(levels).map(item => (
          <button
            key={item}
            className={level === item ? "selected" : ""}
            onClick={() => changeLevel(item)}
          >
            {item}
          </button>
        ))}

      </div>

      {/* GAME BOARD */}
      <div className="attention-board">

        {/* INTRO */}
        {!started && !finished && (
          <div className="attention-intro">

            <span className="attention-big-icon">
              {currentGame.icon}
            </span>

            <h2>{currentGame.name}</h2>

            <p>
              {game === "target" &&
                "Find the target symbol among other symbols."}

              {game === "odd" &&
                "Identify the symbol that is different."}

              {game === "symbol" &&
                "Select every matching target symbol."}

              {game === "color" &&
                "Identify the actual color of the displayed letters."}

              {game === "number" &&
                "Find and tap the numbers in ascending order."}

              {game === "shape" &&
                "Count how many times the target shape appears."}
            </p>

            <button
              className="attention-start"
              onClick={startGame}
            >
              Start Training
            </button>

          </div>
        )}

        {/* ACTIVE GAME */}
        {started && question && (
          <>

            {/* INSTRUCTIONS */}
            <div className="attention-instruction">

              {game === "target" && (
                <>
                  Find the target:
                  <strong>{question.target}</strong>
                </>
              )}

              {game === "odd" && (
                <>
                  Find the different symbol:
                  <strong>{question.target}</strong>
                </>
              )}

              {game === "symbol" && (
                <>
                  Select all:
                  <strong>{question.target}</strong>
                </>
              )}

              {game === "color" && (
                <>Choose the actual font color:</>
              )}

              {game === "number" && (
                <>
                  Find number:
                  <strong>{nextNumber}</strong>
                </>
              )}

              {game === "shape" && (
                <>
                  How many
                  <strong>{question.target}</strong>
                  shapes?
                </>
              )}

            </div>

            {/* COLOR CONFUSION */}
            {game === "color" && (
              <>
                <div
                  style={{
                    fontSize: "65px",
                    fontWeight: "900",
                    color: question.ink,
                    margin: "30px"
                  }}
                >
                  {question.word}
                </div>

                <div className="attention-grid">

                  {question.options.map(option => (
                    <button
                      key={option.name}
                      className="attention-cell"
                      onClick={() => handleAnswer(option.name)}
                      style={{
                        fontSize: "15px",
                        fontWeight: "700"
                      }}
                    >
                      {option.name}
                    </button>
                  ))}

                </div>
              </>
            )}

            {/* GRID GAMES */}
            {["target", "odd", "symbol", "number", "shape"].includes(game) && (
              <div className="attention-grid">

                {question.items.map((item, index) => (

                  <button
                    key={index}
                    className={
                      selected.includes(index)
                        ? "attention-cell chosen"
                        : "attention-cell"
                    }
                    onClick={() => {

                      if (game === "symbol") {
                        handleAnswer(index);

                      } else if (game === "number") {
                        handleAnswer(item);

                      } else if (game === "shape") {
                        // Shape answers are selected below.

                      } else {
                        handleAnswer(item);
                      }

                    }}
                    disabled={
                      selected.includes(index) ||
                      game === "shape"
                    }
                  >
                    {item}
                  </button>

                ))}

              </div>
            )}

            {/* SHAPE DETECTIVE ANSWERS */}
            {game === "shape" && (
              <div className="attention-game-tabs">

                {question.options.map((option, index) => (
                  <button
                    key={`${option}-${index}`}
                    onClick={() => handleAnswer(option)}
                  >
                    {option}
                  </button>
                ))}

              </div>
            )}

            {/* FEEDBACK */}
            <p className="attention-feedback">
              {feedback}
            </p>

            {/* FINISH TRAINING */}
            <button
              className="attention-stop"
              onClick={finishTraining}
            >
              Finish Training
            </button>

          </>
        )}

        {/* RESULTS */}
        {finished && (
          <div className="attention-result">

            <span className="attention-big-icon">
              🏆
            </span>

            <h2>Training Completed!</h2>

            <p>
              Wonderful effort! Keep exercising your attention.
            </p>

            <div className="attention-result-grid">

              <div>
                <small>Total Score</small>
                <h2>{score}</h2>
              </div>

              <div>
                <small>Correct Answers</small>
                <h2>{correct}</h2>
              </div>

              <div>
                <small>Accuracy</small>
                <h2>{accuracy}%</h2>
              </div>

            </div>

            <button
              className="attention-start"
              onClick={startGame}
            >
              Play Again
            </button>

          </div>
        )}

      </div>

      {/* DAILY TIP */}
      <div className="attention-tip">
        💡 <strong>Daily Tip:</strong> Practice regularly for a few
        minutes. Take breaks whenever you feel tired.
      </div>

    </div>
  );
}

export default AttentionTraining;
