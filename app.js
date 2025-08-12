//core module
const path = require("path");

//external module
const express = require("express");
const session = require('express-session');
const MongoDBStore = require('connect-mongodb-session')(session);  //both adding module and creating a class called MOngoDBstore
const DB_PATH = "mongodb+srv://sana:sana@deecluster.rps2fdq.mongodb.net/?retryWrites=true&w=majority&appName=DeeCluster";
const multer = require('multer');
const { default: mongoose } = require('mongoose');

//local module
const hostRouter = require("./routes/hostRouter");
const userRouter = require("./routes/userRouter");
const authRouter = require("./routes/authRouter");
const rootDir = require("./utils/pathUtil");
const homeController = require("./controller/error");


const app = express();

app.set("view engine", "ejs"); 
app.set("views", "views"); 

const store = new MongoDBStore({
  uri: DB_PATH,
  collection: 'sessions'
});
// make a collection called session in our MongoDB

const randomString = (length) => {
  const characters = 'abcdefghijklmnopqrstuvwxyz';
  let result = '';
  for (let i = 0; i < length; i++) {
    result += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return result;
}

const storage = multer.diskStorage({     //gives the destination for where the file is stored as well as give the filename
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, randomString(10) + '-' + file.originalname);
  }
});

const fileFilter = (req, file, cb) => {     //returns false if the file send is not image like jpg 
  if (file.mimetype === 'image/png' || file.mimetype === 'image/jpg' || file.mimetype === 'image/jpeg') {
    cb(null, true);
  } else {
    cb(null, false);
  }
}
//why add this again if we have already checked this in our html, accept="image/jpg, image/jpeg, image/png" in our html form -> file type
// so that even if the check/filter is bypassed by the client in the frontend , it ensures that backend has to again check to filter out.

const multerOptions = {
  storage, fileFilter
};


app.use(express.urlencoded());  //use for handling url encoded or text da lkpa
app.use(multer(multerOptions).single('housePhotos'));   //for handling mulipart 
app.use(express.static(path.join(rootDir, "public")));
app.use("/uploads", express.static(path.join(rootDir, 'uploads')))
app.use("/host/uploads", express.static(path.join(rootDir, 'uploads')))
app.use("/home/uploads", express.static(path.join(rootDir, 'uploads')))


app.use(session({
  secret: "dsadsadsadg", 
  resave: false,
  saveUninitialized: true,
  store: store,
}));

app.use((req,res,next) => {
  // req.isLoggedIn = req.get('Cookie')?.split('=')[1] || false;
  // console.log(req.isLoggedIn);
  // next();
  
  req.isLoggedIn = req.session.isLoggedIn;
  next();

});

app.use(userRouter);
app.use("/host", (req, res , next) => {
  if(req.isLoggedIn) {
    next();
  }
  else {
    res.redirect('/');
  }
})
app.use("/host", hostRouter);
app.use(authRouter);




app.use(homeController.error);

const PORT = 3009;

mongoose.connect(DB_PATH).then(() => {
  console.log('Connected to Mongo');
  app.listen(PORT, () => {
    console.log(`Server running on address http://localhost:${PORT}`);
  });
}).catch(err => {
  console.log('Error while connecting to Mongo: ', err);
});