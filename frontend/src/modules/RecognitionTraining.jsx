
import React, { useEffect, useRef, useState } from "react";
import "./RecognitionTraining.css";
import { saveActivityResult } from "../utils/activityTracker";

// Vite serves public files from the application root.
// Example: public/assets/recognition/objects/apple.jpg
// becomes: /assets/recognition/objects/apple.jpg
const ASSET = `${import.meta.env.BASE_URL}assets/recognition/`;

const FAMILY_KEY = "mindmate-family";
const HISTORY_KEY = "mindmate-recognition-history";

const games = [
  {
    id: "object",
    icon: "🍎",
    title: "Object Recognition",
    description: "Identify everyday objects."
  },
  {
    id: "face",
    icon: "👨‍👩‍👧",
    title: "Family Recognition",
    description: "Recognize your loved ones."
  },
  {
    id: "place",
    icon: "🏡",
    title: "Place Recognition",
    description: "Identify familiar places."
  },
  {
    id: "sound",
    icon: "🔊",
    title: "Sound Recognition",
    description: "Listen and identify familiar sounds."
  },
  {
    id: "activity",
    icon: "🌻",
    title: "Activity Recognition",
    description: "Recognize everyday activities."
  }
];

const trainingData = {
  object: [
    {
      image: `${ASSET}objects/apple.jpg`,
      question: "What object is shown in this picture?",
      options: ["Apple", "Orange", "Tomato", "Mango"],
      answer: "Apple"
    },
    {
      image: `${ASSET}objects/clock.png`,
      question: "What is this object?",
      options: ["Television", "Clock", "Radio", "Phone"],
      answer: "Clock"
    },
    {
      image: `${ASSET}objects/key.jpg`,
      question: "Identify this object.",
      options: ["Spoon", "Pen", "Key", "Comb"],
      answer: "Key"
    },
    {
      image: `${ASSET}objects/flowers.jpg`,
      question: "What do you see in this picture?",
      options: ["Flower", "Tree", "Fruit", "Vegetable"],
      answer: "Flower"
    },
    {
      image: `${ASSET}objects/cup.jpg`,
      question: "What is this object commonly used for?",
      options: ["Writing", "Drinking", "Sleeping", "Walking"],
      answer: "Drinking"
    }
  ],

  place: [
    {
      image: `${ASSET}places/home.jpg`,
      question: "Which place is shown in this picture?",
      options: ["Hospital", "Home", "School", "Bank"],
      answer: "Home"
    },
    {
      image: `${ASSET}places/hospital.jpg`,
      question: "Where do people go for medical treatment?",
      options: ["Market", "Park", "Hospital", "Restaurant"],
      answer: "Hospital"
    },
    {
      image: `${ASSET}places/school.jpg`,
      question: "Where do children go to study?",
      options: ["School", "Airport", "Beach", "Bank"],
      answer: "School"
    },
    {
      image: `${ASSET}places/park.jpg`,
      question: "Where can people enjoy nature?",
      options: ["Factory", "Park", "Hospital", "Office"],
      answer: "Park"
    },
    {
      image: `${ASSET}places/market.jpg`,
      question: "Where can we buy vegetables?",
      options: ["Library", "Hospital", "Market", "School"],
      answer: "Market"
    }
  ],

  activity: [
    {
      image: `${ASSET}activities/brushing.jpg`,
      question: "What is the person doing?",
      options: ["Brushing teeth", "Sleeping", "Cooking", "Reading"],
      answer: "Brushing teeth"
    },
    {
      image: `${ASSET}activities/gardening.jpg`,
      question: "What is the person doing?",
      options: ["Driving", "Gardening", "Eating", "Sleeping"],
      answer: "Gardening"
    },
    {
      image: `${ASSET}activities/reading.jpg`,
      question: "What is the person doing?",
      options: ["Cooking", "Walking", "Reading", "Swimming"],
      answer: "Reading"
    },
    {
      image: `${ASSET}activities/cooking.jpg`,
      question: "What is the person doing?",
      options: ["Sleeping", "Gardening", "Cooking", "Playing"],
      answer: "Cooking"
    },
    {
      image: `${ASSET}activities/eating.jpg`,
      question: "What is the person doing?",
      options: ["Eating", "Driving", "Reading", "Dancing"],
      answer: "Eating"
    }
  ],

  sound: [
    {
      image: `${ASSET}sounds/dog.jpg`,
      audio: `${ASSET}sounds/dog.wav`,
      question: "Which animal makes this sound?",
      options: ["Cat", "Dog", "Cow", "Bird"],
      answer: "Dog"
    },
    {
      image: `${ASSET}sounds/cat.jpg`,
      audio: `${ASSET}sounds/cat.wav`,
      question: "Which animal makes this sound?",
      options: ["Dog", "Bird", "Cat", "Cow"],
      answer: "Cat"
    },
    {
      image: `${ASSET}sounds/cow.jpg`,
      audio: `${ASSET}sounds/cow.wav`,
      question: "Which animal makes this sound?",
      options: ["Cow", "Dog", "Cat", "Horse"],
      answer: "Cow"
    },
    {
      image: `${ASSET}sounds/bird.jpg`,
      audio: `${ASSET}sounds/bird.wav`,
      question: "Which animal makes this sound?",
      options: ["Lion", "Bird", "Cow", "Dog"],
      answer: "Bird"
    },
    {
      image: `${ASSET}sounds/bell.jpg`,
      audio: `${ASSET}sounds/bell.wav`,
      question: "What produces this sound?",
      options: ["Bell", "Dog", "Car", "Bird"],
      answer: "Bell"
    }
  ]
};

