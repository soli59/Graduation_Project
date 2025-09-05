const axios = require('axios');
const FormData = require('form-data');
const Car = require('../models/Car');
const Activity = require('../models/Activity');

exports.processImage = async (req, res) => {
    if (!req.file) return res.status(400).json({ error: 'No file uploaded' });

    try {
        const formData = new FormData();
        formData.append('file', req.file.buffer, { filename: req.file.originalname });

        const fastapiResponse = await axios.post(
            'http://127.0.0.1:8000/analyze_license_plate/',
            formData,
            { headers: formData.getHeaders() }
        );

        const licensePlate = fastapiResponse.data.license_plate;
        const result = await Car.findOne({ licensePlate });

        if (result) {
            await Activity.create({
                type: 'SCAN', status: 'AUTHORIZED', licensePlate,
                message: 'License plate scanned and found in database'
            });
            return res.status(200).json({ message: 'License plate found', data: result });
        } else {
            await Activity.create({
                type: 'SCAN', status: 'NOT_FOUND', licensePlate,
                message: `License plate ${licensePlate} not found in database`
            });
            return res.status(404).json({ error: `License plate "${licensePlate}" not found`, licensePlate });
        }
    } catch (error) {
        console.error('Error:', error.message);
        await Activity.create({
            type: 'SCAN', status: 'ERROR', licensePlate: 'Unknown',
            message: 'Error processing license plate image'
        });
        res.status(500).json({ error: 'Internal Server Error' });
    }
};