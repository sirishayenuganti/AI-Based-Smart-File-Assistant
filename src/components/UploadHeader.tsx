import { Button } from "./ui/button";
import { FileSearch, LogOut, MessageSquare } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

interface UploadHeaderProps {
  onProfileClick?: () => void;
}

export function UploadHeader({ onProfileClick }: UploadHeaderProps) {
  const navigate = useNavigate();
  const { logout, user } = useAuth();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout error:', error);
      navigate('/login');
    }
  };

  const handleQueryPage = () => {
    navigate('/query');
  };

  const getInitials = () => {
    if (user) {
      return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
    }
    return 'AI';
  };

  const getFullName = () => {
    if (user) {
      return `${user.firstName} ${user.lastName}`;
    }
    return 'AI Assistant';
  };

  return (
    <header className="sticky top-0 z-50 bg-black/30 backdrop-blur-2xl border-b border-white/10 shadow-2xl shadow-indigo-500/10">
      <style>{`
        @keyframes neon-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(99, 102, 241, 0.5); }
          50% { box-shadow: 0 0 40px rgba(99, 102, 241, 0.8); }
        }
        .neon-glow { animation: neon-glow 2s ease-in-out infinite; }
      `}</style>
      
      <div className="container mx-auto px-4 md:px-6">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo - 3D Neon Orb */}
          <div className="flex items-center gap-4 group">
            <div className="relative">
              <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 via-purple-600 to-pink-500 rounded-2xl flex items-center justify-center shadow-2xl neon-glow group-hover:scale-110 transition-all duration-300 border-2 border-white/20">
                <FileSearch className="w-8 h-8 text-white drop-shadow-lg" />
              </div>
              <div className="absolute -inset-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur-xl opacity-50 animate-pulse"></div>
            </div>
            
            {/* Animated Title */}
            <div className="group-hover:translate-x-2 transition-all duration-300">
              <h1 className="text-2xl md:text-2xl font-black bg-gradient-to-r from-white via-slate-100 to-slate-200 bg-clip-text text-transparent drop-shadow-lg">
                AI File Assistant
              </h1>
              <p className="text-xs text-slate-400 font-mono tracking-wider">Smart Document Intelligence</p>
            </div>
          </div>

          {/* Action Buttons - Glass Pills */}
          <div className="flex items-center gap-3">
            
            {/* Query Button */}
            <Button 
              variant="ghost" 
              className="group bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20 hover:border-white/40 px-6 py-3 rounded-2xl font-semibold text-slate-200 shadow-xl hover:shadow-indigo-500/20 hover:scale-105 transition-all duration-300 gap-2"
              onClick={handleQueryPage}
            >
              <MessageSquare className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              <span className="hidden sm:inline">AI Query</span>
            </Button>

            {/* Profile - Floating Orb */}
            <button 
              onClick={onProfileClick}
              className="relative group cursor-pointer p-2 -m-2 rounded-3xl hover:bg-white/10 transition-all duration-300"
            >
              <div className="relative w-12 h-12 rounded-3xl overflow-hidden bg-gradient-to-br from-indigo-500 to-purple-600 shadow-2xl border-2 border-white/20 group-hover:shadow-indigo-500/40 group-hover:scale-110 transition-all duration-300 backdrop-blur-sm">
                {user?.hasProfilePicture ? (
                  <img 
                    src={`http://localhost:5000/api/profile-picture/${user.id}`}
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-white/20 backdrop-blur-sm">
                    <span className="text-xl font-black text-white drop-shadow-lg">{getInitials()}</span>
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 group-hover:animate-shimmer"></div>
              </div>
              {user && (
                <div className="absolute right-0 bottom-0 w-3 h-3 bg-emerald-400 rounded-full border-2 border-white shadow-lg group-hover:scale-0 transition-transform"></div>
              )}
              <p className="hidden lg:block text-left ml-4 text-sm font-semibold text-slate-200 max-w-32 truncate">
                {getFullName()}
              </p>
            </button>

            {/* Logout - Danger Pill */}
            <Button 
              variant="ghost" 
              className="group bg-rose-500/10 backdrop-blur-sm border-rose-400/30 hover:bg-rose-500/20 hover:border-rose-400/50 px-6 py-3 rounded-2xl font-semibold text-rose-300 hover:text-rose-200 shadow-xl hover:shadow-rose-500/20 hover:scale-105 transition-all duration-300 gap-2"
              onClick={handleLogout}
            >
              <LogOut className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
}

export default UploadHeader;
