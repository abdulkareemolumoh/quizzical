import React, { useEffect, useRef, useState } from "react";
import { decode } from "html-entities";
import { arrayUnion, doc, updateDoc } from "firebase/firestore";
import { DownOutlined } from "@ant-design/icons";
import { Dropdown, message } from "antd";
import { Link, useSearchParams } from "react-router-dom";
import Avatar from "../assets/Avatar.jpg";
import { getQuizData } from "../api/getQuizData";
import { categoryMap } from "../api/mockData";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";

const difficulties = [
  { value: "easy", label: "Easy", hint: "A relaxed warm-up" },
  { value: "medium", label: "Medium", hint: "A little challenge" },
  { value: "hard", label: "Hard", hint: "Bring your A-game" },
];

function getFormattedDate() {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  const seconds = String(date.getSeconds()).padStart(2, "0");

  return `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
}

export default function Quiz() {
  const [searchParams] = useSearchParams();
  const initialCategory = Number(searchParams.get("category"));
  const [quizData, setQuizData] = useState([]);
  const [quizState, setQuizState] = useState("setup");
  const [score, setScore] = useState(0);
  const [quizCategory, setQuizCategory] = useState(() =>
    Object.prototype.hasOwnProperty.call(categoryMap, initialCategory)
      ? initialCategory
      : null
  );
  const [difficultyLevel, setDifficultyLevel] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [saveState, setSaveState] = useState("idle");
  const resultSaveStarted = useRef(false);
  const { logout, userData, user } = useAuth();

  const answeredCount = quizData.filter(
    (question) => question.selectedOption !== undefined
  ).length;
  const isComplete = answeredCount === quizData.length && quizData.length > 0;

  useEffect(() => {
    if (quizState !== "results" || resultSaveStarted.current) {
      return undefined;
    }

    let isMounted = true;
    resultSaveStarted.current = true;

    async function saveResults() {
      if (!user?.uid) {
        setSaveState("error");
        return;
      }

      setSaveState("saving");
      try {
        const resultDate = getFormattedDate();
        await updateDoc(doc(db, "userData", user.uid), {
          "quizScoreData.quizScore": score,
          "quizScoreData.quizCategory": categoryMap[quizCategory],
          "quizScoreData.quizDifficulty": difficultyLevel,
          [`quizScoreData.quizScoreHistory.${resultDate}`]: arrayUnion(
            resultDate,
            score,
            categoryMap[quizCategory],
            difficultyLevel
          ),
        });
        if (isMounted) {
          setSaveState("saved");
        }
      } catch (error) {
        console.error("Error saving quiz results:", error);
        if (isMounted) {
          setSaveState("error");
        }
      }
    }

    saveResults();
    return () => {
      isMounted = false;
    };
  }, [difficultyLevel, quizCategory, quizState, score, user]);

  async function beginQuiz() {
    if (quizCategory === null || difficultyLevel === null) {
      setErrorMessage("Choose a topic and difficulty to get started.");
      return;
    }

    setErrorMessage("");
    setIsLoading(true);
    try {
      const questions = await getQuizData(quizCategory, difficultyLevel);
      if (questions.length === 0) {
        setErrorMessage(
          "No questions are available for that combination. Try another topic or difficulty."
        );
        return;
      }
      setQuizData(questions);
      setQuizState("playing");
    } catch (error) {
      console.error("Error fetching quiz questions:", error);
      setErrorMessage(
        "We couldn't load your quiz just now. Check your connection and try again."
      );
    } finally {
      setIsLoading(false);
    }
  }

  function chooseAnswer(questionIndex, answer) {
    setQuizData((currentQuestions) =>
      currentQuestions.map((question, index) =>
        index === questionIndex
          ? { ...question, selectedOption: answer }
          : question
      )
    );
    setErrorMessage("");
  }

  function submitQuiz() {
    if (!isComplete) {
      const unansweredCount = quizData.length - answeredCount;
      setErrorMessage(
        `Answer ${unansweredCount} more ${
          unansweredCount === 1 ? "question" : "questions"
        } to see your score.`
      );
      return;
    }

    setScore(
      quizData.filter(
        (question) => question.selectedOption === question.correct_answer
      ).length
    );
    setErrorMessage("");
    setSaveState("idle");
    setQuizState("results");
  }

  function restartQuiz() {
    setQuizData([]);
    setScore(0);
    setErrorMessage("");
    setSaveState("idle");
    resultSaveStarted.current = false;
    setQuizState("setup");
  }

  async function handleLogout() {
    try {
      await logout();
    } catch (error) {
      console.error("Could not sign out:", error);
      message.error("We couldn’t sign you out. Please try again.");
    }
  }

  const menuItems = [
    {
      key: "profile",
      label: <Link to="/profilePage">My profile</Link>,
    },
    {
      key: "logout",
      label: "Log out",
      onClick: handleLogout,
    },
  ];

  return (
    <div className="quiz-page">
      <div className="quiz-topline">
        <div className="quiz-welcome">
          <img
            src={userData?.picture || Avatar}
            alt=""
          />
          <p>
            Welcome back
            {userData?.firstName ? `, ${userData.firstName}` : ""}
          </p>
        </div>
        <Dropdown menu={{ items: menuItems }} trigger={["click"]}>
          <button type="button" className="profile-menu-trigger">
            Account <DownOutlined aria-hidden="true" />
          </button>
        </Dropdown>
      </div>

      <header className="quiz-intro">
        <span className="eyebrow">Curiosity starts here</span>
        <h1>
          {quizState === "setup"
            ? "Choose your challenge"
            : quizState === "playing"
            ? "You’ve got this."
            : "Round complete!"}
        </h1>
        <p>
          {quizState === "setup"
            ? "Pick a topic and a level. We’ll bring you five questions."
            : quizState === "playing"
            ? "Take your time. Choose one answer for every question."
            : "Every round is a chance to learn something new."}
        </p>
      </header>

      {quizState === "setup" && (
        <section className="quiz-panel" aria-label="Quiz setup">
          <div className="quiz-setup-section">
            <h2>1. Choose a topic</h2>
            <div className="quiz-category-grid">
              {Object.entries(categoryMap).map(([category, label]) => {
                const categoryId = Number(category);
                const isSelected = quizCategory === categoryId;
                return (
                  <button
                    type="button"
                    key={category}
                    className={`quiz-category-option${
                      isSelected ? " quiz-category-option--selected" : ""
                    }`}
                    onClick={() => {
                      setQuizCategory(categoryId);
                      setErrorMessage("");
                    }}
                    aria-pressed={isSelected}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="quiz-setup-section">
            <h2>2. Set your difficulty</h2>
            <div className="quiz-difficulty-grid">
              {difficulties.map(({ value, label, hint }) => {
                const isSelected = difficultyLevel === value;
                return (
                  <button
                    type="button"
                    key={value}
                    className={`quiz-difficulty-option${
                      isSelected ? " quiz-difficulty-option--selected" : ""
                    }`}
                    onClick={() => {
                      setDifficultyLevel(value);
                      setErrorMessage("");
                    }}
                    aria-pressed={isSelected}
                  >
                    {label}
                    <span>{hint}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {errorMessage && (
            <p className="quiz-alert" role="alert">
              {errorMessage}
            </p>
          )}

          <div className="quiz-action-row">
            <p>Five questions • Instant score</p>
            <button
              type="button"
              className="button button--primary"
              onClick={beginQuiz}
              disabled={isLoading}
            >
              {isLoading ? "Loading questions…" : "Start quiz"}
              {!isLoading && <span aria-hidden="true">→</span>}
            </button>
          </div>
        </section>
      )}

      {(quizState === "playing" || quizState === "results") && (
        <section className="quiz-panel" aria-label="Quiz questions">
          <div className="quiz-progress">
            <div className="quiz-progress-label">
              <span>
                {quizState === "results"
                  ? "All done"
                  : `Question ${answeredCount} of ${quizData.length} answered`}
              </span>
              <span>
                {Math.round((answeredCount / quizData.length) * 100)}%
              </span>
            </div>
            <div
              className="quiz-progress-track"
              role="progressbar"
              aria-label="Quiz completion"
              aria-valuemin={0}
              aria-valuemax={quizData.length}
              aria-valuenow={answeredCount}
            >
              <div
                className="quiz-progress-value"
                style={{
                  width: `${(answeredCount / quizData.length) * 100}%`,
                }}
              />
            </div>
          </div>

          <div className="quiz-meta">
            <span>{categoryMap[quizCategory]}</span>
            <span>
              {difficultyLevel.charAt(0).toUpperCase() +
                difficultyLevel.slice(1)}
            </span>
          </div>

          {quizData.map((question, questionIndex) => (
            <article className="quiz-question" key={questionIndex}>
              <span className="quiz-question-number">
                Question {questionIndex + 1}
              </span>
              <h2>{decode(question.question)}</h2>
              <div className="quiz-answer-grid">
                {question.answers.map((answer, answerIndex) => {
                  const isSelected = question.selectedOption === answer;
                  const isCorrect = answer === question.correct_answer;
                  let answerClass = "quiz-answer-option";

                  if (quizState === "results" && isCorrect) {
                    answerClass += " quiz-answer-option--correct";
                  } else if (quizState === "results" && isSelected) {
                    answerClass += " quiz-answer-option--incorrect";
                  } else if (isSelected) {
                    answerClass += " quiz-answer-option--selected";
                  }

                  return (
                    <button
                      type="button"
                      key={`${questionIndex}-${answerIndex}`}
                      className={answerClass}
                      onClick={() => chooseAnswer(questionIndex, answer)}
                      disabled={quizState === "results"}
                      aria-pressed={isSelected}
                    >
                      {decode(answer)}
                    </button>
                  );
                })}
              </div>
            </article>
          ))}

          {errorMessage && (
            <p className="quiz-alert" role="alert">
              {errorMessage}
            </p>
          )}

          {quizState === "playing" ? (
            <div className="quiz-action-row">
              <p>{quizData.length} questions • One answer per question</p>
              <button
                type="button"
                className="button button--primary"
                onClick={submitQuiz}
              >
                Finish quiz <span aria-hidden="true">→</span>
              </button>
            </div>
          ) : (
            <>
              <div className="quiz-results" aria-live="polite">
                <span className="eyebrow">Your score</span>
                <strong className="quiz-score">
                  {score}
                  <span>/{quizData.length}</span>
                </strong>
                <h2>
                  {score === quizData.length
                    ? "Perfect round!"
                    : score >= Math.ceil(quizData.length / 2)
                    ? "Nice work!"
                    : "Good start!"}
                </h2>
                <p>
                  {saveState === "saving"
                    ? "Saving your result…"
                    : saveState === "saved"
                    ? "Your result has been added to your profile."
                    : saveState === "error"
                    ? "We couldn't save your result. You can still play another round."
                    : ""}
                </p>
              </div>
              <div className="quiz-action-row">
                <p>Want another round?</p>
                <button
                  type="button"
                  className="button button--primary"
                  onClick={restartQuiz}
                >
                  Play again <span aria-hidden="true">↻</span>
                </button>
              </div>
            </>
          )}
        </section>
      )}
    </div>
  );
}
