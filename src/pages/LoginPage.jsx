import React, { useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
} from "firebase/auth";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faGoogle } from "@fortawesome/free-brands-svg-icons";
import { faArrowLeft, faBolt } from "@fortawesome/free-solid-svg-icons";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { auth } from "../firebase";
import { useAuth } from "../context/AuthContext";

function getAuthErrorMessage(error) {
  switch (error.code) {
    case "auth/email-already-in-use":
      return "An account already uses this email. Try signing in instead.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "That email and password don’t match. Please try again.";
    case "auth/invalid-email":
      return "Enter a valid email address.";
    case "auth/weak-password":
      return "Choose a password with at least 6 characters.";
    case "auth/too-many-requests":
      return "Too many attempts. Please wait a moment and try again.";
    case "auth/popup-closed-by-user":
      return "The sign-in window was closed before finishing.";
    default:
      return "We couldn’t complete that request. Please try again.";
  }
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("signIn");
  const [pendingAction, setPendingAction] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [notice, setNotice] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const isSignUp = mode === "signUp";
  const returnTo = location.state?.from;
  const destination = isSignUp
    ? "/profilePage"
    : returnTo
    ? `${returnTo.pathname || "/quiz"}${returnTo.search || ""}`
    : "/quiz";

  function changeMode(nextMode) {
    setMode(nextMode);
    setPassword("");
    setErrorMessage("");
    setNotice("");
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setErrorMessage("");
    setNotice("");
    setPendingAction("email");

    try {
      const credential = isSignUp
        ? await createUserWithEmailAndPassword(auth, email, password)
        : await signInWithEmailAndPassword(auth, email, password);
      await login(credential.user);
      navigate(destination, { replace: true });
    } catch (error) {
      console.error("Email authentication failed:", error);
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setPendingAction("");
    }
  }

  async function handleGoogleSignIn() {
    setErrorMessage("");
    setNotice("");
    setPendingAction("google");

    try {
      const result = await signInWithPopup(auth, new GoogleAuthProvider());
      await login(result.user);
      navigate(destination, { replace: true });
    } catch (error) {
      console.error("Google authentication failed:", error);
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setPendingAction("");
    }
  }

  async function handlePasswordReset() {
    setErrorMessage("");
    setNotice("");

    if (!email.trim()) {
      setErrorMessage("Enter your email address first, then request a reset.");
      return;
    }

    setPendingAction("reset");
    try {
      await sendPasswordResetEmail(auth, email.trim());
      setNotice("If an account exists for that email, a reset link is on its way.");
    } catch (error) {
      console.error("Password reset request failed:", error);
      setErrorMessage(getAuthErrorMessage(error));
    } finally {
      setPendingAction("");
    }
  }

  const isPending = pendingAction !== "";

  return (
    <div className="auth-page">
      <section className="auth-aside">
        <Link to="/" className="auth-back-link">
          <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
          Back to home
        </Link>
        <div className="auth-aside-content">
          <span className="eyebrow">
            <FontAwesomeIcon icon={faBolt} aria-hidden="true" />
            A little curiosity goes a long way
          </span>
          <h1>Make room for a brighter brain break.</h1>
          <p>
            Pick a topic, play a quick round, and keep track of the things
            you’ve learned along the way.
          </p>
          <div className="auth-aside-note">
            <span aria-hidden="true">✦</span>
            <span>Five questions. A fresh perspective.</span>
          </div>
        </div>
        <span className="auth-aside-footer">Quizzical · Learn something fun</span>
      </section>

      <section className="auth-content" aria-labelledby="auth-heading">
        <div className="auth-card">
          <span className="auth-mobile-brand">Quizzical</span>
          <span className="eyebrow">{isSignUp ? "Join the fun" : "Welcome back"}</span>
          <h2 id="auth-heading">
            {isSignUp ? "Create your account" : "Sign in to Quizzical"}
          </h2>
          <p className="auth-description">
            {isSignUp
              ? "Save your scores and make every round your own."
              : "Your next quick challenge is just around the corner."}
          </p>

          <button
            type="button"
            className="auth-google-button"
            onClick={handleGoogleSignIn}
            disabled={isPending}
          >
            <FontAwesomeIcon icon={faGoogle} aria-hidden="true" />
            Continue with Google
          </button>

          <div className="auth-divider">
            <span>or continue with email</span>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label className="auth-field">
              <span>Email address</span>
              <input
                type="email"
                name="email"
                placeholder="you@example.com"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                disabled={isPending}
              />
            </label>

            <label className="auth-field">
              <span>Password</span>
              <input
                type="password"
                name="password"
                placeholder="At least 6 characters"
                autoComplete={isSignUp ? "new-password" : "current-password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                minLength={6}
                required
                disabled={isPending}
              />
            </label>

            {!isSignUp && (
              <button
                type="button"
                className="auth-text-button auth-reset-button"
                onClick={handlePasswordReset}
                disabled={isPending}
              >
                {pendingAction === "reset" ? "Sending reset link…" : "Forgot password?"}
              </button>
            )}

            {errorMessage && (
              <p className="form-feedback form-feedback--error" role="alert">
                {errorMessage}
              </p>
            )}
            {notice && (
              <p className="form-feedback form-feedback--success" role="status">
                {notice}
              </p>
            )}

            <button
              type="submit"
              className="button button--primary auth-submit"
              disabled={isPending}
            >
              {pendingAction === "email"
                ? isSignUp
                  ? "Creating account…"
                  : "Signing in…"
                : isSignUp
                ? "Create account"
                : "Sign in"}
              {!isPending && <span aria-hidden="true">→</span>}
            </button>
          </form>

          <p className="auth-switch-mode">
            {isSignUp ? "Already have an account?" : "New to Quizzical?"}{" "}
            <button
              type="button"
              className="auth-text-button"
              onClick={() => changeMode(isSignUp ? "signIn" : "signUp")}
              disabled={isPending}
            >
              {isSignUp ? "Sign in" : "Create an account"}
            </button>
          </p>
        </div>
      </section>
    </div>
  );
}
