import { Navigate, Outlet } from "react-router-dom";
import { useEffect, useState } from "react";

export default function PrivateRoute() {
  const [isAuth, setIsAuth] = useState(null);

  useEffect(() => {
    fetch("http://localhost:3200/verify-token", {
      credentials: "include",
    })
      .then((res) => res.json())
      .then((data) => setIsAuth(data.authenticated))
      .catch(() => setIsAuth(false));
  }, []);

  if (isAuth === null) return <p>Loading...</p>;

  return isAuth ? <Outlet /> : <Navigate to="/login" />;
}
