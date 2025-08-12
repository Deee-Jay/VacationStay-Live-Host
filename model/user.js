const mongoose = require('mongoose');
const home = require('./home');

const userSchema = mongoose.Schema({
  firstName: {
    type: String,
    required: [true, 'First name is required']
  },
  lastName: String,
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true
  },
  password: {
    type: String,
    required: [true, 'Password is required']
  },
  userType: {
    type: String,
    enum: ['guest', 'host'],
    default: 'guest'
  },
  favourites: [{
    type: mongoose.Schema.Types.ObjectId,
    ref : 'Home'
  }],

  bookings: [ // <-- ADD THIS SECTION
    {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Home' // Make sure 'Home' matches your Home model name
    }
  ]
});


module.exports = mongoose.model('User',userSchema);