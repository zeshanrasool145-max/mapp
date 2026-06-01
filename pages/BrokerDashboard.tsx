
import React from 'react';
import { useAppContext } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { MapPin, Package, DollarSign, ArrowRight } from 'lucide-react';

export const BrokerDashboard: React.FC = () => {
  const { listings } = useAppContext();
  const navigate = useNavigate();

  const activeListings = listings.filter(l => l.status === 'OPEN' || l.status === 'NEGOTIATING');

  return (
    <div className="space-y-4 p-4 pb-24 max-w-md mx-auto">
      <div className="bg-white p-5 rounded-2xl shadow-sm border border-gray-200">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Marketplace</h1>
        <p className="text-sm text-gray-500">Find fresh crops and make real-time offers.</p>
      </div>

      <div className="grid grid-cols-1 gap-4">
        {activeListings.map(listing => (
           <div 
             key={listing.id}
             className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex flex-col active:border-agri-300 transition cursor-pointer"
             onClick={() => navigate(`/deal/${listing.id}`)}
           >
             <div className="flex w-full gap-4 mb-3">
               <img 
                 src={listing.imageUrl} 
                 alt={listing.cropType} 
                 className="w-24 h-24 object-cover rounded-lg flex-shrink-0 bg-gray-100"
               />
               <div className="flex-grow min-w-0">
                 <div className="flex justify-between items-start mb-1">
                   <div>
                     <h3 className="text-lg font-bold text-gray-900 truncate">{listing.cropType}</h3>
                     <p className="text-xs text-gray-500">{listing.farmerName}</p>
                   </div>
                   <span className="bg-green-100 text-green-800 text-[10px] px-2 py-0.5 rounded-full font-bold">
                      LIVE
                   </span>
                 </div>
                 
                 <p className="text-gray-600 text-xs line-clamp-2 mb-2 leading-snug">{listing.description}</p>
                 
                 <div className="flex flex-wrap gap-2 text-[10px] text-gray-600">
                   <span className="flex items-center bg-gray-50 px-1.5 py-0.5 rounded"><MapPin className="w-3 h-3 mr-1"/> {listing.location.split(',')[0]}</span>
                   <span className="flex items-center bg-gray-50 px-1.5 py-0.5 rounded"><Package className="w-3 h-3 mr-1"/> {listing.quantity}kg</span>
                 </div>
               </div>
             </div>

             <div className="flex items-center justify-between border-t border-gray-50 pt-3">
               <div className="text-sm font-bold text-agri-700">
                 Ask: {listing.basePrice}
               </div>
               <button 
                 className="bg-agri-600 text-white font-medium py-1.5 px-4 rounded-lg shadow-sm text-xs flex items-center active:bg-agri-700"
               >
                 Offer
                 <ArrowRight className="w-3 h-3 ml-1" />
               </button>
             </div>
           </div>
        ))}

        {activeListings.length === 0 && (
          <div className="text-center py-20 text-gray-500 text-sm">
            No active listings available.
          </div>
        )}
      </div>
    </div>
  );
};
