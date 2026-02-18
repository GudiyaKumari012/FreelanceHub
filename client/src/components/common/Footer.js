import React from 'react';
import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="bg-gray-900 text-gray-400 py-10 mt-16">
    <div className="max-w-7xl mx-auto px-4 grid grid-cols-2 md:grid-cols-4 gap-8">
      <div>
        <div className="flex items-center gap-2 mb-4">
          <div className="w-7 h-7 bg-green-600 rounded flex items-center justify-center">
            <span className="text-white font-bold text-xs">F</span>
          </div>
          <span className="text-white font-bold">FreelanceHub</span>
        </div>
        <p className="text-sm">Connect with top freelancers worldwide.</p>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-3">For Clients</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/gigs" className="hover:text-white transition-colors">Browse Gigs</Link></li>
          <li><Link to="/register" className="hover:text-white transition-colors">Post a Project</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-3">For Freelancers</h4>
        <ul className="space-y-2 text-sm">
          <li><Link to="/register" className="hover:text-white transition-colors">Become a Seller</Link></li>
          <li><Link to="/create-gig" className="hover:text-white transition-colors">Create a Gig</Link></li>
        </ul>
      </div>
      <div>
        <h4 className="text-white font-semibold mb-3">Support</h4>
        <ul className="space-y-2 text-sm">
          <li><span className="hover:text-white cursor-pointer transition-colors">Help Center</span></li>
          <li><span className="hover:text-white cursor-pointer transition-colors">Contact Us</span></li>
        </ul>
      </div>
    </div>
    <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm">
      <p>© {new Date().getFullYear()} FreelanceHub. All rights reserved.</p>
    </div>
  </footer>
);

export default Footer;
