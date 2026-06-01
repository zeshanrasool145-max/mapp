
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { MapPin, Package, Clock, ArrowRight, TrendingUp } from 'lucide-react';
import { UserRole } from '../types';

export const LiveFeed: React.FC = () => {
  const { listings, user } = useAppContext();
  const navigate = useNavigate();

  // Show only OPEN or NEGOTIATING deals in the live feed
  const liveListings = listings
    .filter(l => l.status === 'OPEN' || l.status === 'NEGOTIATING')
    .sort((a, b) => b.createdAt - a.createdAt);

  const getTimeAgo = (timestamp: number) => {
    const seconds = Math.floor((Date.now() - timestamp) / 1000);
    if (seconds < 60) return 'Just now';
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  return (
    <div className="space-y-3 p-3 pb-24 max-w-md mx-auto">
      <div className="flex justify-between items-center mb-1 px-1">
        <div>
          <h1 className="text-xl font-bold text-gray-900 flex items-center">
            <span className="w-2.5 h-2.5 bg-red-500 rounded-full mr-2 animate-pulse"></span>
            Live Posts
          </h1>
          <p className="text-xs text-gray-500">Real-time listing feed</p>
        </div>
      </div>

      <div className="space-y-3">
        {liveListings.map(listing => (
          <div 
            key={listing.id}
            onClick={() => navigate(`/deal/${listing.id}`)}
            className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden cursor-pointer active:scale-[0.98] transition touch-manipulation"
          >
            {/* Header with User Info */}
            <div className="p-3 pb-2 flex justify-between items-start">
               <div className="flex items-center gap-2">
                 <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold text-agri-700 text-xs">
                   {listing.farmerName.charAt(0)}
                 </div>
                 <div>
                   <h3 className="font-bold text-gray-900 text-sm leading-tight">{listing.farmerName}</h3>
                   <div className="flex items-center text-[10px] text-gray-500 mt-0.5">
                     <Clock className="w-2.5 h-2.5 mr-1" />
                     {getTimeAgo(listing.createdAt)}
                     <span className="mx-1">•</span>
                     <MapPin className="w-2.5 h-2.5 mr-1" />
                     {listing.location.split(',')[0]}
                   </div>
                 </div>
               </div>
               <div className="bg-red-50 text-red-600 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider">
                 Live
               </div>
            </div>

            {/* Content */}
            <div className="px-3 py-1">
               <div className="flex gap-3">
                  <img src={listing.imageUrl} alt={listing.cropType} className="w-16 h-16 rounded-lg object-cover flex-shrink-0 bg-gray-100 border border-gray-50" />
                  <div className="flex-grow min-w-0">
                     <h4 className="text-base font-bold text-gray-800 truncate">{listing.cropType}</h4>
                     <p className="text-xs text-gray-600 line-clamp-2 mb-1 leading-relaxed">{listing.description}</p>
                     <div className="flex items-center gap-2 text-[10px] font-medium">
                        <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-700 flex items-center whitespace-nowrap">
                          <Package className="w-2.5 h-2.5 mr-1" />
                          {listing.quantity} kg
                        </span>
                        <span className="bg-gray-100 px-1.5 py-0.5 rounded text-gray-700 whitespace-nowrap">
                          Gr. {listing.quality}
                        </span>
                     </div>
                  </div>
               </div>
            </div>

            {/* Action Footer */}
            <div className="px-3 py-2 bg-gray-50 border-t border-gray-100 flex justify-between items-center mt-2">
               <div className="text-xs">
                 <span className="text-gray-500">Ask:</span>
                 <span className="font-bold text-gray-900 ml-1">{listing.basePrice}</span>
               </div>
               
               {user?.role === UserRole.BROKER ? (
                 <button className="bg-agri-600 text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm flex items-center active:bg-agri-700">
                   Rate <ArrowRight className="w-3 h-3 ml-1" />
                 </button>
               ) : (
                 <div className="flex items-center text-[10px] text-blue-600 font-medium">
                   <TrendingUp className="w-3 h-3 mr-1" />
                   {listing.offers.length} Offers
                 </div>
               )}
            </div>
          </div>
        ))}

        {liveListings.length === 0 && (
           <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
              <Package className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm">No live posts.</p>
           </div>
        )}
      </div>
    </div>
  );
};
