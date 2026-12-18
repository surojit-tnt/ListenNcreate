const mongoose = require('mongoose')

const userSchema = new mongoose.Schema({
    username: {
        type: String,
        uinque: true,
        required: true
    },
    email:{
        type: String,
        uinque: true,
        required: true

    },
    password: String,
    role: {
        type: String,
        enum: ['user','artist'],
        default:'user',
        
    }
})

const userModel = mongoose.model('user', userSchema)

module.exports = userModel