const difficultyCount = {
  Easy: 3,
  Medium: 4,
  Hard: 5
};

function readStorage(key, fallback) {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
}

function shuffle(items) {
  const result = [...items];

  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }

  return result;
}

function ImageWithFallback({ src, alt, className }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (failed || !src) {
    return (
      <div className={`${className || ""} recognition-image-error`}>
        <span>🖼️</span>
        <strong>Image could not be loaded</strong>
        <small>{src}</small>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}

export default function RecognitionTraining({ onBack }) {
  const [selectedGame, setSelectedGame] = useState(null);
  const [difficulty, setDifficulty] = useState("Easy");

  const [sessionQuestions, setSessionQuestions] = useState([]);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [score, setScore] = useState(0);
  const [completed, setCompleted] = useState(false);

  const [familyMembers, setFamilyMembers] = useState(() =>
    readStorage(FAMILY_KEY, [])
  );

  const [memberName, setMemberName] = useState("");
  const [relationship, setRelationship] = useState("Daughter");
  const [memberPhoto, setMemberPhoto] = useState("");
  const [showFamilyForm, setShowFamilyForm] = useState(false);
  const [familyError, setFamilyError] = useState("");

  const [history, setHistory] = useState(() =>
    readStorage(HISTORY_KEY, [])
  );

  const [audioError, setAudioError] = useState("");
  const audioRef = useRef(null);
  const resultSavedRef = useRef(false);

  const currentQuestion = sessionQuestions[questionIndex];

  useEffect(() => {
    try {
      localStorage.setItem(FAMILY_KEY, JSON.stringify(familyMembers));
    } catch {
      setFamilyError(
        "Unable to save photographs. Please use smaller images."
      );
    }
  }, [familyMembers]);

  const stopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  };

  const resetQuiz = () => {
    stopAudio();
    setSessionQuestions([]);
    setQuestionIndex(0);
    setSelectedAnswer(null);
    setScore(0);
    setCompleted(false);
    setAudioError("");
    resultSavedRef.current = false;
  };

  const makeFamilyQuestions = (members) => {
    return shuffle(members).map((member) => {
      const otherNames = shuffle(
        members
          .filter((item) => item.id !== member.id)
          .map((item) => item.name)
      ).slice(0, 3);

      return {
        image: member.photo,
        question: "Who is this family member?",
        options: shuffle([member.name, ...otherNames]),
        answer: member.name
      };
    });
  };

  const startGame = (game) => {
    resetQuiz();
    setSelectedGame(game);
    setShowFamilyForm(false);
    setFamilyError("");

    if (game.id === "face") {
      if (familyMembers.length < 2) {
        setShowFamilyForm(true);
        return;
      }

      setSessionQuestions(makeFamilyQuestions(familyMembers));
      return;
    }

    const questions = trainingData[game.id] || [];
    const chosen = shuffle(questions).slice(
      0,
      difficultyCount[difficulty]
    );

    setSessionQuestions(
      chosen.map((question) => ({
        ...question,
        options: shuffle(question.options)
      }))
    );
  };

  const handlePhotoUpload = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setFamilyError("Please select an image file.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setFamilyError("Photo size must be 2 MB or less.");
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setMemberPhoto(reader.result);
      setFamilyError("");
    };

    reader.onerror = () => {
      setFamilyError("Could not read this photograph.");
    };

    reader.readAsDataURL(file);
  };

  const addFamilyMember = (event) => {
    event.preventDefault();

    if (!memberName.trim() || !memberPhoto) {
      setFamilyError("Enter a name and select a photograph.");
      return;
    }

    const exists = familyMembers.some(
      (member) =>
        member.name.toLowerCase() === memberName.trim().toLowerCase()
    );

    if (exists) {
      setFamilyError("This family member is already added.");
      return;
    }

    const updated = [
      ...familyMembers,
      {
        id: `${Date.now()}-${Math.random()}`,
        name: memberName.trim(),
        relationship,
        photo: memberPhoto
      }
    ];

    setFamilyMembers(updated);
    setMemberName("");
    setMemberPhoto("");
    setFamilyError("");
    setShowFamilyForm(false);

    if (selectedGame?.id === "face" && updated.length >= 2) {
      resetQuiz();
      setSessionQuestions(makeFamilyQuestions(updated));
    }
  };

  const deleteFamilyMember = (id) => {
    setFamilyMembers((previous) =>
      previous.filter((member) => member.id !== id)
    );

    resetQuiz();
  };

  const playAudio = async () => {
    if (!audioRef.current) return;

    try {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      await audioRef.current.play();
      setAudioError("");
    } catch {
      setAudioError(
        "Audio could not play. Check that the WAV file exists and its filename is correct."
      );
    }
  };

  const chooseAnswer = (option) => {
    if (selectedAnswer !== null) return;

    setSelectedAnswer(option);

    if (option === currentQuestion.answer) {
      setScore((previous) => previous + 1);
    }
  };

  const finishGame = () => {
    if (resultSavedRef.current) return;

    stopAudio();

    const total = sessionQuestions.length;
    const accuracy = total
      ? Math.round((score / total) * 100)
      : 0;

    const result = {
      game: selectedGame.title,
      difficulty,
      score,
      total,
      accuracy,
      date: new Date().toISOString()
    };

    const updatedHistory = [result, ...history];

    try {
      localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));
      setHistory(updatedHistory);
    } catch {
      console.warn("Could not save recognition history.");
    }

    // Integration with the existing MindMate Dashboard tracker.
    try {
      saveActivityResult(
        "recognition",
        `${selectedGame.title} (${difficulty})`,
        score,
        total
      );
    } catch (error) {
      console.error("Dashboard activity tracking failed:", error);
    }

    resultSavedRef.current = true;
    setCompleted(true);
  };

  const nextQuestion = () => {
    if (selectedAnswer === null) return;

    stopAudio();

    if (questionIndex < sessionQuestions.length - 1) {
      setQuestionIndex((previous) => previous + 1);
      setSelectedAnswer(null);
      setAudioError("");
    } else {
      finishGame();
    }
  };

  const backToGames = () => {
    resetQuiz();
    setSelectedGame(null);
    setShowFamilyForm(false);
    setFamilyError("");
  };

  const accuracy = sessionQuestions.length
    ? Math.round((score / sessionQuestions.length) * 100)
    : 0;

  return (
    <main className="recognition-page">
      <header className="recognition-header">
        <button
          className="recognition-back"
          onClick={() => {
            if (selectedGame) backToGames();
            else onBack?.();
          }}
        >
          ← {selectedGame ? "All Games" : "Return to Dashboard"}
        </button>

        <div>
          <h1>🔍 Recognition Training</h1>
          <p>Practice recognizing familiar people, places, objects and sounds.</p>
        </div>
      </header>

      {!selectedGame && (
        <>
          <section className="recognition-welcome">
            <span>YOUR DAILY BRAIN EXERCISE</span>
            <h2>Let's Recognize the World Around Us!</h2>
            <p>
              Practice with familiar pictures, family photographs,
              everyday activities and sounds.
            </p>
          </section>

          <section className="recognition-level">
            <h3>Choose Your Difficulty</h3>

            <div className="recognition-level-buttons">
              {["Easy", "Medium", "Hard"].map((level) => (
                <button
                  key={level}
                  className={difficulty === level ? "active" : ""}
                  onClick={() => setDifficulty(level)}
                >
                  {level}
                </button>
              ))}
            </div>

            <p>{difficultyCount[difficulty]} questions per activity</p>
          </section>

          <section className="recognition-games">
            {games.map((game) => (
              <article className="recognition-card" key={game.id}>
                <div className="recognition-game-icon">{game.icon}</div>
                <h3>{game.title}</h3>
                <p>{game.description}</p>
                <button onClick={() => startGame(game)}>
                  Start Training →
                </button>
              </article>
            ))}
          </section>

          {history.length > 0 && (
            <section className="recognition-history">
              <h2>Recent Training Sessions</h2>

              {history.slice(0, 5).map((item, index) => (
                <div className="recognition-history-row" key={`${item.date}-${index}`}>
                  <span>{item.game}</span>
                  <strong>{item.score}/{item.total}</strong>
                  <span>{new Date(item.date).toLocaleDateString()}</span>
                </div>
              ))}
            </section>
          )}
        </>
      )}

      {selectedGame?.id === "face" &&
        !completed &&
        (showFamilyForm || sessionQuestions.length === 0) && (
          <section className="recognition-family-section">
            <h2>👨‍👩‍👧 My Family Members</h2>
            <p>
              Add photographs of at least two family members to begin.
            </p>

            <button
              className="recognition-add-button"
              onClick={() => setShowFamilyForm((value) => !value)}
            >
              {showFamilyForm ? "Close Form" : "+ Add Family Member"}
            </button>

            {showFamilyForm && (
              <form className="recognition-family-form" onSubmit={addFamilyMember}>
                <label>Family Member Name</label>
                <input
                  value={memberName}
                  onChange={(event) => setMemberName(event.target.value)}
                  placeholder="Enter name"
                  required
                />

                <label>Relationship</label>
                <select
                  value={relationship}
                  onChange={(event) => setRelationship(event.target.value)}
                >
                  {[
                    "Daughter", "Son", "Granddaughter", "Grandson",
                    "Wife", "Husband", "Mother", "Father",
                    "Sister", "Brother", "Other"
                  ].map((item) => (
                    <option key={item}>{item}</option>
                  ))}
                </select>

                <label>Photograph (maximum 2 MB)</label>
                <input type="file" accept="image/*" onChange={handlePhotoUpload} />

                {memberPhoto && (
                  <img
                    src={memberPhoto}
                    alt="Family preview"
                    className="recognition-family-preview"
                  />
                )}

                {familyError && (
                  <p className="recognition-error">{familyError}</p>
                )}

                <button type="submit" className="recognition-add-button">
                  Save Family Member
                </button>
              </form>
            )}

            <div className="recognition-family-grid">
              {familyMembers.map((member) => (
                <article className="recognition-family-card" key={member.id}>
                  <img
                    src={member.photo}
                    alt={member.name}
                    className="recognition-family-photo"
                  />
                  <h3>{member.name}</h3>
                  <p>{member.relationship}</p>
                  <button onClick={() => deleteFamilyMember(member.id)}>
                    Remove
                  </button>
                </article>
              ))}
            </div>

            {familyError && !showFamilyForm && (
              <p className="recognition-error">{familyError}</p>
            )}

            {familyMembers.length >= 2 && (
              <button
                className="recognition-start-family"
                onClick={() => {
                  resetQuiz();
                  setSessionQuestions(makeFamilyQuestions(familyMembers));
                  setShowFamilyForm(false);
                }}
              >
                ❤️ Start Family Recognition
              </button>
            )}

            {familyMembers.length < 2 && (
              <p className="recognition-family-note">
                Add at least two family members to start the activity.
              </p>
            )}
          </section>
        )}

      {selectedGame &&
        !completed &&
        sessionQuestions.length > 0 &&
        currentQuestion && (
          <section className="recognition-quiz">
            <div className="recognition-quiz-top">
              <div>
                <h2>{selectedGame.icon} {selectedGame.title}</h2>
                <span className="recognition-difficulty">{difficulty}</span>
              </div>
              <span>
                Question {questionIndex + 1} of {sessionQuestions.length}
              </span>
            </div>

            <div className="recognition-progress">
              <div
                style={{
                  width: `${((questionIndex + 1) / sessionQuestions.length) * 100}%`
                }}
              />
            </div>

            <div className="recognition-image-container">
              <ImageWithFallback
                src={currentQuestion.image}
                alt="Recognition question"
                className="recognition-question-image"
              />
            </div>

            <div className="recognition-question">
              <h2>{currentQuestion.question}</h2>
            </div>

            {selectedGame.id === "sound" && (
              <div className="recognition-audio-box">
                <audio
                  ref={audioRef}
                  src={currentQuestion.audio}
                  preload="none"
                  onError={() => setAudioError("Audio file could not be found.")}
                />

                <p>🎧 Listen carefully to the sound.</p>
                <button onClick={playAudio}>🔊 Play Sound</button>

                {audioError && (
                  <p className="recognition-error">{audioError}</p>
                )}
              </div>
            )}

            <div className="recognition-options">
              {currentQuestion.options.map((option) => {
                let stateClass = "";

                if (selectedAnswer !== null) {
                  if (option === currentQuestion.answer) {
                    stateClass = "correct";
                  } else if (option === selectedAnswer) {
                    stateClass = "wrong";
                  }
                }

                return (
                  <button
                    key={option}
                    className={`recognition-option ${stateClass}`}
                    disabled={selectedAnswer !== null}
                    onClick={() => chooseAnswer(option)}
                  >
                    {option}
                    {selectedAnswer !== null && option === currentQuestion.answer && " ✓"}
                    {selectedAnswer === option && option !== currentQuestion.answer && " ✕"}
                  </button>
                );
              })}
            </div>

            {selectedAnswer !== null && (
              <div
                className={`recognition-feedback ${
                  selectedAnswer === currentQuestion.answer ? "success" : "try-again"
                }`}
              >
                {selectedAnswer === currentQuestion.answer
                  ? "🎉 Excellent! Your answer is correct."
                  : `💛 Good try! The correct answer is ${currentQuestion.answer}.`}
              </div>
            )}

            <div className="recognition-quiz-footer">
              <span>⭐ Score: {score}</span>
              <button
                onClick={nextQuestion}
                disabled={selectedAnswer === null}
              >
                {questionIndex === sessionQuestions.length - 1
                  ? "Finish Training"
                  : "Next Question →"}
              </button>
            </div>
          </section>
        )}

      {selectedGame && completed && (
        <section className="recognition-result">
          <div className="recognition-result-icon">🏆</div>
          <h2>Training Completed!</h2>
          <p>Your recognition activity has been completed.</p>

          <div className="recognition-result-score">
            <div>
              <strong>{score}/{sessionQuestions.length}</strong>
              <span>Correct Answers</span>
            </div>
            <div>
              <strong>{accuracy}%</strong>
              <span>Accuracy</span>
            </div>
          </div>

          <p className="recognition-result-message">
            {score === sessionQuestions.length
              ? "🌟 Excellent! Perfect performance!"
              : score >= Math.ceil(sessionQuestions.length / 2)
              ? "👏 Great effort! Keep practising."
              : "💛 Every attempt is progress. Try again!"}
          </p>

          <div className="recognition-result-actions">
            <button onClick={() => startGame(selectedGame)}>
              🔄 Play Again
            </button>
            <button onClick={backToGames}>All Games</button>
          </div>
        </section>
      )}
    </main>
  );
}
