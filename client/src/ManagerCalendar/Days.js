import React from "react";
import "./managerCalender.css";

const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function Days({ currentDate, teamDays, edits, handleDrop, handleDragOver }) {
  const daysInMonth = (date) => new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  const dayOfWeek = (date) => new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  
  const days = [];
  const daysCount = daysInMonth(currentDate);
  const emptyDays = dayOfWeek(currentDate);

  const getColorFromEmail = (email) => {
    if (!email) return "hsl(0, 70%, 75%)";
    let hash = 0;
    for (let i = 0; i < email.length; i++) {
      hash = email.charCodeAt(i) + ((hash << 5) - hash);
    }
    const hue = hash % 360;
    const saturation = 70;
    const lightness = 75;

    return `hsl(${hue}, ${saturation}%, ${lightness}%)`;
  };

  const typeToEmoji = {
    "working": "🛠️",
    "vacation": "🌴",
    "sick leave": "🤒",
    "Day Off": "🏖️",
    "other": "📅"
  };

  for (let i = 0; i < emptyDays; i++) {
    days.push(<div key={`empty-${i}`} className="day empty"></div>);
  }

  for (let day = 1; day <= daysCount; day++) {
    const fullDate = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dayTeamDays = teamDays.filter(td => td.date.startsWith(fullDate));

    days.push(
      <div key={day} className="day"
        onDrop={(e) => handleDrop(e, day)}
        onDragOver={handleDragOver}>
        <span className="day-number">{day}</span>
        <div className="day-content">
          {edits[fullDate] && edits[fullDate].map((edit, index) => (
            <div key={index} className="schedule-box" onClick={() => alert(`Info: ${edit.info}\nFrom: ${edit.from}\nTo: ${edit.to}`)}
              style={{ backgroundColor: getColorFromEmail(edit.employeeEmail) }}>
              {`${edit.employeeName} ${typeToEmoji[edit.type] || ''}`}
            </div>
          ))}
          {dayTeamDays.map((td, idx) => (
            <div key={idx} className="schedule-box" onClick={() => alertDayInfo(td)}
              style={{ backgroundColor: getColorFromEmail(td.employee.email) }}>
              {`${td.employee.firstName} ${td.employee.lastName} ${typeToEmoji[td.type] || ''}`}
            </div>
          ))}
        </div>
      </div>
    );
  }

  const alertDayInfo = (td) => {
    alert(`Name: ${td.employee.firstName} ${td.employee.lastName}\nType: ${td.type}\nDate: ${td.date}\nFrom: ${td.from}\nTo: ${td.to}\nInfo: ${td.info}`);
  };

  return (
    <div className="weekdays">
      {weekdays.map((day) => <div key={day} className="weekday">{day}</div>)}
      {days}
    </div>
  );
}