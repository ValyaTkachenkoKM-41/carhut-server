const fs = require("fs");
const path = require("path");

const USERS_FILE = path.join(__dirname, "data", "users.json");
const COMMENTS_FILE = path.join(__dirname, "data", "comments.json");

function getUsers() {
  return JSON.parse(fs.readFileSync(USERS_FILE, "utf8"));
}

function saveUsers(users) {
  fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2));
}

function findUserByEmail(email) {
  return getUsers().find((u) => u.email === email.toLowerCase());
}

function createUser(name, email, hashedPassword) {
  const users = getUsers();
  const newUser = {
    id: Date.now(),
    name,
    email: email.toLowerCase(),
    password: hashedPassword,
    createdAt: new Date().toISOString(),
  };
  users.push(newUser);
  saveUsers(users);
  return newUser;
}

function getComments() {
  return JSON.parse(fs.readFileSync(COMMENTS_FILE, "utf8"));
}

function saveComments(comments) {
  fs.writeFileSync(COMMENTS_FILE, JSON.stringify(comments, null, 2));
}

function getCommentsByPage(page = 1, perPage = 4) {
  const all = getComments();
  const total = all.length;
  const totalPages = Math.ceil(total / perPage) || 1;
  const items = all.slice((page - 1) * perPage, page * perPage);
  return { items, total, totalPages, page };
}

function addComment(author, text) {
  const comments = getComments();
  const newComment = {
    id: Date.now(),
    author,
    text,
    date: new Date().toISOString().split("T")[0],
  };
  comments.push(newComment);
  saveComments(comments);
  return newComment;
}

module.exports = {
  findUserByEmail,
  createUser,
  getCommentsByPage,
  addComment,
  getComments,
};
