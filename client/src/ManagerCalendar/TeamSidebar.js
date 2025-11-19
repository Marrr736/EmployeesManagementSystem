import React from "react";

export default function TeamSidebar({ teams, users, expandedTeamId, selectTeam, handleDragStart }) {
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

  return (
    <div className="team-sidebar">
      <h3>Teams</h3>
      {teams.map((team) => (
        <div key={team._id}>
          <div className="team-item" onClick={() => selectTeam(team)}>
            {team.name}
          </div>
          {expandedTeamId === team._id && (
            <div className="team-members">
              {team.employees.map((employeeId) => {
                const employee = users.find((user) => user._id === employeeId);
                if (employee) {
                  const color = getColorFromEmail(employee.email);
                  return (
                    <div
                      key={employeeId}
                      className="member-item"
                      style={{ color }}
                      draggable="true"
                      onDragStart={(e) => handleDragStart(e, employee)}
                    >
                      {employee.firstName} {employee.lastName}
                    </div>
                  );
                }
                return null;
              })}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}