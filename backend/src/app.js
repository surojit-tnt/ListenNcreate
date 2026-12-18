const express = require('express');
const cookieParser = require('cookie-parser');
const authRoutes = require('./routes/auth.router')
const musicRoute = require('./routes/music.router')

const app = express()
app.use(express.json())
app.use(cookieParser())
app.use("/api/auth",authRoutes)
app.use("/api/music",musicRoute)





module.exports = app