import React from 'react';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { UserRole } from '../types';
import { MessageSquare } from 'lucide-react';

export const Inbox: React.FC = () => {
  const { listings, user } = useAppContext();
  const navigate = useNavigate();

  const activeConversations = listings.filter(l => 
    l.offers.length > 0 && (l.status !== 'OPEN' || user?.role === UserRole.BROKER)
  );

  return (
    <div className="p-4 space-y-4">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Messages</h1>
      </div>

      <div className="space-y-3 mt-4">
        {activeConversations.length === 0 ? (
          <div className="text-center py-10 text-gray-500 bg-white rounded-xl border border-dashed border-gray-300">
            <MessageSquare className="w-10 h-10 mx-auto mb-2 opacity-20" />
            <p>No active conversations yet.</p>
          </div>
        ) : (
          activeConversations.map(listing => (
            <div 
              key={listing.id}
              onClick={() => navigate(`/deal/${listing.id}`)}
              className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex items-center gap-4 cursor-pointer hover:bg-gray-50 active:bg-gray-100 transition"
            >
              <img src={listing.imageUrl} className="w-12 h-12 rounded-full object-cover border border-gray-100 bg-gray-200" alt="Crop" />
              <div className="flex-grow min-w-0">
                <div className="flex justify-between items-start">
                   <h3 className="font-bold text-gray-900 truncate">{listing.cropType}</h3>
                   <span className="text-[10px] text-gray-400 whitespace-nowrap">
                     {new Date(listing.createdAt).toLocaleDateString()}
                   </span>
                </div>
                <p className="text-sm text-gray-500 truncate">
                   {listing.status === 'OPEN' ? `${listing.offers.length} Active Offers` : `Deal ${listing.status}`}
                </p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
