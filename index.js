const express = require('express');
const multer = require('multer');
const path = require('path');
const session = require('express-session');

const app = express();

// Storage (videos)
const storage = multer.diskStorage({
    destination: 'uploads/',
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));

app.use(session({
    secret: 'hirebell-secret',
    resave: false,
    saveUninitialized: true
}));

app.set('view engine', 'ejs');

// In-memory storage
let professionals = [];
let users = [];

// 🔹 Home (Hirer Dashboard)
app.get('/', (req, res) => {
    res.render('index', {
        professionals,
        user: req.session.user
    });
});

// 🔹 Register Page
app.get('/register', (req, res) => {
    res.render('register');
});

// 🔹 Login Page
app.get('/login', (req, res) => {
    res.render('login');
});

// 🔹 Register Logic
app.post('/register', (req, res) => {
    const { username, password, role } = req.body;

    users.push({ username, password, role });

    res.send("Registered ✅ <a href='/login'>Login</a>");
});

// 🔹 Login Logic
app.post('/login', (req, res) => {
    const { username, password } = req.body;

    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
        req.session.user = user;

        if (user.role === "pro") {
            res.redirect('/pro');
        } else {
            res.redirect('/');
        }
    } else {
        res.send("Invalid login ❌");
    }
});

// 🔹 Logout
app.get('/logout', (req, res) => {
    req.session.destroy();
    res.redirect('/login');
});

// 🔹 Professional Page (Protected)
app.get('/pro', (req, res) => {
    if (!req.session.user || req.session.user.role !== "pro") {
        return res.redirect('/login');
    }

    res.render('pro');
});

// 🔹 Upload Profile
app.post('/upload', upload.single('video'), (req, res) => {
    if (!req.session.user) return res.redirect('/login');

    const { name, skill, phone } = req.body;

    professionals.push({
        name,
        skill,
        phone,
        video: req.file.filename
    });

    res.send("Profile Created ✅ <br><a href='/'>Go Home</a>");
});

// Start server
app.listen(3000, () => {
    console.log("Server running at http://localhost:3000");
});