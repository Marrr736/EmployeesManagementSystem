import { useEffect, useState } from "react";
import Select from 'react-select';
import './teamManagement.css';

export default function TeamManagement() {
    const [users, setUsers] = useState([]);
    const [teams, setTeams] = useState([]);
    const [expandedTeamId, setExpandedTeamId] = useState(null);
    const [selectedTeamMembers, setSelectedTeamMembers] = useState([]);
    const [memberToAdd, setMemberToAdd] = useState(null);
    const [manager, setManager] = useState(null);

    const [showCreateTeamForm, setShowCreateTeamForm] = useState(false);
    const [newTeamName, setNewTeamName] = useState('');
    const [newTeamMembers, setNewTeamMembers] = useState([]);

    const email = localStorage.getItem('userEmail');

    useEffect(() => {
        fetch('/getAllEmployees')
            .then(response => response.json())
            .then(data => {
                console.log(data);
                setUsers(data);
            })
            .catch(error => console.log('Error fetching users', error));

        fetch(`/getManagerByEmail?email=${email}`)
            .then(response => response.json())
            .then(data => {
                console.log(data);
                setManager(data);
            })
            .catch(error => console.log('Error fetching manager', error));

        fetch(`/getAllTeams?email=${email}`)
            .then(response => response.json())
            .then(data => {
                console.log(data);
                setTeams(data);
            })
            .catch(error => console.log('Error fetching teams', error));
    }, []);

    const handleTeamClick = (team) => {
        const isExpanded = expandedTeamId === team._id;
        setExpandedTeamId(isExpanded ? null : team._id);
        if (!isExpanded) {
            const teamMembers = users.filter(user => team.employees.includes(user._id));
            setSelectedTeamMembers(teamMembers);
        } else {
            setSelectedTeamMembers([]);
        }
    };

    const handleCreateTeam = () => {
        fetch('/createTeam', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: newTeamName, managerId: manager._id, memberIds: newTeamMembers })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Server response not OK');
            }
            return response.json();
        })
        .then(data => {
            // Ensure the data is actually a team object with an _id
            if (data._id) {
                setTeams([...teams, data]); // Only add data if it's a valid team object
            } else {
                console.error('Received invalid team data:', data);
            }
            setShowCreateTeamForm(false);
            setNewTeamName('');
            setNewTeamMembers([]);
        })
        .catch(error => {
            console.error('Error creating team:', error);
        });
    };

    const handleDeleteTeam = (teamId) => {
        if (window.confirm("Are you sure you want to delete this team?")) {
            fetch(`/deleteTeam/${teamId}`, { method: 'DELETE' })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                setTeams(teams.filter(team => team._id !== teamId));
            })
            .catch(error => console.error('Error deleting team:', error));
        }
    };

    const handleAddMember = (teamId) => {
        if (!memberToAdd) return;
        fetch(`/addMember/${teamId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ employeeId: memberToAdd.value })
        })
        .then(response => response.json())
        .then(() => {
            setSelectedTeamMembers([...selectedTeamMembers, users.find(u => u._id === memberToAdd.value)]);
            setTeams(teams.map(t => {
                if (t._id === teamId) {
                    t.employees.push(memberToAdd.value);
                }
                return t;
            }));
            setMemberToAdd(null);
        })
        .catch(error => console.error('Error adding member:', error));
    };

    const handleRemoveMember = (teamId, employeeId) => {
        console.log("Member ID: ", JSON.stringify(employeeId));
        fetch(`/removeMember/${teamId}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ employeeId })
        })
        .then(response => response.json())
        .then(() => {
            setSelectedTeamMembers(selectedTeamMembers.filter(m => m._id !== employeeId));
            setTeams(teams.map(t => {
                if (t._id === teamId) {
                    t.employees = t.employees.filter(id => id !== employeeId);
                }
                return t;
            }));
        })
        .catch(error => console.error('Error removing member:', error));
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

    return (
        <div className="team-management-container">
            <h1 className="form-title">Team Management</h1>
    
            {/* Button to toggle the create team form */}
            <button onClick={() => setShowCreateTeamForm(!showCreateTeamForm)} className="create-team-button">
                {showCreateTeamForm ? 'Cancel' : 'Create Team'}
            </button>
    
            {/* Create Team Form */}
            {showCreateTeamForm && (
                <div className="create-team-form">
                    <input
                        type="text"
                        placeholder="Team Name"
                        value={newTeamName}
                        onChange={(e) => setNewTeamName(e.target.value)}
                        className="team-name-input"
                    />
                    <Select
                        isMulti
                        //Filter out users that are already in a team
                        options={users.filter(u => !teams.some(t => t.employees.includes(u._id))).map(u => ({ label: u.email, value: u._id }))}
                        onChange={(selected) => setNewTeamMembers(selected.map(item => item.value))}
                        placeholder="Select team members"
                        className="team-member-select"
                    />
                    <button onClick={handleCreateTeam} className="save-team-button">Save Team</button>
                </div>
            )}
    
            {/* List of Teams */}
            <div className="team-list">
                {teams.map(team => (
                    <div key={team._id} className="team-item">  {/* Ensure team._id is unique and valid */}
                        <button onClick={() => handleTeamClick(team)} className="team-name-button">
                            {team.name}
                        </button>
                        <button onClick={() => handleDeleteTeam(team._id)} className="delete-button">
                            ❌
                        </button>
                        {expandedTeamId === team._id && (
                            <div className="team-members">
                                <h2>Members</h2>
                                {selectedTeamMembers.map(member => (
                                    <div key={member._id} className="member-item"> {/* Also ensure member._id is unique */}
                                        <span style={{ backgroundColor: getColorFromEmail(member.email), color: 'black', padding: '2px 6px', borderRadius: '4px' }}>
                                            {member.email}
                                        </span>
                                        <button onClick={() => handleRemoveMember(team._id, member._id)} className="remove-member-button">
                                            ❌
                                        </button>
                                    </div>
                                ))}
                                <Select
                                    className="member-select"
                                    options={users.filter(u => !team.employees.includes(u._id)).map(u => ({ label: u.email, value: u._id }))}
                                    onChange={setMemberToAdd}
                                    placeholder="Select a member to add..."
                                />
                                <button onClick={() => handleAddMember(team._id)} disabled={!memberToAdd} className="add-member-button">Add Member</button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}