import React from "react";
import { Link } from "react-router-dom";
import {
  faBolt,
  faBrain,
  faCompass,
  faTrophy,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import quizImage from "../assets/quiz.jpeg";
import { categoryMap } from "../api/mockData";

const features = [
  {
    icon: faCompass,
    title: "Find your next topic",
    description:
      "Explore everything from history and mythology to science, sport, and geography.",
  },
  {
    icon: faBrain,
    title: "Make every round count",
    description:
      "Choose a difficulty that feels right and build your knowledge one question at a time.",
  },
  {
    icon: faTrophy,
    title: "See how you did",
    description:
      "Get your score as soon as you finish, then head back in and beat your best.",
  },
];

export default function HomePage() {
  const popularCategories = [9, 17, 20, 21, 22, 23];

  return (
    <div className="home-page">
      <section className="hero-panel">
        <div className="hero-copy">
          <span className="eyebrow">
            <FontAwesomeIcon icon={faBolt} aria-hidden="true" />
            A little curiosity goes a long way
          </span>
          <h1>Good questions. Great brain days.</h1>
          <p>
            Take a quick break, pick a topic you love, and see what you know.
            Your next five-question challenge is waiting.
          </p>
          <div className="hero-actions">
            <Link to="/quiz" className="button button--primary">
              Explore quizzes <span aria-hidden="true">→</span>
            </Link>
            <span className="hero-note">Five questions. Your pace.</span>
          </div>
          <div className="hero-proof" aria-label="Quiz details">
            <span>12 topics</span>
            <span>3 difficulty levels</span>
            <span>Instant results</span>
          </div>
        </div>
        <div className="hero-art">
          <img
            src={quizImage}
            alt="A colorful illustration celebrating quiz time"
          />
          <div className="hero-sticker" aria-hidden="true">
            <span>Ready?</span>
            <strong>Let’s play!</strong>
          </div>
        </div>
      </section>

      <section className="category-section" aria-labelledby="topics-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Pick your starting point</span>
            <h2 id="topics-heading">A topic for every kind of curious</h2>
          </div>
          <Link to="/quiz" className="text-link">
            See all topics <span aria-hidden="true">→</span>
          </Link>
        </div>
        <div className="category-grid">
          {popularCategories.map((category, index) => (
            <Link
              to={`/quiz?category=${category}`}
              className={`category-card category-card--${index + 1}`}
              key={category}
            >
              <span className="category-number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{categoryMap[category]}</span>
              <span className="category-arrow" aria-hidden="true">
                ↗
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section className="feature-section" aria-labelledby="feature-heading">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Small rounds, big satisfaction</span>
            <h2 id="feature-heading">Your new favorite five minutes</h2>
          </div>
          <p className="section-intro">
            No long setup. Just choose a subject, find your level, and jump
            straight into the fun.
          </p>
        </div>
        <div className="feature-grid">
          {features.map((feature) => (
            <article className="feature-card" key={feature.title}>
              <span className="feature-icon">
                <FontAwesomeIcon icon={feature.icon} aria-hidden="true" />
              </span>
              <h3>{feature.title}</h3>
              <p>{feature.description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="closing-panel">
        <div>
          <span className="eyebrow">Curiosity looks good on you</span>
          <h2>Got five minutes?</h2>
          <p>Make them a little more interesting.</p>
        </div>
        <Link to="/quiz" className="button button--light">
          Start a quiz <span aria-hidden="true">→</span>
        </Link>
      </section>
    </div>
  );
}
