import { useEffect, useState } from "react";
import "./timeOffApprove.css";

export default function TimeOffApprove() {
    const [employees, setEmployees] = useState([]);
    const [displayedTimeOffs, setDisplayedTimeOffs] = useState([]);

    useEffect(() => {
        fetchTimeOffData();
    }, []);

    function fetchTimeOffData() {
        const email = getEmail();
        fetch(`/getAllTimeOffsFromTeam?email=${email}`)
            .then(response => response.json())
            .then(data => {
                setEmployees(data.employees);
                setDisplayedTimeOffs(data.timeOffs.filter(to => to.status !== 'Approved' && to.status !== 'Rejected')); // Only show non-approved requests
            })
            .catch(error => console.error('Error:', error));
    }

    function approveTimeOff(timeOffId) {
        const userEmail = getEmail();
        fetch('/approveTimeOff', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ timeOffId, userEmail })
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message); // Show success message
            updateDisplayedList(timeOffId, 'Approved');
        })
        .catch(error => {
            console.error('Error approving time off:', error);
            alert('Failed to approve time off');
        });
    }

    function rejectTimeOff(timeOffId) {
        const userEmail = getEmail();
        fetch("/rejectTimeOff", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ timeOffId, userEmail })
        })
        .then(response => response.json())
        .then(data => {
            alert(data.message); // Show success message
            updateDisplayedList(timeOffId, "Rejected");
        })
        .catch(error => {
            console.error("Error rejecting time off:", error);
            alert("Failed to reject time off");
        });
    }

    function updateDisplayedList(timeOffId, status) {
        // Update the status of the approved/rejected request
        setDisplayedTimeOffs(displayedTimeOffs.map(timeOff => 
            timeOff._id === timeOffId ? { ...timeOff, status } : timeOff
        ).filter(timeOff => timeOff.status !== 'Approved'));
    }

    const getEmployeeDetail = (employeeId) => {
        return employees.find(emp => emp._id === employeeId) || {};
    };

    return (
        <div className="approving">
            <h1>Requested Time Offs</h1>
            <ul>
                {displayedTimeOffs.map((timeOff, index) => (
                    <li key={index}>
                        {getEmployeeDetail(timeOff.employee).firstName} {getEmployeeDetail(timeOff.employee).lastName} - {timeOff.type} from {' '}
                        {new Date(timeOff.from).toLocaleDateString()} to {' '}
                        {new Date(timeOff.to).toLocaleDateString()} ({timeOff.status})
                        <div>
                            <button className="button approve" onClick={() => approveTimeOff(timeOff._id)}>Approve</button>
                            <button className="button reject" onClick={() => rejectTimeOff(timeOff._id)}>Reject</button>
                        </div>
                    </li>
                ))}
            </ul>
        </div>
    );
}

function getEmail() {
    return localStorage.getItem('userEmail');
}