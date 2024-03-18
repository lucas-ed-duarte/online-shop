require('dotenv').config()
const User = require('./models/user')
const express = require('express')
const helmet = require('helmet')
const path = require('path')
const bodyParser = require('body-parser')
const multer = require('multer')
const mongoose = require('mongoose')
const { csrfSync } = require("csrf-sync")
const { generateToken } = csrfSync()
const session = require('express-session')
const MongoDBStore = require('connect-mongodb-session')(session)
const MONGO_URI = `mongodb+srv://${process.env.MONGO_USER}:${process.env.MONGO_PASSWORD}@cluster0.v8f3lt2.mongodb.net/${process.env.MONGO_DEFAULT_DATABASE}`
const store = new MongoDBStore({uri: MONGO_URI, collection: 'sessions'})
const flash = require('connect-flash')
const shopRoutes = require('./routes/shop')
const adminRoutes = require('./routes/admin')
const authRoutes = require('./routes/auth')
const errorController = require('./controllers/error')
const app = express()

const fileStorage = multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, 'images');
    },
    filename: (req, file, cb) => {
      cb(null, new Date().toISOString().replace(/:/g, "-") + "-" + file.originalname);
    }
  })
  
  const fileFilter = (req, file, cb) => {
    if (
      file.mimetype === 'image/png' ||
      file.mimetype === 'image/jpg' ||
      file.mimetype === 'image/jpeg'
    ) {
      cb(null, true);
    } else {
      cb(null, false);
    }
  };

app.use(helmet())
app.use(express.static('public'))
app.use('/images', express.static('images'))
app.use(bodyParser.urlencoded({extended: true}))
app.use(multer({storage: fileStorage, fileFilter: fileFilter}).single('productImage'))
app.use(session({secret: 'My secret', resave: false, saveUninitialized: false, store: store}))
app.use(flash())
app.set('view engine', 'ejs');
app.set('views', './views');

app.use((req, res, next) => {
    res.locals.isLoggedIn = req.session.isLoggedIn
    res.locals.csrfToken = generateToken(req)
    next()
})

app.use((req, res, next) => {
    if(!req.session.user) {
      return next()
    }
    
    User.findById(req.session.user._id)
    .then(user => {
        req.user = user
        next()
    })
    .catch(err => {
      console.log(err)
        next(new Error(err))
    })
})

app.use(shopRoutes)
app.use('/admin', adminRoutes)
app.use(authRoutes)
app.use(errorController.get404)
app.use(errorController.get500)

mongoose.connect(MONGO_URI)
.then(() => {
    app.listen(process.env.PORT || 3000, () => {
    })
})