import React, { useState } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Login from './components/Login';
import Chat from './components/Chat';

function App() {
  const [user, setUser] = useState(null);

  return (
    <BrowserRouter>
      <div className="bg-black min-h-screen text-white">
        <Routes>
          <Route path="/" element={<Login setUser={setUser} />} />
          <Route path="/chat" element={<Chat user={user} />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;