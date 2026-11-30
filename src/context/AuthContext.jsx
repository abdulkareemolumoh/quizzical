import { createContext, useContext, useState, useEffect } from "react";
import { signOut } from "firebase/auth";
import { doc, getDoc } from "firebase/firestore";
import { auth, db } from "../firebase";

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    return JSON.parse(localStorage.getItem("user"));
  });
  const [loggedIn, setLoggedIn] = useState(user ? true : false);
  const [userData, setUserData] = useState(user ? user.userData || null : null);
  const [userDataLoading, setUserDataLoading] = useState(Boolean(user));
  const [userDataError, setUserDataError] = useState(null);
  const [userDataRequest, setUserDataRequest] = useState(0);

  useEffect(() => {
    let isMounted = true;

    const fetchUserData = async () => {
      if (loggedIn && user) {
        setUserDataLoading(true);
        setUserDataError(null);
        try {
          const docSnap = await getDoc(doc(db, "userData", user.uid));
          if (isMounted) {
            setUserData(docSnap.exists() ? docSnap.data() : null);
          }
        } catch (error) {
          console.error("Error fetching user data:", error);
          if (isMounted) {
            setUserDataError(error);
          }
        } finally {
          if (isMounted) {
            setUserDataLoading(false);
          }
        }
      } else if (isMounted) {
        setUserDataLoading(false);
      }
    };

    fetchUserData();
    return () => {
      isMounted = false;
    };
  }, [loggedIn, user, userDataRequest]);

  async function login(user) {
    setLoggedIn(true);
    localStorage.setItem("user", JSON.stringify(user));
    setUser(user);
    setUserData(user.userData || null);
    setUserDataLoading(true);
    setUserDataError(null);
  }

  async function logout() {
    await signOut(auth);
    setLoggedIn(false);
    setUser(null);
    setUserData(null);
    setUserDataLoading(false);
    setUserDataError(null);
    localStorage.removeItem("user");
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        login,
        logout,
        loggedIn,
        userData,
        setUserData,
        userDataLoading,
        userDataError,
        refreshUserData: () => setUserDataRequest((request) => request + 1),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
