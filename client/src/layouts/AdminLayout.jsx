import React, { useContext } from 'react';
import { Outlet, Link, useNavigate, useLocation } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import { 
  ShieldAlert, 
  CheckSquare, 
  Grid, 
  Layers, 
  Home, 
  LogOut, 
  Loader2 
} from 'lucide-react';

const AdminLayout = () => {
  const { user, loading, logout } = useContext(AuthContext);
  const navigate = useNavigate();
  const location = useLocation();

  React.useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) {
      navigate('/login');
    }
  }, [user, loading, navigate]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="animate-spin text-primary-500" size={48} />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return null;
  }

  const menuItems = [
    { name: 'Dashboard', path: '/admin', icon: ShieldAlert },
    { name: 'Verify Shops', path: '/admin/verify-shops', icon: CheckSquare },
    { name: 'Manage Categories', path: '/admin/categories', icon: Grid },
    { name: 'Global Product Catalog', path: '/admin/products', icon: Layers },
  ];

  return (
    <div className="flex h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden text-slate-900 dark:text-slate-100 transition-colors duration-200">
      
      {/* Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-400 flex flex-col shrink-0">
        
        {/* Brand header */}
        <div className="h-16 flex items-center px-6 border-b border-slate-800">
          <Link to="/" className="flex items-center gap-2 font-extrabold text-lg text-white">
            <span className="bg-primary-500 text-white p-1 rounded-md flex items-center justify-center">
              <ShieldAlert size={16} />
            </span>
            <span>NearBy<span className="text-secondary-500">Price</span></span>
            <span className="text-[10px] bg-red-950 text-red-400 px-1.5 py-0.5 rounded ml-1 uppercase">Admin</span>
          </Link>
        </div>

        {/* Navigation list */}
        <nav className="flex-grow p-4 space-y-1 overflow-y-auto">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <Link
                key={item.name}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-semibold transition-all ${
                  isActive
                    ? 'bg-red-600 text-white shadow-lg shadow-red-600/20'
                    : 'hover:bg-slate-800 hover:text-white'
                }`}
              >
                <Icon size={18} />
                <span>{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-slate-800 flex flex-col gap-2">
          <Link 
            to="/" 
            className="flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-slate-800 hover:text-white"
          >
            <Home size={18} />
            <span>Go to Shop Search</span>
          </Link>
          <button
            onClick={logout}
            className="flex items-center gap-3 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-950/20 text-red-400 hover:text-red-300 w-full text-left"
          >
            <LogOut size={18} />
            <span>Log Out</span>
          </button>
        </div>

      </aside>

      {/* Main Content Area */}
      <div className="flex-grow flex flex-col overflow-hidden">
        
        {/* Top Header */}
        <header className="h-16 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-8">
          <h2 className="text-lg font-bold text-slate-800 dark:text-white">Admin Management Console</h2>
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider bg-red-100 text-red-700 dark:bg-red-950/30 dark:text-red-400 px-2.5 py-1 rounded-full">
              System Admin
            </span>
            <span className="text-sm font-medium text-slate-500 dark:text-slate-400">
              {user.name}
            </span>
          </div>
        </header>

        {/* Scrollable Content Wrapper */}
        <main className="flex-grow p-8 overflow-y-auto bg-slate-50 dark:bg-slate-950">
          <Outlet />
        </main>
      </div>

    </div>
  );
};

export default AdminLayout;
