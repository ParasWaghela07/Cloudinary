const express = require('express');
const app = express();
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();
const cloudinary = require('cloudinary').v2;
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('./user.js')

const PORT = process.env.PORT || 5000;

app.use(cors({
    origin: 'http://localhost:5173',
    credentials: true
}));
app.use(express.json());

// MongoDB connect
mongoose.connect(process.env.mongourl)
    .then(() => console.log("MongoDB connected"))
    .catch((e) => console.log("Error while connecting mongoDB:", e));

// Cloudinary config
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET
});

// Multer setup (disk storage)
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/"); // temporary folder
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    }
});

const upload = multer({ storage });

// Upload route
app.post('/newupload', upload.single("profilePic"), async (req, res) => {
    try {
        const { name } = req.body;

        if (!req.file) {
            return res.status(400).json({ error: "No file uploaded" });
        }
        console.log(req.file);
        // Upload file to Cloudinary
        const result = await cloudinary.uploader.upload(req.file.path, {
            folder: "TestFolder"
        });

        // Delete local file after upload
        fs.unlink(req.file.path, (err) => {
            if (err) console.error("Error deleting local file:", err);
        });

        // Save user in MongoDB
        const newUser=await User.create({
            name,
            profile:result.secure_url
        })

        res.json({
            success: true,
            message: "User uploaded successfully",
            user: newUser
        });

    } catch (e) {
        console.error("Error while newupload", e);
        res.status(500).json({ error: "Upload failed" });
    }
});

app.listen(PORT, () => {
    console.log(`Server is running on PORT ${PORT}`);
});
