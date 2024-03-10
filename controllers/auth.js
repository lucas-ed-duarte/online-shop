const path = require('path')
const User = require('../models/user')
const bcrypt = require('bcryptjs')
const { validationResult } = require('express-validator')

exports.getLogin = (req, res) => {
    if(req.session.isLoggedIn) {
        res.redirect('/')
    }

    res.render(path.join(__dirname, '..', 'views', 'auth', 'login'), 
    {
        pageTitle: 'Login', 
        activePage: 'Login', 
        errorMessage: null,
        userInput: {
            email: '',
            password: ''
        },
        errorPath: null
    })
    }

exports.postLogin = (req, res) => {
    const email = req.body.email
    const password = req.body.password
    const result = validationResult(req)
    
    if(!result.isEmpty()) {
        const errorMessage = result.array()[0].msg
        const errorPath = result.array()[0].path
        return res.render(path.join(__dirname, '..', 'views', 'auth', 'login'), 
    {
        pageTitle: 'Login', 
        activePage: 'Login', 
        errorMessage: errorMessage,
        userInput: {
            email: email,
            password: password
        },
        errorPath: errorPath
    })
    }

    req.session.user = req.user
    req.session.isLoggedIn = true
    req.session.save(err => {
    console.log(err)
    res.redirect('/')
    })
}


exports.postLogout = (req, res) => {
    req.session.destroy(err => {
        console.log(err)
        res.redirect('/')
    })
}

exports.getSignup = (req, res) => {
    if(req.session.isLoggedIn) {
        res.redirect('/')
    }

    res.render(path.join(__dirname, '..', 'views', 'auth', 'signup'), 
    {
        pageTitle: 'Cadastre-se', 
        activePage: 'signup', 
        errorMessage: null,
        errorPath: null,
        userInput: {
            email: '',
            password: '',
            passwordConfirm: ''
        }
    })
}

exports.postSignup = (req, res) => {
    const email = req.body.email 
    const password = req.body.password
    const passwordConfirm = req.body.passwordConfirm
    const result = validationResult(req)
    
    
    if(!result.isEmpty()) {
        const errorMessage = result.array()[0].msg
        const errorPath = result.array()[0].path
        return res.render(path.join(__dirname, '..', 'views', 'auth', 'signup'), 
    {
        pageTitle: 'Cadastre-se', 
        activePage: 'signup', 
        errorMessage: errorMessage,
        errorPath: errorPath,
        userInput: {
            email: email,
            password: password,
            passwordConfirm: passwordConfirm
        }
    })
    }
    
    bcrypt.hash(password, 12)
    .then(hashedPassword => {
        const user = new User({
            email: email,
            password: hashedPassword
        })
        
        return user.save()
    })
    .then(() => {
        res.redirect('/')
    })
    .catch(err => {
        console.log(err)
    })
}

exports.postDemoLogin = (req, res, next) => {
    User.findById('65e9dfa836a053b2cc4860d5')
    .then(user => {
        req.session.user = user
        req.session.isLoggedIn = true
        req.session.save(err => {
        console.log(err)
        res.redirect('/')
        })
    })
    .catch(err => {
        next(new Error(err))
    })
}