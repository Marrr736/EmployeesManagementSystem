import React, { useEffect, useState } from "react";
import "./timeOffRequest.css";

//This is the time off request page only for employees, the manager won't have access to this page
export default function TimeOffRequest() {
  const [timeOffs, setTimeOffs] = useState([]);
  const [expandedId, setExpandedId] = useState(null);
  const [newTimeOff, setNewTimeOff] = useState({
    type: 'vacation',
    from: '',
    to: '',
    info: ''
  });
  const [popupMessage, setPopupMessage] = useState('');
  const [showPopup, setShowPopup] = useState(false);

  const email = getEmail();

  useEffect(() => {
    fetch(`/getAllEmployeeTimeOffs?email=${email}`)
      .then(res => res.json())
      .then(data => {
        setTimeOffs(data);
      })
      .catch(err => {
        console.error('Error:', err);
      });
  }, []);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewTimeOff(prevState => ({ ...prevState, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetch('/requestTimeOff', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ ...newTimeOff, email })
    })
    .then(response => response.json())
    .then(data => {
      // Clear the form
      setNewTimeOff({
        type: 'vacation',
        from: '',
        to: '',
        info: ''
      });

      // Add the new request to the list
      setTimeOffs([...timeOffs, data]);

      // Show a success message
      showPopupMessage('Your time off request has been submitted successfully!');
    })
    .catch((error) => {
      console.error('Error:', error);
      showPopupMessage('Failed to submit the request. Please try again.');
    });
  };

  const showPopupMessage = (message) => {
    setPopupMessage(message);
    setShowPopup(true);
    // Hide the message after a delay (e.g., 3 seconds)
    setTimeout(() => setShowPopup(false), 3000);
  };

  const toggleExpand = (id) => {
    setExpandedId(expandedId === id ? null : id);
  };

  return (
    <div className="timeOffRequest">
      <h1>Request Time Off</h1>
      {showPopup && <div className="popupMessage">{popupMessage}</div>}
      <form onSubmit={handleSubmit} className="timeOffForm">
        <label htmlFor="type">Type of Time Off:</label>
        <select name="type" value={newTimeOff.type} onChange={handleInputChange}>
          <option value="vacation">Vacation</option>
          <option value="sick leave">Sick Leave</option>
          <option value="Day Off">Day Off</option>
          <option value="other">Other</option>
        </select>

        <label htmlFor="from">From:</label>
        <input type="date" name="from" value={newTimeOff.from} onChange={handleInputChange} required />

        <label htmlFor="to">To:</label>
        <input type="date" name="to" value={newTimeOff.to} onChange={handleInputChange} required />

        <label htmlFor="info">Additional Information:</label>
        <textarea name="info" value={newTimeOff.info} onChange={handleInputChange}></textarea>

        <button type="submit">Submit Request</button>
      </form>

      <div className="timeOffSectionsContainer">
        {['Approved', 'Pending', 'Rejected'].map(status => (
          <div className="timeOffSection" key={status}>
            <h2>{status}</h2>
            <ul>
              {timeOffs.filter(timeOff => timeOff.status === status).map((timeOff, index) => (
                <li key={index}
                    onClick={() => toggleExpand(index)}
                    className="timeOffItem"
                    status={timeOff.status}
                >
                  <div className="timeOffTitle">
                    {timeOff.type} - {new Date(timeOff.from).toLocaleDateString()} to {' '}
                    {new Date(timeOff.to).toLocaleDateString()} ({timeOff.status})
                  </div>
                  {expandedId === index && (
                    <div className="timeOffDetails">
                      <p>From: {new Date(timeOff.from).toLocaleDateString()}</p>
                      <p> To: {new Date(timeOff.to).toLocaleDateString()}</p>
                      <p> Info: {timeOff.info}</p>
                      <p>Requested: {new Date(timeOff.timeOfRequest).toLocaleDateString()}</p>
                      <p>Approval Time: {timeOff.timeOfApproval ? new Date(timeOff.timeOfApproval).toLocaleDateString() : "Not yet approved"}</p>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

function getEmail() {
  return localStorage.getItem("userEmail");
}