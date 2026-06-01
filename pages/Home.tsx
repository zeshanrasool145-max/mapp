
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export const Home: React.FC = () => {
  const { user } = useAppContext();

  // Mock Chart Data
  const priceHistory = [
    { day: 'Mon', price: 4200 }, { day: 'Tue', price: 4250 }, { day: 'Wed', price: 4300 },
    { day: 'Thu', price: 4280 }, { day: 'Fri', price: 4400 }, { day: 'Sat', price: 4450 }, { day: 'Sun', price: 4500 },
  ];

  return (
    <div className="p-4 space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Hello, {user?.name.split(' ')[0]} 👋</h1>
          <p className="text-sm text-gray-500">Welcome to AgriX. Here is the market overview.</p>
        </div>
      </div>

      {/* Market Chart */}
      <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-200">
        <h2 className="font-bold text-gray-900 mb-4">Wheat Price Trend</h2>
        <div style={{ width: '100%', height: 200, minWidth: 0 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={priceHistory}>
              <defs>
                <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.2}/>
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{fontSize: 10}} dy={10} />
              <YAxis hide domain={['dataMin - 100', 'dataMax + 100']} />
              <Tooltip />
              <Area type="monotone" dataKey="price" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorPrice)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-agri-50 p-4 rounded-xl border border-agri-100">
        <h3 className="font-bold text-agri-900 mb-1">Market Tip</h3>
        <p className="text-sm text-agri-700">Wheat prices are expected to rise by 5% in the coming week due to increased demand in the central region.</p>
      </div>
    </div>
  );
};
