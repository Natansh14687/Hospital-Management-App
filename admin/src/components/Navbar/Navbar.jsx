import React, { useContext } from 'react';
import { FaUserCircle } from 'react-icons/fa';
import { assets } from '../../assets/assets_admin/assets.js';
import { AdminContext } from '../../store/store.jsx';
import { useNavigate } from 'react-router-dom';

const Navbar = () => {
  const { setToken } = useContext(AdminContext);
  const navigate = useNavigate();

  const logoutHandler = () => {
    setToken('');
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <div className="shadow-sm border-b-2" style={{ backgroundColor: '#FFFFFF', borderColor: '#6A1B9A' }}>
      <div className="max-w-7xl mx-auto px-6 flex justify-between h-16 items-center">
        {/* Logo */}
        <img className="h-[6em]" src={assets.admin_logo} alt="Admin Logo" />

        {/* Right Side */}
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2" style={{ color: '#6A1B9A' }}>
            <FaUserCircle className="text-2xl" />
            <span className="font-medium">Admin</span>
          </div>
          <button
            onClick={logoutHandler}
            className="px-5 py-2 rounded-md transition-colors duration-200 shadow-sm font-medium"
            style={{ backgroundColor: '#6A1B9A', color: '#FFFFFF' }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = '#4A148C')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = '#6A1B9A')}
          >
            Logout
          </button>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
