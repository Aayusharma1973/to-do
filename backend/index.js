import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import { ObjectId } from "mongodb";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { connection, collectionName } from "./dbconfig.js";
import { analyzeTaskWithAI } from "./ai.js";


dotenv.config();

const app = express();
const PORT = 3200;

/* ================= MIDDLEWARE ================= */
app.use(express.json());
app.use(cookieParser());
app.use(
  cors({
    origin:"http://localhost:5173",
    credentials: true,
  })
);



/* ================= AUTH MIDDLEWARE ================= */
// (Use later to protect APIs)
const verifyToken = (req, res, next) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ authenticated: false });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // attach user data
    next();
  } catch (err) {
    return res.status(401).json({ authenticated: false });
  }
};

/* ================= TASK APIs ================= */

/* ADD TASK */
app.post("/add-task", verifyToken, async (req, res) => {
  try {
    const db = await connection();
    const collection = db.collection(collectionName);

    const { title, description } = req.body;
    if (!title || !description) {
      return res.status(400).json({ message: "Title and description required" });
    }

    await collection.insertOne({
  title,
  description,
  priority: "Medium",      // default for now
  aiReason: "Not analyzed yet"
});

    res.status(201).json({ message: "Task added successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* GET ALL TASKS */
app.get("/tasks", verifyToken, async (req, res) => {
  try {
    const db = await connection();
    const collection = db.collection(collectionName);
    const tasks = await collection.find({}).toArray();
    res.json(tasks);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* GET SINGLE TASK */
app.get("/task/:id", verifyToken, async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const db = await connection();
    const collection = db.collection(collectionName);

    const task = await collection.findOne({
      _id: new ObjectId(req.params.id),
    });

    if (!task) return res.status(404).json({ message: "Task not found" });
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* UPDATE TASK */
app.put("/update-task/:id", verifyToken, async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const db = await connection();
    const collection = db.collection(collectionName);

    const result = await collection.updateOne(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body }
    );

    if (result.matchedCount === 0)
      return res.status(404).json({ message: "Task not found" });

    res.json({ message: "Task updated successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* DELETE TASK */
app.delete("/delete-task/:id", verifyToken, async (req, res) => {
  try {
    if (!ObjectId.isValid(req.params.id)) {
      return res.status(400).json({ message: "Invalid task ID" });
    }

    const db = await connection();
    const collection = db.collection(collectionName);

    const result = await collection.deleteOne({
      _id: new ObjectId(req.params.id),
    });

    if (result.deletedCount === 0)
      return res.status(404).json({ message: "Task not found" });

    res.json({ message: "Task deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* DELETE MULTIPLE TASKS */
app.post("/delete-multiple", verifyToken, async (req, res) => {
  try {
    const ids = req.body.ids.map((id) => new ObjectId(id));
    const db = await connection();
    const collection = db.collection(collectionName);

    await collection.deleteMany({ _id: { $in: ids } });
    res.json({ message: "Tasks deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* ================= AUTH APIs ================= */

/* SIGNUP */
app.post("/signup", async (req, res) => {
  try {
    const { name, email, password } = req.body;

    const db = await connection();
    const users = db.collection("users");

    const existingUser = await users.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const result = await users.insertOne({
      name,
      email,
      password: hashedPassword,
    });

    const token = jwt.sign(
      { userId: result.insertedId },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

  res.cookie("token", token, {
  httpOnly: true,
  sameSite: "lax",   // ⭐ IMPORTANT
  secure: false,      // ⭐ MUST be false on localhost
  maxAge: 60 * 60 * 1000,
});

    res.status(201).json({ message: "Signup successful" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

/* LOGIN */
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const db = await connection();
    const users = db.collection("users");

    const user = await users.findOne({ email });
    if (!user)
      return res.status(401).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

   res.cookie("token", token, {
  httpOnly: true,
  sameSite: "lax",   // ⭐ IMPORTANT
  secure: false,      // ⭐ MUST be false on localhost
  maxAge: 60 * 60 * 1000,
});

    res.json({ message: "Login successful" });
  } catch (err) {
  console.error("LOGIN ERROR:", err);
  res.status(500).json({ message: "Server error" });
}


});

/* VERIFY JWT TOKEN */
app.get("/verify-token", (req, res) => {
  const token = req.cookies.token;

  if (!token) {
    return res.status(401).json({ authenticated: false });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    res.json({ authenticated: true, user: decoded });
  } catch (error) {
    res.status(401).json({ authenticated: false });
  }
});



app.post("/analyze-task", verifyToken, async (req, res) => {
  try {
    const { title, description } = req.body;

    if (!title || !description) {
      return res.status(400).json({ message: "Title & description required" });
    }

    const analysis = await analyzeTaskWithAI(title, description);
    res.json(analysis);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "AI analysis failed" });
  }
});




/* LOGOUT */
app.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Logged out successfully" });
});





/* ================= SERVER ================= */
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
