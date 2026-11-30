import React, { useEffect, useMemo, useState } from "react";
import { doc, getDoc, setDoc, Timestamp, updateDoc } from "firebase/firestore";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCamera, faTrophy } from "@fortawesome/free-solid-svg-icons";
import { Link } from "react-router-dom";
import { Spin } from "antd";
import Avatar from "../assets/Avatar.jpg";
import { useAuth } from "../context/AuthContext";
import { db, storage } from "../firebase";

function getProfileFields(user, userData) {
  return {
    firstName: userData?.firstName || "",
    surname: userData?.surname || "",
    email: userData?.email || user?.email || "",
    phoneNumber: userData?.phoneNumber || "",
    gender: userData?.gender || "",
  };
}

function getHistoryEntries(userData) {
  const history = userData?.quizScoreData?.quizScoreHistory;
  if (!history || Array.isArray(history) || typeof history !== "object") {
    return [];
  }

  return Object.entries(history)
    .filter(([, value]) => Array.isArray(value) && value.length >= 4)
    .map(([key, value]) => ({
      key,
      date: String(value[0] || key),
      score: Number(value[1]) || 0,
      category: value[2] || "Quiz",
      difficulty: value[3] || "",
    }))
    .sort((a, b) => {
      const parseDate = (value) => {
        const [date, time = "00:00:00"] = value.split(" ");
        const [day, month, year] = date.split("-");
        return new Date(`${year}-${month}-${day}T${time}`).getTime() || 0;
      };
      return parseDate(b.date) - parseDate(a.date);
    });
}

