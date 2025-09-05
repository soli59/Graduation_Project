const express = require('express');
const multer = require('multer');
const router = express.Router();

const uploadController = require('../controllers/upload.controller');

const storage = multer.memoryStorage();
const upload = multer({ storage });

router.post('/process-image', upload.single('file'), uploadController.processImage);

module.exports = router;
