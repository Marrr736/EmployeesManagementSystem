import { useEffect, useState } from "react";
import "./employeeCalendar.css";

export default function EmployeeCalendar() {
  const [currentDate, setCurrentDate] = useState(new Date());
    const [edits, setEdits] = useState({});  // Store edits for each day
    const [users, setUsers] = useState([]);

    const [employeeDays, setEmployeeDays] = useState([]);

    const email = localStorage.getItem('userEmail');

    const daysInMonth = (date) => {
        return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
    };

    const dayOfWeek = (date) => {
        return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
    };

    const previousMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
    };

    const nextMonth = () => {
        setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
    };

    useEffect(() => {
        fetch(`/getDaysFromEmployee?email=${email}`)
        .then(response => response.json())
        .then(data => {
            setEmployeeDays(data);
            console.log(data);
        });
    }, []);

    const renderDays = () => {
        const days = [];
        const daysCount = daysInMonth(currentDate);
        const emptyDays = dayOfWeek(currentDate);
        
        for (let i = 0; i < emptyDays; i++) {
            days.push(<div key={`empty-${i}`} className="day empty"></div>);
        }
        
        for (let day = 1; day <= daysCount; day++) {
            const fullDate = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dayTeamDays = employeeDays.filter(td => td.date.startsWith(fullDate));
    
            days.push(
                <div key={day} className="day">
                    <span className="day-number">{day}</span>
                    <div className="day-content" style={{ fontSize: '10px', marginTop: '5px' }}>
                        {edits[fullDate] && edits[fullDate].map((edit, index) => (
                            <div key={index} className="schedule-box" onClick={() => alert(`Info: ${edit.info}\nFrom: ${edit.from}\nTo: ${edit.to}`)}
                                style={{backgroundColor: getColorFromEmail(edit.employeeEmail)}}>
                                {`${edit.employeeName} ${typeToEmoji[edit.type] || ''}`}
                            </div>
                        ))}
                        {dayTeamDays.map((td, idx) => (
                            <div key={idx} className="schedule-box" onClick={() => alertDayInfo(td)}
                                 style={{backgroundColor: getColorFromEmail(td.employee.email)}}>
                                {`${td.type} ${typeToEmoji[td.type] || ''}`}
                            </div>
                        ))}
                    </div>
                </div>
            );
        }
        
        return days;
    };

    const alertDayInfo = (td) => {
        alert(`Name: ${td.employee.firstName} ${td.employee.lastName}\nType: ${td.type}\nDate: ${td.date}\nFrom: ${td.from}\nTo: ${td.to}\nInfo: ${td.info}`);
    };

    const typeToEmoji = {
        "working": "🛠️",
        "vacation": "🌴",
        "sick leave": "🤒",
        "Day Off": "🏖️",
        "other": "📅"
    };

    const getColorFromEmail = (email) => {
        if (!email) return "hsl(0, 70%, 75%)"; // Default to a light red if no email is provided
    
        let hash = 0;
        for (let i = 0; i < email.length; i++) {
            hash = email.charCodeAt(i) + ((hash << 5) - hash);
        }
    
        // Generate hues across the full 0°-360° spectrum, providing diverse colors
        const hue = hash % 360;
        const saturation = 70; // Maintain a consistent saturation for vibrancy
        const lightness = 75; // Lightness level suitable for visibility
    
        return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
    };

    const monthNames = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const monthName = monthNames[currentDate.getMonth()];
    const year = currentDate.getFullYear();

    const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    return (
        <div className="main-container">
            <div className="calendar-container">
                <div className="calendar">
                    <div className="header">
                        {<h2>Schedule for {monthName} {year}</h2>}
                        <button onClick={previousMonth}>Prev</button>
                        <button onClick={nextMonth}>Next</button>
                    </div>
                    <div className="weekdays">
                        {weekdays.map(day => <div key={day} className="weekday">{day}</div>)}
                    </div>
                    <div className="days">
                        {renderDays()}
                    </div>
                </div>
            </div>
        </div>
    );
}

function getEmail() {
  return localStorage.getItem("userEmail");
}
