//RUN MONGO in Docker: docker-compose up -d
//Inside MongoDB Compass: ConnectionURL = mongodb://localhost:27017/db
const express = require("express");
const seedDB = require('./seedDB');
const app = express();
app.use(express.json());

const employeeRoutes = require("./routes/employeeRoutes");
app.use(employeeRoutes);

const managerRoutes = require("./routes/managerRoutes");
app.use(managerRoutes);

const dayRoutes = require("./routes/dayRoutes");
app.use(dayRoutes);

const timeOffRoutes = require("./routes/timeOffRoutes");
app.use(timeOffRoutes);

const hashedPassword = require("bcrypt").hashSync("1234", 10);
const Manager = require("./models/Manager");
Manager.findOne({ email: "manager@mail.com" }).then(manager => {
    if (!manager) {
        const manager = new Manager({
            firstName: "Manager",
            lastName: "One",
            role: "Manager",
            email: "manager@mail.com",
            password: hashedPassword,
            teams: []
        });
        manager.save();
    }
});

const mongoose = require("mongoose");
mongoose.connect("mongodb://localhost:27017/db");

if (process.env.SEED_DB === 'true') {
    console.log("Starting database seed...");
    seedDB().then(() => {
        console.log("Database seeding completed. Starting server...");
        startServer();
    }).catch(err => {
        console.error("Seeding failed:", err);
    });
} else {
    startServer();
}


function startServer() {
    app.listen(5000, () => {
        console.log("Server started on port 5000");
    });
}