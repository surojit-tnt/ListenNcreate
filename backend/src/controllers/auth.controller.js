const userModel = require('../models/user.model')
const jwt = require('jsonwebtoken')
const bcrypt = require('bcryptjs')

async function registerUser(req, res) {
    const {username, email, password, role='user'} = req.body;

    const isUserAlredyExists = await userModel.findOne({
        $or: [
            {username},
            {email},
        ]
    })

    if(isUserAlredyExists){
        return res.status(409).json({msg:'user already exists'})
    }

    const hash = await bcrypt.hash(password, 10)

    const user = await userModel.create({
        username,email,password:hash,role
    })

    const token = jwt.sign({
        id:user._id,
        role: user.role
    },process.env.JWT_SECRET)

    res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000
})
    return res.status(201).json({
        msg:"user created..."
    })
    
}

async function loginUser(req,res) {
    const {username,email,password} = req.body

    const user = await userModel.findOne({
        $or:[
            {username},
            {email
            }
        ]
    })

    if(!user){
        return res.status(401).json({msg: "invalid credentials"})

    }

    const isPasswordValid = await bcrypt.compare(password,user.password)
    if(!isPasswordValid){
        return res.status(401).json({msg:"invalid credentials"})
    }

    const token = jwt.sign({
        id:user._id,
        role: user.role
    },process.env.JWT_SECRET)

   res.cookie("token", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 24 * 60 * 60 * 1000
})

    res.status(201).json({
        msg:"login successful",
        user:{
            id: user._id,
            username:user.username,
            email: user.email,
            role:user.role
        }
    })
    


}


module.exports = {registerUser,loginUser}