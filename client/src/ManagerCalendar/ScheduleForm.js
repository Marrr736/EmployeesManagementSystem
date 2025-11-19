import React from "react";
import "./managerCalender.css";

export default function ScheduleForm({ formData, setFormData, submitForm, toggleForm }) {
  return (
    <div className="schedule-form">
      <h3>Schedule Details</h3>
      <label>Date:
        <input type="date" value={formData.date} onChange={(e) => setFormData({ ...formData, date: e.target.value })} />
      </label>
      <label>Type:
        <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })}>
          <option value="working">Working</option>
          <option value="vacation">Vacation</option>
          <option value="sick leave">Sick Leave</option>
          <option value="other">Other</option>
        </select>
      </label>
      <label>From:
        <input type="time" value={formData.from} onChange={(e) => setFormData({ ...formData, from: e.target.value })} />
      </label>
      <label>To:
        <input type="time" value={formData.to} onChange={(e) => setFormData({ ...formData, to: e.target.value })} />
      </label>
      <label>Info:
        <textarea value={formData.info} onChange={(e) => setFormData({ ...formData, info: e.target.value })} />
      </label>
      <button onClick={submitForm}>Submit</button>
      <button onClick={() => toggleForm(false)}>Cancel</button> {/* Close form */}
    </div>
  );
}