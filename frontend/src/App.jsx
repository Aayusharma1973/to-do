import { Routes, Route } from "react-router-dom";
import NavBar from "./components/NavBar";
import AddTask from "./components/AddTask";
import TaskList from "./components/TaskList";
import UpdateTask from "./components/UpdateTask";
import Login from "./components/Login";
import Signup from "./components/Signup";
import PrivateRoute from "./components/PrivateRoute";
// import PublicRoute from "./components/PublicRoute";




function App() {
  return (
<Routes>
  <Route path="/" element={<NavBar />}>

    {/* PUBLIC */}
    <Route path="login" element={<Login />} />
    <Route path="signup" element={<Signup />} />

    {/* PROTECTED */}
    <Route element={<PrivateRoute />}>
      <Route index element={<TaskList />} />
      <Route path="add" element={<AddTask />} />
      <Route path="edit/:id" element={<UpdateTask />} />
    </Route>

  </Route>
</Routes>

  );
}

export default App;
