const jwt = require('jsonwebtoken')
const mongoose = require('mongoose')


async function verifyArtist(req, res,next) {
    const token = req.cookies.token

    if (!token) {
        return res.status(403).json({ msg: "Forbidden" })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        // console.log(decoded.role);


        if (decoded.role !== "artist") {
            return res.status(403).json({
                msg: 'u r not an artist, access denied!'
            })
        }

        req.user = decoded
        next()
    }
    catch (err) {
        console.log(err);

        return res.status(401).json({ msg: 'unathorized...' })
    }


}

async function authUser(req,res,next) {
    const token = req.cookies.token

    if(!token){
        return res.status(403).json({ msg: "Forbidden" })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        console.log(decoded.role);
        // console.log(decoded.user);
        

        if (decoded.role !== "user") {
            console.log(decoded.role);
            
            return res.status(403).json({
                msg: 'u r not an user, access denied!'
            })
        }

        req.user = decoded
        next()
    }
    catch (err) {
        console.log(err);

        return res.status(401).json({ msg: 'unathorized...' })
    }
}



module.exports = {verifyArtist, authUser}
