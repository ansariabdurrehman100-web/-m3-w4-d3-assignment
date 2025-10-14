const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const auth = require('http-auth');
const bcrypt = require('bcrypt');
const router = express.Router();

const { check, validationResult } = require('express-validator');

// Load Registration model
const Registration = mongoose.model('Registration');

// Basic Auth (optional)
const basic = auth.basic({
  file: path.join(__dirname, '../users.htpasswd'),
});

// ===================== ROUTES ===================== //

// Homepage
router.get('/', (req, res) => {
  res.render('index', { title: 'Registration form' });
});

// Show registration form
router.get('/register', (req, res) => {
  res.render('register', { title: 'Register to Subscribe' });
});

// Show all registrations (protected or open)
router.get('/registrations', async (req, res) => {
  try {
    const registrations = await Registration.find().lean(); // plain JS objects
    res.render('registrants', {
      title: 'All Registrations',
      registrations: registrations || [] // ensure array
    });
  } catch (err) {
    console.error(err);
    res.render('registrants', { title: 'All Registrations', registrations: [] });
  }
});

// Handle form submission
router.post(
  '/register',
  [
    check('name')
      .isLength({ min: 1 })
      .withMessage('Please enter a name'),
    check('email')
      .isLength({ min: 1 })
      .withMessage('Please enter an email'),
  ],
  async(req, res) => {
    const errors = validationResult(req);
    if (errors.isEmpty()) {
      const registration = new Registration(req.body);

      //general Salt to hash password
      const salt=await bcrypt.genSalt(10);
      //set user password to hashed password
     registration.password = await bcrypt.hash(req.body.password, salt);
      registration.save()
        .then(() => {
          res.render('thankyou', { title: 'Thank You!' });
        })
        .catch((err) => {
          console.log(err);
          res.send('Sorry! Something went wrong.');
        });
    } else {
      res.render('form', { 
        title: 'Registration form',
        errors: errors.array(),
        data: req.body,
      });
    }
  }
);

module.exports = router;
