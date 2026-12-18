const musicModel = require('../models/music.model')
const { uploadFile } = require('../services/storage.service')
const jwt = require('jsonwebtoken')
const albumModel = require('../models/album.model')

async function createMusic(req, res){
       
        const { title } = req.body;
        const file = req.file

        const result = await uploadFile(file.buffer.toString('base64'));
        const music = await musicModel.create({
            uri: result.url,
            title,
            artist: req.user.id
        })
        
        console.log('returning now..');
         res.status(201).json({
            msg: "music created successfully",
            music: {
                id: music._id,
                uri: music.uri,
                title: music.title,
                artist: music.artist
            }
        })

}

async function createAlbum(req,res) {
        const {title , musicIds}= req.body;

        const album = await albumModel.create({
            title,
            artist:req.user.id,
            musics:musicIds,
        })

        res.status(201).json({
            msg: "album created successfully",
            music: {
                id: album._id,
            
                title: album.title,
                artist: album.artist,
                musics: album.musics,
            }
        })


    
}

async function getAllMusics(req,res) {
    const musics = await musicModel.find()
    .limit(4).populate("artist","username email")
    

    res.status(200).json({
        msg:"musics fetched successfully",
        musics: musics
    })
}

async function getAllAlbum(req,res) {
    const albums = await albumModel.find()
    .limit(5)
    
    .populate("artist","username email").populate("musics")
    

    res.status(200).json({
        msg:"musics fetched successfully",
        album: albums
    })
}


module.exports = { createMusic, createAlbum, getAllMusics,getAllAlbum}