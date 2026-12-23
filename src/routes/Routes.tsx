import React from 'react';
import { Route, Routes, Navigate } from 'react-router-dom';
import Finance from '../pages/Finance';
import Workout from '../pages/Workout';
import Routine from '../pages/Routine';
import Diet from '../pages/Diet';
import Volleyball from '../pages/Volleyball';

export default function AllRoutes() {
  return (
    <Routes>
      <Route path="/entrar" element={<Navigate to="/finance" replace />} />
      <Route path="/finance" element={<Finance />} />
      <Route path="/workout" element={<Workout />} />
      <Route path="/routine" element={<Routine />} />
      <Route path="/diet" element={<Diet />} />
      <Route path="/volleyball-manager" element={<Volleyball isOwner />} />
    </Routes>
  );
}
