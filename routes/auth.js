const authController = require('../controllers/auth')
const User = require('../models/user')
const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const { body } = require('express-validator')
const { csrfSync } = require("csrf-sync")
const { csrfSynchronisedProtection } = csrfSync({
    getTokenFromRequest: (req) => {
      return req.body["CSRFToken"]
    }
  })


router.get('/login', authController.getLogin)

router.post('/login', [body('email')
.isEmail()
.withMessage('Email inválido.')
.normalizeEmail()
.custom((value, {req}) => {
  return User.findOne({email: value})
  .then(user => {
      if(!user) {
          return Promise.reject('Nenhuma conta associada a este email encontrada.')
      }
      req.user = user
      return true
  })
}), body('password')
.trim()
.custom((value, {req}) => {
  return bcrypt.compare(value, req.user.password)
  .then(result => {
      if(!result) {
          return Promise.reject('Senha incorreta.')
      }
      return true
  })
})], csrfSynchronisedProtection, authController.postLogin)

router.post('/logout', csrfSynchronisedProtection, authController.postLogout)

router.get('/signup', authController.getSignup)

router.post('/signup', [body('email')
.isEmail()
.withMessage('Email inválido.')
.normalizeEmail()
.custom(value => {
  return User.findOne({email: value})
  .then(user => {
      if(user) {
          return Promise.reject('Uma conta associada a esse email já existe.')
      } 
      return true
    })
}), body('password')
.trim()
.isLength({min: 8})
.withMessage('Sua senha precisa ter no mínimo 8 caractéres.'), body('passwordConfirm')
.trim()
.custom((value, {req}) => {
  if(value !== req.body.password) {
    throw new Error('Os valores de senha precisam ser iguais.')
  }
  return true
})], csrfSynchronisedProtection, authController.postSignup)

router.post('/demo-login', authController.postDemoLogin)

module.exports = router