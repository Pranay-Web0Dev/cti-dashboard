// src/components/Layout.tsx
import { MessageSquare, LayoutDashboard, Shield, LogOut } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const { signOut, user } = useAuth();
  
  // Check if user is admin based on email
  const isAdmin = user?.email?.toLowerCase().includes('pranay') || 
                  user?.email?.toLowerCase().includes('saumya');

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Top Navigation Bar */}
      <nav className="bg-slate-800 border-b border-slate-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Left: Logo/Name */}
            <div className="flex items-center space-x-3">
              <Shield className="w-8 h-8 text-blue-500" />
              <div>
                <h1 className="text-xl font-bold text-white">CTI Dashboard</h1>
                <p className="text-xs text-slate-400">Cyber Threat Intelligence</p>
              </div>
            </div>
            
            {/* Center: Navigation Tabs */}
            <div className="flex space-x-1 bg-slate-700 rounded-lg p-1">
              <Link
                to="/dashboard"
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                  location.pathname === '/dashboard'
                    ? 'bg-slate-600 text-white'
                    : 'text-slate-300 hover:bg-slate-600/50'
                }`}
              >
                <LayoutDashboard className="w-4 h-4" />
                <span>Dashboard</span>
              </Link>
              
              <Link
                to="/chat"
                className={`flex items-center space-x-2 px-4 py-2 rounded-md transition-colors ${
                  location.pathname === '/chat'
                    ? 'bg-slate-600 text-white'
                    : 'text-slate-300 hover:bg-slate-600/50'
                }`}
              >
                <MessageSquare className="w-4 h-4" />
                <span>Threat Chat</span>
              </Link>
            </div>

            {/* Right: User Info & Logout */}
            <div className="flex items-center space-x-4">
              <div className="flex flex-col items-end">
                <span className="text-slate-300 text-sm">{user?.email}</span>
                {isAdmin && (
                  <span className="text-xs text-green-400 font-semibold bg-green-900/30 px-2 py-0.5 rounded">
                    Admin
                  </span>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center space-x-2 bg-slate-700 hover:bg-slate-600 text-white px-4 py-2 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </nav>
      
      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}