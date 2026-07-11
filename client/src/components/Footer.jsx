import React from 'react';
import { Link } from 'react-router-dom';
import { Store } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-2 text-white font-extrabold text-xl tracking-tight">
            <span className="bg-primary-500 text-white p-1.5 rounded-lg flex items-center justify-center">
              <Store size={18} />
            </span>
            <span>NearBy<span className="text-secondary-500">Price</span></span>
          </div>
          <p className="text-sm text-slate-500 text-center md:text-left">
            &copy; {new Date().getFullYear()} NearByPrice Inc. Find Nearby Shops, Compare Prices, Save Money.
          </p>
          <div className="flex items-center gap-6 text-sm">
            <Link to="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</Link>
            <Link to="/terms-of-service" className="hover:text-white transition-colors">Terms of Service</Link>
            <Link to="/contact-support" className="hover:text-white transition-colors">Contact Support</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
