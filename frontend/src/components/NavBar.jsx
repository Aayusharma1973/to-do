import { Link, Outlet, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import "../style/navbar.css";

function NavBar() {
  const [isAuth, setIsAuth] = useState(false);
  const navigate = useNavigate();

  // 🔐 Check login status on page load
  useEffect(() => {
    fetch("http://localhost:3200/verify-token", {
      credentials: "include",
    })
      .then((res) => {
        if (res.ok) setIsAuth(true);
        else setIsAuth(false);
      })
      .catch(() => setIsAuth(false));
  }, []);

  // 🚪 Logout handler
  const handleLogout = async () => {
    await fetch("http://localhost:3200/logout", {
      method: "POST",
      credentials: "include",
    });

    setIsAuth(false);
    navigate("/login");
  };

  return (
    <>
      <nav className="navbar">
        <div className="logo">To Do App</div>

        <ul className="nav-links">
          {!isAuth ? (
            <>
              <li><Link to="/login">Login</Link></li>
              <li><Link to="/signup">Signup</Link></li>
            </>
          ) : (
            <>
              <li><Link to="/">List</Link></li>
              <li><Link to="/add">Add Task</Link></li>
              <li>
                <button onClick={handleLogout} className="logout-btn">
                  Logout
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>

      {/* 🔽 VERY IMPORTANT */}
      <Outlet />
    </>
  );
}

export default NavBar;
