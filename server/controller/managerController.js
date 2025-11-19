//These are our Database tables
const Team = require('../models/Team');
const Employee = require('../models/Employee');
const Manager = require('../models/Manager');
const TimeOff = require('../models/TimeOff');

const getManagerByEmail = async (req, res) => {
    const { email } = req.query;
    console.log(email);

    try {
        const manager = await Manager.findOne({
            email: email
        });

        if (!manager) {
            return res.status(404).json({ error: "Manager not found" });
        }

        res.status(200).json(manager);
    } catch (error) {
        res.status(500).json({ error: "Error fetching manager" });
    }
};

const getAllTeams = async (req, res) => {
    const { email } = req.query;
    console.log(email);

    try {
        const manager = await Manager.findOne({
            email: email
        });

        if (!manager) {
            return res.status(404).json({ error: "Manager not found" });
        }

        const teams = await Team.find({
            manager: manager._id
        });

        res.status(200).json(teams);

    } catch (error) {
        res.status(500).json({ error: "Error fetching teams" });
    }
}

const getAllTimeOffsFromTeam = async (req, res) => {
    const { email } = req.query; // email of the manager

    const manager = await Manager.findOne({
        email: email
    });

    // get all teams of the manager
    const teams = await Team.find({
        manager: manager._id
    });

    // get all employees of the teams
    const employees = await Employee.find({
        team: {
            $in: teams.map(team => team._id)
        }
    });

    // get all time offs of the employees
    const timeOffs = await TimeOff.find({
        employee: {
            $in: employees.map(employee => employee._id)
        }
    });

    console.log("TimeOffs: " + employees);

    //return teams and time offs
    res.status(200).json({ teams, timeOffs, employees });
}

const createTeam = async (req, res) => {
    const { name, managerId, memberIds } = req.body;

    try{
        const managerExists = await Manager.findById(managerId);
        if(!managerExists) {
            return res.status(404).json({ error: "Manager not found" });
        }

        //Verify all members exist
        const members = await Employee.find({ _id: { $in: memberIds } });
        if(members.length !== memberIds.length) {
            return res.status(404).json({ error: "One or more members not found" });
        }

        //create a Team
        const team = new Team({
            name,
            manager: managerId,
            employees: memberIds
        });

        //check if team already exists
        const teamExists = await Team.findOne({ name: name });
        if(teamExists) {
            return res.status(400).json({ error: "Team already exists" });
        }

        await team.save();

        //get manager by id
        const manager = await Manager.findById(managerId);
        manager.teams.push(team._id);
        await manager.save();
        
        //Update team reference members
        await Employee.updateMany(
            { _id: { $in: memberIds } },
            { $set: { team: team._id } }
        );

        //return the created team
        res.status(201).json(team);
    } catch (error) {
        res.status(500).json({ error: "Error creating team" });
    }
};

const deleteTeam = async (req, res) => {
    const { teamId } = req.params;

    try {
        const team = await Team.findById(teamId);
        if (!team) {
            return res.status(404).json({ error: "Team not found" });
        }

        // Remove team reference from manager
        await Manager.findByIdAndUpdate(team.manager, { $pull: { teams: team._id } });

        // Remove team reference from employees
        await Employee.updateMany(
            { team: teamId },
            { $unset: { team: "" } }
        );

        // Delete the team
        await Team.deleteOne({ _id: teamId });

        res.status(200).json({ message: "Team deleted successfully" });
    } catch (error) {
        res.status(500).json({ error: "Error deleting team" });
    }
};

const addMember = async (req, res) => {
    const { teamId } = req.params;
    const { employeeId } = req.body;

    try{ 
        const team = await Team.findById(teamId);
        if(!team) {
            return res.status(404).json({ error: "Team not found" });
        }

        const employee = await Employee.findById(employeeId);
        if(!employee) {
            return res.status(404).json({ error: "Employee not found" });
        }

        //add member to team
        team.employees.push(employeeId);
        await team.save();

        //Update team reference in employee
        await Employee.findByIdAndUpdate(employeeId, { $set: { team: team._id } });

        res.status(200).json({ message: "Member added successfully" });
    } catch(error) {
        res.status(500).json({ error: "Error adding member to team" });
    }
};

const removeMember = async(req, res) => {
    const { teamId } = req.params;
    const { employeeId } = req.body;

    console.log(teamId, employeeId);

    try{
        const team = await Team.findById(teamId);
        if(!team) {
            return res.status(404).json({ error: "Team not found" });
        }

        team.employees = team.employees.filter(id => id.toString() !== employeeId);
        await team.save();

        //Remove team reference from employee
        await Employee.findByIdAndUpdate(employeeId, { $unset: { team: "" } });

        res.status(200).json({ message: "Member removed successfully" });
    } catch(error) {
        res.status(500).json({ error: "Error removing member from team" });
    }
};

module.exports = { getManagerByEmail, getAllTeams, createTeam, deleteTeam, addMember, removeMember, getAllTimeOffsFromTeam };