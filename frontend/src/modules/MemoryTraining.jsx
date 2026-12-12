
import { useEffect, useState, useRef } from "react";
import "./MemoryTraining.css";

const wordBank = [
  "APPLE", "FLOWER", "RIVER", "CHAIR", "SUN",
  "BOOK", "GARDEN", "BIRD", "MANGO", "CLOUD"
];

// SAVE ACTIVITY RESULT
const saveActivityResult = (module, game, score, total) => {
  try {
    const key = "mindmate-activity-history";

    const history = JSON.parse(
      localStorage.getItem(key) || "[]"
    );

    history.push({
      module,
      game,
      score,
      total,
      date: new Date().toISOString()
    });

    localStorage.setItem(key, JSON.stringify(history));

    window.dispatchEvent(
      new Event("mindmate-history-updated")
    );
  } catch (error) {
    console.error("Unable to save activity result:", error);
  }
};

const makeCards = () => {
  const values = ["🍎", "🌸", "⭐", "🐦", "🍀", "🌙"];
  const doubled = [...values, ...values];

  return doubled
    .sort(() => Math.random() - 0.5)
    .map((value, index) => ({
      id: index,
      value
    }));
};

function MemoryTraining({ onBack }) {
  const [game, setGame] = useState("menu");

  // Number sequence game
  const [sequence, setSequence] = useState([]);
  const [sequenceVisible, setSequenceVisible] = useState(false);
  const [sequenceAnswer, setSequenceAnswer] = useState("");
  const [sequenceResult, setSequenceResult] = useState("");

  // Word recall game
  const [words, setWords] = useState([]);
  const [wordsVisible, setWordsVisible] = useState(false);
  const [wordAnswer, setWordAnswer] = useState("");
  const [wordResult, setWordResult] = useState("");

  // Matching cards game
  const [cards, setCards] = useState([]);
  const [selected, setSelected] = useState([]);
  const [matched, setMatched] = useState([]);
  const [attempts, setAttempts] = useState(0);
  const [matchMessage, setMatchMessage] = useState("");

  // Prevent duplicate matching game result
  const matchSaved = useRef(false);

  // Hide the number sequence after a few seconds
  useEffect(() => {
    if (!sequenceVisible) return;

    const timer = setTimeout(() => {
      setSequenceVisible(false);
    }, 4000);

    return () => clearTimeout(timer);
  }, [sequenceVisible]);

  // Hide the words after a few seconds
  useEffect(() => {
    if (!wordsVisible) return;

    const timer = setTimeout(() => {
      setWordsVisible(false);
    }, 8000);

    return () => clearTimeout(timer);
  }, [wordsVisible]);

  // Check selected matching cards
  useEffect(() => {
    if (selected.length !== 2) return;

    const [first, second] = selected;
    const isMatch = cards[first]?.value === cards[second]?.value;

    if (isMatch) {
      setMatched((previous) => [...previous, first, second]);
      setSelected([]);
    } else {
      const timer = setTimeout(() => {
        setSelected([]);
      }, 900);

      return () => clearTimeout(timer);
    }
  }, [selected, cards]);

  // SAVE MATCHING GAME RESULT WHEN ALL PAIRS ARE FOUND
  useEffect(() => {
    if (matched.length === 12 && !matchSaved.current) {
      matchSaved.current = true;

      saveActivityResult(
        "memory",
        "Matching Cards",
        6,
        6
      );

      setMatchMessage(
        "🎉 Wonderful! You completed all six pairs."
      );
    }
  }, [matched]);

  // START NUMBER SEQUENCE GAME
  const startSequenceGame = () => {
    const newSequence = Array.from(
      { length: 5 },
      () => Math.floor(Math.random() * 9) + 1
    );

    setSequence(newSequence);
    setSequenceAnswer("");
    setSequenceResult("");
    setSequenceVisible(true);
    setGame("sequence");
  };

  // CHECK NUMBER SEQUENCE
  const checkSequence = (e) => {
    e.preventDefault();

    const answer = sequenceAnswer.replace(/\s/g, "");
    const correctAnswer = sequence.join("");

    // Calculate correctly remembered positions
    let score = 0;

    for (let i = 0; i < correctAnswer.length; i++) {
      if (answer[i] === correctAnswer[i]) {
        score++;
      }
    }

    saveActivityResult(
      "memory",
      "Number Sequence Recall",
      score,
      sequence.length
    );

    if (answer === correctAnswer) {
      setSequenceResult(
        "Excellent! You remembered the entire sequence."
      );
    } else {
      setSequenceResult(
        `Good try! You remembered ${score} out of ${sequence.length} digits. Correct sequence: ${correctAnswer}.`
      );
    }
  };

  // START WORD RECALL GAME
  const startWordGame = () => {
    const shuffled = [...wordBank].sort(
      () => Math.random() - 0.5
    );

    setWords(shuffled.slice(0, 5));
    setWordAnswer("");
    setWordResult("");
    setWordsVisible(true);
    setGame("words");
  };

  // CHECK WORD RECALL
  const checkWords = (e) => {
    e.preventDefault();

    const answers = wordAnswer
      .toUpperCase()
      .split(/[,\s]+/)
      .filter(Boolean);

    const correct = answers.filter(
      (word) => words.includes(word)
    );

    const uniqueCorrect = [...new Set(correct)];

    const score = uniqueCorrect.length;

    saveActivityResult(
      "memory",
      "Word Recall",
      score,
      words.length
    );

    setWordResult(
      `You remembered ${score} out of ${words.length} words.`
    );
  };

  // START MATCHING GAME
  const startMatchingGame = () => {
    setCards(makeCards());
    setSelected([]);
    setMatched([]);
    setAttempts(0);
    setMatchMessage("");
    matchSaved.current = false;
    setGame("matching");
  };

  // FLIP CARD
  const flipCard = (index) => {
    if (
      selected.length === 2 ||
      selected.includes(index) ||
      matched.includes(index)
    ) {
      return;
    }

    setAttempts((previous) => previous + 1);
    setSelected((previous) => [...previous, index]);
  };

  // BACK TO MENU
  const backToMenu = () => {
    setGame("menu");
  };

  return (
    <div className="memory-page">

      {/* HEADER */}
      <header className="memory-header">

        <button
          className="memory-back-btn"
          onClick={onBack}
        >
          ← Dashboard
        </button>

        <div className="memory-header-title">
          <span>🧠</span>

          <div>
            <h2>Memory Training</h2>
            <p>Exercise your mind, one game at a time.</p>
          </div>
        </div>

      </header>

      <main className="memory-content">

        {/* GAME MENU */}
        {game === "menu" && (
          <>

            <section className="memory-welcome">

              <div>
                <span className="memory-label">
                  BRAIN EXERCISES
                </span>

                <h1>Let's Train Your Memory!</h1>

                <p>
                  Choose a simple activity. Take your time and enjoy
                  exercising your memory.
                </p>
              </div>

              <div className="memory-welcome-icon">
                🌱
              </div>

            </section>

            <h2 className="memory-section-title">
              Choose Your Training
            </h2>

            <div className="memory-game-grid">

              {/* NUMBER MEMORY */}
              <article className="memory-game-card">

                <div className="game-icon">🔢</div>

                <span className="game-level">
                  NUMBER MEMORY
                </span>

                <h3>Number Sequence Recall</h3>

                <p>
                  Remember the numbers shown on the screen and
                  enter them in the correct order.
                </p>

                <button
                  className="memory-game-btn"
                  onClick={startSequenceGame}
                >
                  Start Training →
                </button>

              </article>

              {/* WORD MEMORY */}
              <article className="memory-game-card">

                <div className="game-icon">📝</div>

                <span className="game-level">
                  WORD MEMORY
                </span>

                <h3>Word Recall</h3>

                <p>
                  Memorise a few everyday words and recall as many
                  as you can.
                </p>

                <button
                  className="memory-game-btn"
                  onClick={startWordGame}
                >
                  Start Training →
                </button>

              </article>

              {/* MATCHING CARDS */}
              <article className="memory-game-card">

                <div className="game-icon">🃏</div>

                <span className="game-level">
                  VISUAL MEMORY
                </span>

                <h3>Matching Cards</h3>

                <p>
                  Flip the cards and find the matching pictures.
                  Try to remember their positions.
                </p>

                <button
                  className="memory-game-btn"
                  onClick={startMatchingGame}
                >
                  Start Training →
                </button>

              </article>

            </div>

            <div className="memory-tip">
              <span>💡</span>

              <p>
                <strong>Remember:</strong> There is no time pressure
                to complete these activities. Enjoy learning at your
                own pace.
              </p>
            </div>

          </>
        )}

        {/* NUMBER SEQUENCE GAME */}
        {game === "sequence" && (
          <section className="memory-play-card">

            <button
              className="memory-back-btn"
              onClick={backToMenu}
            >
              ← All Games
            </button>

            <div className="game-icon">🔢</div>

            <h1>Number Sequence Recall</h1>

            <p className="game-instruction">
              Remember the numbers in the exact order.
            </p>

            {sequenceVisible ? (

              <div className="sequence-display">

                <p>Remember these numbers!</p>

                <div className="sequence-numbers">
                  {sequence.join("  ")}
                </div>

                <p className="memory-countdown">
                  Look carefully. The numbers will disappear soon.
                </p>

              </div>

            ) : (

              <>

                <form onSubmit={checkSequence}>

                  <label htmlFor="sequence-answer">
                    Enter the numbers you remember
                  </label>

                  <input
                    id="sequence-answer"
                    className="memory-answer-input"
                    value={sequenceAnswer}
                    onChange={(e) =>
                      setSequenceAnswer(e.target.value)
                    }
                    placeholder="Example: 12345"
                    inputMode="numeric"
                    required
                    disabled={!!sequenceResult}
                  />

                  <button
                    className="memory-game-btn"
                    type="submit"
                    disabled={!!sequenceResult}
                  >
                    Check My Answer
                  </button>

                </form>

                {sequenceResult && (
                  <div className="memory-result">
                    {sequenceResult}
                  </div>
                )}

                <button
                  className="memory-secondary-btn"
                  onClick={startSequenceGame}
                >
                  Play Again
                </button>

              </>

            )}

          </section>
        )}

        {/* WORD RECALL GAME */}
        {game === "words" && (
          <section className="memory-play-card">

            <button
              className="memory-back-btn"
              onClick={backToMenu}
            >
              ← All Games
            </button>

            <div className="game-icon">📝</div>

            <h1>Word Recall</h1>

            <p className="game-instruction">
              Remember the words displayed below.
            </p>

            {wordsVisible ? (

              <div className="word-display">

                <p>Remember these words!</p>

                <div className="word-list">
                  {words.map((word) => (
                    <span key={word}>{word}</span>
                  ))}
                </div>

                <p className="memory-countdown">
                  The words will disappear soon.
                </p>

              </div>

            ) : (

              <>

                <form onSubmit={checkWords}>

                  <label htmlFor="word-answer">
                    Type the words you remember
                  </label>

                  <textarea
                    id="word-answer"
                    className="memory-answer-input memory-word-input"
                    value={wordAnswer}
                    onChange={(e) =>
                      setWordAnswer(e.target.value)
                    }
                    placeholder="Example: APPLE, FLOWER, RIVER"
                    required
                    disabled={!!wordResult}
                  />

                  <button
                    className="memory-game-btn"
                    type="submit"
                    disabled={!!wordResult}
                  >
                    Check My Recall
                  </button>

                </form>

                {wordResult && (
                  <div className="memory-result">
                    {wordResult}

                    <p>
                      Words to remember: {words.join(", ")}
                    </p>
                  </div>
                )}

                <button
                  className="memory-secondary-btn"
                  onClick={startWordGame}
                >
                  Play Again
                </button>

              </>

            )}

          </section>
        )}

        {/* MATCHING CARDS GAME */}
        {game === "matching" && (
          <section className="memory-play-card">

            <button
              className="memory-back-btn"
              onClick={backToMenu}
            >
              ← All Games
            </button>

            <div className="game-icon">🃏</div>

            <h1>Matching Cards</h1>

            <p className="game-instruction">
              Flip two cards and find the matching pictures.
            </p>

            <div className="matching-stats">
              <span>Attempts: {attempts}</span>
              <span>Pairs: {matched.length / 2} / 6</span>
            </div>

            <div className="matching-grid">

              {cards.map((card, index) => {

                const isOpen =
                  selected.includes(index) ||
                  matched.includes(index);

                return (
                  <button
                    key={card.id}
                    className={`matching-card ${
                      isOpen ? "flipped" : ""
                    }`}
                    onClick={() => flipCard(index)}
                    disabled={
                      isOpen ||
                      selected.length === 2 ||
                      matched.length === 12
                    }
                    aria-label={
                      isOpen ? card.value : "Hidden card"
                    }
                  >
                    {isOpen ? card.value : "?"}
                  </button>
                );

              })}

            </div>

            {matched.length === 12 && (
              <div className="memory-result">
                {matchMessage}
                <p>
                  You found all six pairs in {attempts} attempts.
                </p>
              </div>
            )}

            <button
              className="memory-secondary-btn"
              onClick={startMatchingGame}
            >
              Restart Game
            </button>

          </section>
        )}

      </main>
    </div>
  );
}

export default MemoryTraining;
