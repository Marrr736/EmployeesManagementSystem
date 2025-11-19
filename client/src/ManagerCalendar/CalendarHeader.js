import React from "react";

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export default function CalendarHeader({ selectedTeam, currentDate, previousMonth, nextMonth }) {
  const monthName = monthNames[currentDate.getMonth()];
  const year = currentDate.getFullYear();

  return (
    <div className="header">
      {selectedTeam && <h2>{selectedTeam.name} Schedule for {monthName} {year}</h2>}
      <button onClick={previousMonth}>Prev</button>
      <button onClick={nextMonth}>Next</button>
    </div>
  );
}