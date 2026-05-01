import { useEffect, useState } from 'react';
import { Server, Users, Activity, ArrowRight, LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../lib/api';
import { Service as ServiceType } from '../types';

interface Stats {
  services: number;
  activeServices: number;
  users: number;
}

interface Card {
  label: string;
  value: number;
  icon: LucideIcon;
  color: 'blue' | 'green' | 'purple';
  to: string;
}

export default function Dashboard() {
  const [stats, setStats] = useState<Stats>({ services: 0, activeServices: 0, users: 0 });

  useEffect(() => {
    Promise.all([
      api.get('/services?limit=100'),
      api.get('/users?limit=100'),
    ]).then(([servicesRes, usersRes]) => {
      const services: ServiceType[] = servicesRes.data.data || [];
      const users = usersRes.data.data || [];
      setStats({
        services: servicesRes.data.total || services.length,
        activeServices: services.filter((s) => s.is_active).length,
        users: usersRes.data.total || users.length,
      });
    }).catch(() => {});
  }, []);

  const cards: Card[] = [
    { label: 'Total Services', value: stats.services, icon: Server, color: 'blue', to: '/services' },
    { label: 'Active Services', value: stats.activeServices, icon: Activity, color: 'green', to: '/services' },
    { label: 'Total Users', value: stats.users, icon: Users, color: 'purple', to: '/users' },
  ];

  const colorMap = {
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'bg-blue-100' },
    green: { bg: 'bg-green-50', text: 'text-green-600', icon: 'bg-green-100' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', icon: 'bg-purple-100' },
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 mt-1">Overview of your API Gateway</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {cards.map(({ label, value, icon: Icon, color, to }) => {
          const c = colorMap[color];
          return (
            <Link
              key={label}
              to={to}
              className="bg-white rounded-xl border border-gray-200 p-6 hover:shadow-md transition-shadow"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{label}</p>
                  <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
                </div>
                <div className={`w-12 h-12 ${c.icon} rounded-xl flex items-center justify-center`}>
                  <Icon className={c.text} size={22} />
                </div>
              </div>
              <div className={`flex items-center gap-1 mt-4 text-sm ${c.text}`}>
                View details <ArrowRight size={14} />
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
