import { useEffect, useState } from "react";
import TeamSidebar from "./TeamSidebar";
import ScheduleForm from "./ScheduleForm";
import CalendarHeader from "./CalendarHeader";
import Days from "./Days";
import "./managerCalender.css";

export default function ManagerCalendar() {
    const [currentDate, setCurrentDate] = useState(new Date());
    const [edits, setEdits] = useState({});
    const [manager, setManager] = useState(null);
    const [teams, setTeams] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [expandedTeamId, setExpandedTeamId] = useState(null);
    const [users, setUsers] = useState([]);
    const [teamDays, setTeamDays] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [formData, setFormData] = useState({
        date: "",
        type: "",
        from: "",
        to: "",
        employeeId: "",
        info: "",
    });

    const email = localStorage.getItem("userEmail");

    useEffect(() => {
        fetchAllData();
    }, [email]);

    // Fetch all necessary data and assign to state
    const fetchAllData = async () => {
        try {
            const usersResponse = await fetch("/getAllEmployees");
            const usersData = await usersResponse.json();
            setUsers(usersData);

            const managerResponse = await fetch(`/getManagerByEmail?email=${email}`);
            const managerData = await managerResponse.json();
            setManager(managerData);

            const teamsResponse = await fetch(`/getAllTeams?email=${email}`);
            const teamsData = await teamsResponse.json();
            setTeams(teamsData);

            // Re-fetch days for the selected team if needed
            if (selectedTeam) {
                fetchTeamDays(selectedTeam);
            }
        } catch (error) {
            console.error("Error fetching data", error);
        }
    };

    const fetchTeamDays = async (team) => {
        try {
            const fetchDaysPromises = team.employees.map(employeeId => {
                const employee = users.find(user => user._id === employeeId);
                return fetch(`/getDaysFromEmployee?email=${employee.email}`)
                    .then(response => response.json())
                    .catch(error => console.error('Error fetching days for employee:', error));
            });

            const daysArrays = await Promise.all(fetchDaysPromises);
            const allDays = daysArrays.flat();
            setTeamDays(allDays);
        } catch (error) {
            console.error("Error fetching team days:", error);
        }
    };

    const selectTeam = (team) => {
        if (expandedTeamId === team._id) {
            setExpandedTeamId(null);
            setSelectedTeam(null);
            setTeamDays([]); // Clear the team days
        } else {
            setExpandedTeamId(team._id);
            setSelectedTeam(team);
            fetchTeamDays(team); // Fetch team-specific data
        }
    };

    const previousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    const handleDragStart = (e, employee) => {
        e.dataTransfer.setData("text/plain", JSON.stringify(employee));
    };

    const handleDrop = (e, day) => {
        e.preventDefault();
        const employee = JSON.parse(e.dataTransfer.getData("text/plain"));
        const fullDate = new Date(currentDate.getFullYear(), currentDate.getMonth(), day + 1);
        setFormData({
            date: fullDate.toISOString().split("T")[0], // Format YYYY-MM-DD
            type: "",
            from: "",
            to: "",
            employeeId: employee._id,
            employeeName: `${employee.firstName} ${employee.lastName}`,
            info: "",
        });
        setShowForm(true);
    };

    const toggleForm = (show) => setShowForm(show);

    const submitForm = async () => {
        const employee = users.find(user => user._id === formData.employeeId);
        const userEmail = employee ? employee.email : "default@example.com";

        try {
            const response = await fetch("/addDay", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    date: formData.date,
                    type: formData.type,
                    from: formData.from,
                    to: formData.to,
                    email: userEmail,
                    info: formData.info
                }),
            });

            if (response.ok) {
                await fetchTeamDays(selectedTeam); // Refresh team days
            } else {
                console.error("Error submitting form:", response.statusText);
            }
        } catch (error) {
            console.error("Error submitting form:", error);
        }

        setShowForm(false);
    };

    const handleDragOver = (e) => e.preventDefault();

    return (
        <div className="main-container">
            {showForm && (
                <ScheduleForm
                    formData={formData}
                    setFormData={setFormData}
                    submitForm={submitForm}
                    toggleForm={toggleForm}
                />
            )}
            <div className="calendar-container">
                <div className="calendar">
                    <CalendarHeader
                        selectedTeam={selectedTeam}
                        currentDate={currentDate}
                        previousMonth={previousMonth}
                        nextMonth={nextMonth}
                    />
                    <Days
                        currentDate={currentDate}
                        teamDays={teamDays}
                        edits={edits}
                        handleDrop={handleDrop}
                        handleDragOver={handleDragOver}
                    />
                </div>
                <TeamSidebar
                    teams={teams}
                    users={users}
                    expandedTeamId={expandedTeamId}
                    selectedTeam={selectedTeam}
                    selectTeam={selectTeam}
                    handleDragStart={handleDragStart}
                />
            </div>
        </div>
    );
}