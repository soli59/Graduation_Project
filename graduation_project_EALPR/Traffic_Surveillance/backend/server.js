const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const morgan = require('morgan');
const app = express();
const activityRoutes= require('./routes/activity.routes')
const authRoutes= require('./routes/auth.routes')
const carRoutes= require('./routes/car.routes')
const uploadRoutes= require('./routes/upload.routes')
const userRoutes= require('./routes/user.routes')


require('dotenv').config();

app.use(cors());
app.use(morgan('dev'));
app.use(express.json());
const { expressjwt } = require('express-jwt');

const apiJwtMiddleware = expressjwt({
  secret: "aaf2e1533505898bbb07257baa458af79231a415c315dfc69a0c3ff1512c5652",
  algorithms: ['HS256'],
  requestProperty: 'user',
}).unless({
  path: ['/login', '/validate-email', '/verify-otp', '/confirm-password'],
});

app.use(apiJwtMiddleware);
app.use('/',activityRoutes)
app.use('/',authRoutes)
app.use('/',carRoutes)
app.use('/',uploadRoutes)
app.use('/',userRoutes)

app.use((err, req, res, next) => {
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  next(err);
});

app.listen(3000, () => {
  const MONGODB_URI = process.env.MONGODB_URI

  mongoose.connect(MONGODB_URI);

  const db = mongoose.connection;
  db.on('error', (error) => {
    console.error('MongoDB connection error:', error);
  });
  db.once('open', () => {
    console.log('Connected to MongoDB');
  });

  console.log('Server listening on port 3000');
});
