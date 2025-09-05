const Car = require('../models/Car');
const Activity = require('../models/Activity');

exports.getAllCars = async () => {
    const cars = await Car.find({}).lean();
    if (!cars.length) throw new Error('No cars found');
    return cars;
};

exports.addCar = async (carData) => {
    const exists = await Car.findOne({ licensePlate: carData.licensePlate });
    if (exists) throw new Error('License plate already exists');

    const newCar = await Car.create(carData);

    await Activity.create({
        type: 'UPDATE',
        status: 'INFO',
        licensePlate: newCar.licensePlate,
        message: `Added new vehicle: ${newCar.licensePlate}`
    });

    return newCar;
};

exports.updateCar = async (id, data) => {
    const updatedCar = await Car.findByIdAndUpdate(id, data, { new: true });
    if (!updatedCar) throw new Error('Vehicle not found');

    await Activity.create({
        type: 'UPDATE',
        status: 'INFO',
        licensePlate: updatedCar.licensePlate,
        message: `Updated vehicle: ${updatedCar.licensePlate}`
    });

    return updatedCar;
};

exports.deleteCar = async (id) => {
    const car = await Car.findById(id);
    if (!car) throw new Error('Vehicle not found');

    await Car.findByIdAndDelete(id);
    await Activity.create({
        type: 'UPDATE',
        status: 'WARNING',
        licensePlate: car.licensePlate,
        message: `Removed vehicle: ${car.licensePlate}`
    });

    return 'Vehicle deleted successfully';
};
