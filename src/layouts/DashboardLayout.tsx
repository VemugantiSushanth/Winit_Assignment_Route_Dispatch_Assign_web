import { useNavigate, Outlet, Link } from 'react-router-dom';
import { LayoutDashboard, Truck, MapPin, Users, Settings, LogOut } from 'lucide-react';
import { useAuthStore } from '../store/useAuthStore';

const DashboardLayout: React.FC = () => {
  const signOut = useAuthStore((state) => state.signOut);
  const navigate = useNavigate();

  const handleLogout = () => {
    signOut();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-background text-foreground overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 border-r border-border bg-card/50 backdrop-blur-sm flex flex-col">
        <div className="p-6">
          <h1 className="text-2xl font-bold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            Winit Route
          </h1>
          <p className="text-xs text-muted-foreground">Enterprise Dispatch</p>
        </div>

        <nav className="flex-1 px-4 space-y-1">
          <NavItem icon={<LayoutDashboard size={20} />} label="Dashboard" to="/" />
          <NavItem icon={<Truck size={20} />} label="Dispatch" to="/dispatch" />
          <NavItem icon={<MapPin size={20} />} label="Routes" to="/routes" />
          <NavItem icon={<Users size={20} />} label="Drivers" to="/drivers" />
          <NavItem icon={<Settings size={20} />} label="Settings" to="/settings" />
        </nav>

        <div className="p-4 border-t border-border">
          <button 
            onClick={handleLogout}
            className="flex items-center space-x-3 px-4 py-2 w-full text-muted-foreground hover:text-foreground transition-colors"
          >
            <LogOut size={20} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        <header className="h-16 border-b border-border flex items-center justify-between px-8 bg-card/30 backdrop-blur-sm sticky top-0 z-10">
          <h2 className="text-lg font-medium">Overview</h2>
          <div className="flex items-center space-x-4">
            <div className="h-8 w-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold">
              A
            </div>
          </div>
        </header>

        <div className="p-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
};

const NavItem = ({ icon, label, to }: { icon: React.ReactNode; label: string; to: string }) => (
  <Link
    to={to}
    className="flex items-center space-x-3 px-4 py-3 rounded-xl hover:bg-white/5 transition-all group"
  >
    <span className="text-muted-foreground group-hover:text-indigo-400 transition-colors">
      {icon}
    </span>
    <span className="font-medium">{label}</span>
  </Link>
);

export default DashboardLayout;
