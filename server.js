const express = require("express");
const path = require("path");
const cookieParser = require("cookie-parser");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const db = require("./db");

const app = express();
const PORT = 3000;
const JWT_SECRET = "carhut-secret-key";

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname)));

function getAuthUser(req) {
  try {
    const token = req.cookies.token;
    if (!token) return null;
    return jwt.verify(token, JWT_SECRET);
  } catch {
    return null;
  }
}

app.post("/api/register", async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json({ ok: false, error: "Заповніть всі поля" });
  }
  if (db.findUserByEmail(email)) {
    return res.json({ ok: false, error: "Email вже зареєстрований" });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = db.createUser(name, email, hashedPassword);

  const token = jwt.sign(
    { id: newUser.id, name: newUser.name, email: newUser.email },
    JWT_SECRET,
    { expiresIn: "7d" },
  );

  res.cookie("token", token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
  res.json({ ok: true, name: newUser.name });
});

app.post("/api/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.json({ ok: false, error: "Заповніть всі поля" });
  }

  const user = db.findUserByEmail(email);
  if (!user) {
    return res.json({ ok: false, error: "Користувача не знайдено" });
  }

  const match = await bcrypt.compare(password, user.password);
  if (!match) {
    return res.json({ ok: false, error: "Невірний пароль" });
  }

  const token = jwt.sign(
    { id: user.id, name: user.name, email: user.email },
    JWT_SECRET,
    { expiresIn: "7d" },
  );

  res.cookie("token", token, {
    httpOnly: true,
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });

  res.json({ ok: true, name: user.name });
});

app.get("/api/me", (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.json({ ok: false });
  res.json({ ok: true, name: user.name });
});

app.get("/api/comments", (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const perPage = parseInt(req.query.perPage) || 4;
  const data = db.getCommentsByPage(page, perPage);
  res.json(data);
});

app.post("/api/comments", async (req, res) => {
  const user = getAuthUser(req);
  if (!user) {
    return res.json({ ok: false, error: "Потрібно увійти" });
  }
  const { text } = req.body;
  if (!text || !text.trim()) {
    return res.json({ ok: false, error: "Текст не може бути порожнім" });
  }
  const comment = db.addComment(user.name, text.trim());
  res.json({ ok: true, comment });
});

app.get("/logout", (req, res) => {
  res.clearCookie("token");
  res.redirect("/");
});

app.get("/api/listings", (req, res) => {
  const listings = [
    { id: 1, title: "Toyota Camry 2020", price: "$18,000" },
    { id: 2, title: "Mercedes C-Class 2019", price: "$35,000" },
    { id: 3, title: "Audi A4 2021", price: "$42,000" },
    { id: 4, title: "Ford Explorer 2018", price: "$27,500" },
    { id: 5, title: "VW T-Cross 2022", price: "$22,000" },
  ];
  res.json(listings);
});

app.listen(PORT, () => {
  console.log(`Сервер запущено: http://localhost:${PORT}`);
});
