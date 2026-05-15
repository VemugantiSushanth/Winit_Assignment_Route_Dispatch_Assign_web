import { BrowserRouter, Routes, Route, Link, Navigate } from 'react-router-dom';
import DashboardLayout from './layouts/DashboardLayout';
import Login from './pages/Login';
import SignUp from './pages/SignUp';
import CreateRouteWorkflow from './features/routes/CreateRouteWorkflow';
import { useAuthStore } from './store/useAuthStore';

function App() {
  const session = useAuthStore((state) => state.session);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={!session ? <Login /> : <Navigate to="/" />} />
        <Route path="/signup" element={!session ? <SignUp /> : <Navigate to="/" />} />
        
        {/* Full-Screen Workflow (Main Page after Login) */}
        <Route path="/" element={session ? <CreateRouteWorkflow /> : <Navigate to="/login" />} />
        
        {/* Other Dashboard Routes */}
        <Route path="/dashboard" element={session ? <DashboardLayout /> : <Navigate to="/login" />}>
          <Route path="dispatch" element={<div className="text-2xl font-bold text-center py-20 italic text-muted-foreground">Dispatch Module Coming Soon</div>} />
          <Route path="routes" element={<div className="space-y-6">
            <div className="flex justify-between items-center px-8 py-4">
              <h1 className="text-3xl font-bold">Routes</h1>
              <Link to="/" className="premium-gradient px-6 py-2 rounded-xl font-bold text-white shadow-lg shadow-indigo-500/20 hover:scale-[1.02] transition-all">
                + Create New Route
              </Link>
            </div>
            <div className="bg-white border border-border rounded-3xl p-20 text-center text-muted-foreground italic mx-8">No routes found.</div>
          </div>} />
          <Route path="drivers" element={<div className="text-2xl font-bold text-center py-20 italic text-muted-foreground">Drivers Module Coming Soon</div>} />
          <Route path="settings" element={<div className="text-2xl font-bold text-center py-20 italic text-muted-foreground">Settings Module Coming Soon</div>} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
