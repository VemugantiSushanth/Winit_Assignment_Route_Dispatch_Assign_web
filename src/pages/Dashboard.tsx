import { motion } from 'framer-motion';
import { TrendingUp, Users, Package, AlertCircle } from 'lucide-react';

const Dashboard: React.FC = () => {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard icon={<TrendingUp className="text-emerald-400" />} label="Total Sales" value="$12,450" change="+12.5%" />
        <StatCard icon={<Users className="text-indigo-400" />} label="Active Drivers" value="18" subValue="out of 20" />
        <StatCard icon={<Package className="text-purple-400" />} label="Pending Orders" value="45" change="-3" />
        <StatCard icon={<AlertCircle className="text-rose-400" />} label="Delayed Routes" value="2" urgent />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass rounded-2xl p-6 h-96">
          <h3 className="text-xl font-semibold mb-4">Route Activity</h3>
          <div className="flex items-center justify-center h-full text-muted-foreground italic">
            Visual metrics will appear here...
          </div>
        </div>
        <div className="glass rounded-2xl p-6">
          <h3 className="text-xl font-semibold mb-4">Recent Alerts</h3>
          <div className="space-y-4">
            <AlertItem title="Vehicle #104 Delay" time="10 mins ago" severity="medium" />
            <AlertItem title="Inventory Low: SKU-992" time="25 mins ago" severity="high" />
            <AlertItem title="Route Completed: Zone B" time="1 hour ago" severity="low" />
          </div>
        </div>
      </div>
    </div>
  );
};

const StatCard = ({ icon, label, value, subValue, change, urgent }: any) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="glass p-6 rounded-2xl space-y-4"
  >
    <div className="flex items-center justify-between">
      <div className="p-3 bg-white/5 rounded-xl">{icon}</div>
      {change && (
        <span className={`text-sm font-medium ${change.startsWith('+') ? 'text-emerald-400' : 'text-rose-400'}`}>
          {change}
        </span>
      )}
    </div>
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <div className="flex items-baseline space-x-2">
        <h4 className="text-2xl font-bold">{value}</h4>
        {subValue && <span className="text-sm text-muted-foreground">{subValue}</span>}
      </div>
    </div>
    {urgent && (
      <div className="pt-2">
        <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
          <div className="h-full bg-rose-500 w-1/3 animate-pulse" />
        </div>
      </div>
    )}
  </motion.div>
);

const AlertItem = ({ title, time, severity }: any) => (
  <div className="flex items-start space-x-3 p-3 rounded-xl hover:bg-white/5 transition-colors cursor-pointer border border-transparent hover:border-white/10">
    <div className={`mt-1.5 h-2 w-2 rounded-full ${
      severity === 'high' ? 'bg-rose-500' : severity === 'medium' ? 'bg-amber-500' : 'bg-emerald-500'
    }`} />
    <div>
      <p className="text-sm font-medium">{title}</p>
      <p className="text-xs text-muted-foreground">{time}</p>
    </div>
  </div>
);

export default Dashboard;
