const { default: mongoose } = require("mongoose");
const Home = require("../model/home");
const User = require("../model/user");

exports.getIndex = (req, res, next) => {
  Home.find().then((homes) => {
    //.then for after recieving the promise (we get our homes array)
    res.render("store/index", {
      registeredHomes: homes,
      pageTitle: "idx",
      currentPage: "index",
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  });
};

exports.getHome = (req, res, next) => {
  Home.find().then((homes) => {
    res.render("store/homeList", {
      registeredHomes: homes,
      pageTitle: "airbnb Home",
      currentPage: "Home",
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  });
};

exports.getBookings = (req, res, next) => {
  Home.find().then((homes) => {
    res.render("store/bookings", {
      registeredHomes: homes,
      pageTitle: "Booking page",
      currentPage: "Bookings",
      isLoggedIn: req.isLoggedIn,
      user: req.session.user,
    });
  });
};

exports.getDetails = (req, res, next) => {
  const homeKaId = req.params.homeIDY;

  // Validate if the ID is a valid ObjectId
  if (!mongoose.Types.ObjectId.isValid(homeKaId)) {
    return res.redirect("/homes");
  }

  Home.findById(homeKaId)
    .then((HomeFound) => {
      if (!HomeFound) {
        res.redirect("/homes");
      } else {
        res.render("store/home-details", {
          pageTitle: "details of home",
          currentPage: "Home",
          HomeFound: HomeFound,
          isLoggedIn: req.isLoggedIn,
          user: req.session.user,
        });
      }
    })
    .catch((err) => {
      console.log("Error fetching home details:", err);
      res.redirect("/homes");
    });
};

exports.getFavourite = async (req, res, next) => {
  const userID = req.session.user._id;
  const ourUser = await User.findById(userID).populate("favourites");
  // but i want the whole favourites , housename , houseprice as an array this can be given by user.favourites since we have access to the specific user and after the findbyId populate it gives me all the homes details
  res.render("store/favourite-list", {
    favouriteHomes: ourUser.favourites,
    pageTitle: "My Favourites",
    currentPage: "favourites",
    isLoggedIn: req.isLoggedIn,
    user: req.session.user,
  });
};

exports.postAddToFavourite = async (req, res, next) => {
  const homeId = req.body.id;
  const userID = req.session.user._id;
  const ourUser = await User.findById(userID);
  //console.log(ourUser)

  if (!ourUser.favourites.includes(homeId)) {
    //to ensure no two duplicate homes are there
    ourUser.favourites.push(homeId);
    await ourUser.save();
    console.log(ourUser);
  }
  res.redirect("/favourites");
};

exports.postDeleteFavourite = async (req, res, next) => {
  const homeID = req.body.id;
  const userId = req.session.user._id;
  const ourUser = await User.findById(userId);
  ourUser.favourites = ourUser.favourites.filter((fav) => fav != homeID);
  await ourUser.save();
  res.redirect("/favourites");
};
