const carService = require('../services/car.service');

exports.getAllCars = async (req, res) => {
    try {
        const cars = await carService.getAllCars();
        res.status(200).json(cars);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.addCar = async (req, res) => {
    try {
        const car = await carService.addCar(req.body);
        res.status(201).json(car);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.updateCar = async (req, res) => {
    try {
        const updated = await carService.updateCar(req.params.id, req.body);
        res.status(200).json(updated);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};

exports.deleteCar = async (req, res) => {
    try {
        const result = await carService.deleteCar(req.params.id);
        res.status(200).json({ message: result });
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
};
