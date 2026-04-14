import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-gray-800 text-white pt-12 pb-8">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="text-xl font-bold mb-4">Pink Cabs 🚕</h3>
            <p className="text-gray-400">Safe & Empowering Rides for Women. By women, for women.</p>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link to="/" className="text-gray-400 hover:text-pink-400">Home</Link></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-400">About Us</a></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-400">Safety</a></li>
              {/* --- LINK REMOVED --- */}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Legal</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-gray-400 hover:text-pink-400">Terms of Service</a></li>
              <li><a href="#" className="text-gray-400 hover:text-pink-400">Privacy Policy</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <p className="text-gray-400">Bengaluru, Karnataka, India</p>
            <p className="text-gray-400">support@pinkcabs.com</p>
          </div>
        </div>
        <div className="border-t border-gray-700 pt-6 text-center text-gray-500 text-sm">
          <p>&copy; {new Date().getFullYear()} Pink Cabs. All Rights Reserved.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;