export default function ProfilePage() {
  const {
    user,
    userData,
    setUserData,
    userDataLoading,
    userDataError,
    refreshUserData,
  } = useAuth();
  const [formData, setFormData] = useState(() =>
    getProfileFields(user, userData)
  );
  const [profilePictureFile, setProfilePictureFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(
    userData?.picture || user?.photoURL || Avatar
  );
  const [isEditingExisting, setIsEditingExisting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const isNewProfile = !userData;
  const isEditing = isNewProfile || isEditingExisting;
  const history = useMemo(() => getHistoryEntries(userData), [userData]);
  const bestScore = history.reduce(
    (best, entry) => Math.max(best, entry.score),
    0
  );

  useEffect(() => {
    setFormData(getProfileFields(user, userData));
    setImagePreview(userData?.picture || user?.photoURL || Avatar);
    setProfilePictureFile(null);
  }, [user, userData]);

  useEffect(
    () => () => {
      if (imagePreview.startsWith("blob:")) {
        URL.revokeObjectURL(imagePreview);
      }
    },
    [imagePreview]
  );

  function handleChange(event) {
    const { name, value } = event.target;
    setFormData((current) => ({ ...current, [name]: value }));
  }

  function handleImageChange(event) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setProfilePictureFile(file);
    setImagePreview(URL.createObjectURL(file));
    setErrorMessage("");
  }

  function handleEdit() {
    setFormData(getProfileFields(user, userData));
    setIsEditingExisting(true);
    setErrorMessage("");
  }

  function handleCancel() {
    setFormData(getProfileFields(user, userData));
    setImagePreview(userData?.picture || user?.photoURL || Avatar);
    setProfilePictureFile(null);
    setIsEditingExisting(false);
    setErrorMessage("");
  }

  async function handleSave(event) {
    event.preventDefault();
    if (!user?.uid) {
      setErrorMessage("Your session has expired. Please sign in again.");
      return;
    }

    setErrorMessage("");
    setIsSaving(true);

    try {
      let picture = userData?.picture || user?.photoURL || Avatar;
      if (profilePictureFile) {
        const imageRef = ref(
          storage,
          `profileImages/${user.uid}/${Date.now()}-${profilePictureFile.name}`
        );
        const snapshot = await uploadBytes(imageRef, profilePictureFile);
        picture = await getDownloadURL(snapshot.ref);
      }

      const profile = {
        ...formData,
        email: formData.email || user.email || "",
        picture,
      };
      const profileRef = doc(db, "userData", user.uid);

      if (isNewProfile) {
        await setDoc(profileRef, {
          ...profile,
          createdAt: Timestamp.now(),
          quizScoreData: {
            quizScore: 0,
            quizCategory: "",
            quizDifficulty: "",
            quizHighestScore: [],
            quizScoreHistory: {},
          },
          quizHistory: [],
          quizData: [],
        });
      } else {
        await updateDoc(profileRef, profile);
      }

      const updatedProfile = await getDoc(profileRef);
      setUserData(updatedProfile.exists() ? updatedProfile.data() : null);
      setProfilePictureFile(null);
      setIsEditingExisting(false);
    } catch (error) {
      console.error("Error saving profile:", error);
      setErrorMessage(
        "We couldn’t save your profile. Check your connection and try again."
      );
    } finally {
      setIsSaving(false);
    }
  }

  if (userDataLoading) {
    return (
      <div className="profile-loading" role="status" aria-label="Loading profile">
        <Spin />
      </div>
    );
  }

  if (userDataError) {
    return (
      <section className="profile-load-error" role="alert">
        <span className="eyebrow">Couldn’t load your profile</span>
        <h1>Your saved details are still safe.</h1>
        <p>Check your connection, then try loading your profile again.</p>
        <button
          type="button"
          className="button button--primary"
          onClick={refreshUserData}
        >
          Try again
        </button>
      </section>
    );
  }

  return (
    <div className="profile-page">
      <Link to="/quiz" className="profile-back-link">
        <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" />
        Back to quizzes
      </Link>

      <header className="profile-heading">
        <div>
          <span className="eyebrow">
            {isNewProfile ? "A good place to start" : "Your Quizzical space"}
          </span>
          <h1>{isNewProfile ? "Set up your profile" : "Your profile"}</h1>
          <p>
            {isNewProfile
              ? "Add a few details to make your account feel like yours."
              : "Your details and quiz progress, all in one place."}
          </p>
        </div>
        {!isNewProfile && !isEditing && (
          <button
            type="button"
            className="button button--primary"
            onClick={handleEdit}
          >
            Edit profile
          </button>
        )}
      </header>

      <div className="profile-layout">
        <section className="profile-card profile-details">
          <div className="profile-card-heading">
            <div className="profile-avatar-wrap">
              <img src={imagePreview} alt="Profile avatar" className="profile-avatar" />
              {isEditing && (
                <label className="profile-avatar-edit" aria-label="Choose a profile photo">
                  <FontAwesomeIcon icon={faCamera} aria-hidden="true" />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    aria-label="Choose a profile photo"
                  />
                </label>
              )}
            </div>
            <div>
              <h2>
                {formData.firstName || user?.displayName || "Your name"}
                {formData.surname ? ` ${formData.surname}` : ""}
              </h2>
              <p>{formData.email || "Add your account email"}</p>
            </div>
          </div>

          <form className="profile-form" onSubmit={handleSave}>
            <div className="profile-form-grid">
              <label className="profile-field">
                <span>First name</span>
                <input
                  type="text"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                  placeholder="Your first name"
                  autoComplete="given-name"
                  required
                  disabled={!isEditing || isSaving}
                />
              </label>
              <label className="profile-field">
                <span>Last name</span>
                <input
                  type="text"
                  name="surname"
                  value={formData.surname}
                  onChange={handleChange}
                  placeholder="Your last name"
                  autoComplete="family-name"
                  disabled={!isEditing || isSaving}
                />
              </label>
              <label className="profile-field profile-field--full">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  autoComplete="email"
                  disabled
                />
                <small>Your sign-in email is managed by your account provider.</small>
              </label>
              <label className="profile-field">
                <span>Phone number</span>
                <input
                  type="tel"
                  name="phoneNumber"
                  value={formData.phoneNumber}
                  onChange={handleChange}
                  placeholder="Optional"
                  autoComplete="tel"
                  disabled={!isEditing || isSaving}
                />
              </label>
              <label className="profile-field">
                <span>Gender</span>
                <select
                  name="gender"
                  value={formData.gender}
                  onChange={handleChange}
                  disabled={!isEditing || isSaving}
                >
                  <option value="">Prefer not to say</option>
                  <option value="Female">Female</option>
                  <option value="Male">Male</option>
                  <option value="Non-binary">Non-binary</option>
                  <option value="Self-describe">Self-describe</option>
                </select>
              </label>
            </div>

            {errorMessage && (
              <p className="form-feedback form-feedback--error" role="alert">
                {errorMessage}
              </p>
            )}

            {isEditing && (
              <div className="profile-form-actions">
                {!isNewProfile && (
                  <button
                    type="button"
                    className="button button--secondary"
                    onClick={handleCancel}
                    disabled={isSaving}
                  >
                    Cancel
                  </button>
                )}
                <button
                  type="submit"
                  className="button button--primary"
                  disabled={isSaving}
                >
                  {isSaving
                    ? "Saving profile…"
                    : isNewProfile
                    ? "Save profile"
                    : "Save changes"}
                </button>
              </div>
            )}
          </form>
        </section>

        <div className="profile-progress-column">
          <section className="profile-stats">
            <article className="profile-stat-card">
              <span className="profile-stat-icon">
                <FontAwesomeIcon icon={faTrophy} aria-hidden="true" />
              </span>
              <span className="profile-stat-label">Quizzes completed</span>
              <strong>{history.length}</strong>
            </article>
            <article className="profile-stat-card">
              <span className="profile-stat-icon profile-stat-icon--warm">
                <FontAwesomeIcon icon={faTrophy} aria-hidden="true" />
              </span>
              <span className="profile-stat-label">Best score</span>
              <strong>{history.length ? `${bestScore}/5` : "—"}</strong>
            </article>
          </section>

          <section className="profile-card profile-history">
            <div className="profile-section-heading">
              <div>
                <span className="eyebrow">Your recent rounds</span>
                <h2>Quiz history</h2>
              </div>
              <Link to="/quiz" className="text-link">
                Play a quiz <span aria-hidden="true">→</span>
              </Link>
            </div>

            {history.length === 0 ? (
              <div className="profile-empty-state">
                <span aria-hidden="true">✦</span>
                <h3>Your first score is waiting</h3>
                <p>Finish a quiz and your recent results will show up here.</p>
                <Link to="/quiz" className="button button--primary">
                  Find a quiz <span aria-hidden="true">→</span>
                </Link>
              </div>
            ) : (
              <div className="profile-history-table-wrap">
                <table className="profile-history-table">
                  <thead>
                    <tr>
                      <th scope="col">Topic</th>
                      <th scope="col">Level</th>
                      <th scope="col">Date</th>
                      <th scope="col">Score</th>
                    </tr>
                  </thead>
                  <tbody>
                    {history.slice(0, 8).map((entry) => (
                      <tr key={entry.key}>
                        <td>{entry.category}</td>
                        <td className="profile-history-level">
                          {entry.difficulty}
                        </td>
                        <td>{entry.date}</td>
                        <td>
                          <strong>{entry.score}/5</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
