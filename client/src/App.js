import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Dashboard from './Dashboard/Dashboard';
import Login from './Login/login';
import EmployeeCalendar from './EmployeeCalendar/employeeCalendar';
import ManagerCalendar from './ManagerCalendar/managerCalendar';
import TimeOffApprove from './TimeOffApprove/timeOffApprove';
import TimeOffRequest from './TimeOffRequest/timeOffRequest';
import TeamManagement from './TeamManagement/teamManagement';

function App() {
  return (
    <div className='wrapper'>
      <BrowserRouter>
        <Routes>
          {/* Define the base paths */}
          <Route path='/login' element={<Login />} />
          {/* Nested Routes under Dashboard */}
          <Route path='/dashboard' element={<Dashboard />}>
            <Route path='employeeCalendar' element={<EmployeeCalendar />} />
            <Route path='managerCalendar' element={<ManagerCalendar />} />
            <Route path='timeOffApprove' element={<TimeOffApprove />} />
            <Route path='request' element={<TimeOffRequest />} />
            <Route path='teamManagement' element={<TeamManagement />} />
          </Route>
          {/* Redirects for direct access */}
          <Route path='/' element={<Login />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;