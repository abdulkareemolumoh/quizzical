import React from "react";
import { Link, useRouteError } from "react-router-dom";

function ErrorElement({ notFound = false }) {
  const error = useRouteError();
  const status = error?.status;
  const isNotFound = notFound || status === 404;

  return (
    <main className="error-page">
      <span className="error-code">{isNotFound ? "404" : "Oh no"}</span>
      <span className="eyebrow">
        {isNotFound ? "This page wandered off" : "A little hiccup"}
      </span>
      <h1>
        {isNotFound
          ? "We couldn’t find that page."
          : "Something didn’t go as planned."}
      </h1>
      <p>
        {isNotFound
          ? "The link may be out of date, or the page may have moved."
          : "Try heading back and giving it another go."}
      </p>
      <div className="error-actions">
        <Link to="/" className="button button--secondary">
          Go home
        </Link>
        <Link to="/quiz" className="button button--primary">
          Explore quizzes <span aria-hidden="true">→</span>
        </Link>
      </div>
    </main>
  );
}

export default ErrorElement;
