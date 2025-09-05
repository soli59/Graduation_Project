const mongoose = require('mongoose');

const carSchema = new mongoose.Schema({
    licensePlate: String,
    owner: String,
    carModel: String,
    carManufacturer: String,
    carColor: String,
    yearOfMake: String,
    registrationDate: String,
    expireDate: String
});

 const Car = mongoose.model('cars', carSchema);
 module.exports= Car

