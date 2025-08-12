
console.log('APP.JS FILE IS EXECUTING!');

// 🔽 ADD THIS LINE AT THE VERY TOP FOR LOCAL TESTING , not needed in case of deployment
require('dotenv').config();

// core module
const path = require("path");

// external module
const express = require("express");
const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);
const mongoose = require('mongoose');
const multer = require('multer');

// ✅ STEP 1: Cloudinary configuration
const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');

//local module
const hostRouter = require("./routes/hostRouter");
const userRouter = require("./routes/userRouter");
const authRouter = require("./routes/authRouter");
const homeController = require("./controller/error");


const app = express();

// ✅ STEP 2: Configure Cloudinary using environment variables
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET
});

// ✅ STEP 3: Replace local storage with Cloudinary storage for Multer
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'house-uploads', // You can name this folder whatever you want in Cloudinary
    allowed_formats: ['jpeg', 'png', 'jpg'],
  },
});

const fileFilter = (req, file, cb) => {
  if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg') {
    cb(null, true);
  } else {
    cb(null, false);
  }
};

// ✅ STEP 4: Use the new Cloudinary storage in multer options
const multerOptions = {
  storage: storage, // Use the Cloudinary storage engine
  fileFilter: fileFilter
};


// ✅ STEP 5: Use environment variable for the database path
const DB_PATH = process.env.MONGODB_URI;

const store = new MongoDBStore({
  uri: DB_PATH,
  collection: 'sessions'
});

// ✅ STEP 6: Set view engine and use absolute path for views
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views")); // Safer for Vercel


// Middleware setup
app.use(express.urlencoded({ extended: false })); // Use { extended: false } for standard urlencoded
app.use(multer(multerOptions).single('housePhotos'));
app.use(express.static(path.join(__dirname, "public")));

// ✅ STEP 7: REMOVED the app.use("/uploads", ...) lines. They are no longer needed.

app.use(session({
  // ✅ STEP 8: Use environment variable for session secret
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false, // Changed to false for better practice
  store: store,
}));

// Your existing middleware and routers (these are fine)
app.use((req, res, next) => {
  req.isLoggedIn = req.session.isLoggedIn;
  next();
});

app.use(userRouter);
app.use("/host", (req, res, next) => {
  if (req.isLoggedIn) {
    next();
  } else {
    res.redirect('/');
  }
});
app.use("/host", hostRouter);
app.use(authRouter);

app.use(homeController.error);


// ✅ STEP 9: Connect to mongoose and then EXPORT the app for Vercel
mongoose.connect(DB_PATH)
  .then(() => {
    console.log('Successfully connected to MongoDB Atlas!');
  })
  .catch(err => {
    console.error('Error while connecting to MongoDB:', err);
  });

// This is the final and most important change for Vercel deployment
module.exports = app;