const express = require('express');
const router = express.Router();
const carController = require('../controllers/car.controller');

router.get('/cars', carController.getAllCars);
router.post('/cars', carController.addCar);
router.put('/cars/:id', carController.updateCar);
router.delete('/cars/:id', carController.deleteCar);

module.exports = router;
