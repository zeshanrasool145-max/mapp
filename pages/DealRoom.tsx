
import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppContext } from '../context/AppContext';
import { UserRole, DealStatus, ChatMessage } from '../types';
import { Send, Video, Phone, AlertTriangle, XCircle, MapPin, Check, ChevronLeft, PhoneCall, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export const DealRoom: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { listings, user, addOffer, acceptOffer, declineOffer, completeDeal, getDealMessages, sendDealMessage } = useAppContext();
  const listing = listings.find(l => l.id === id);

  const [bidAmount, setBidAmount] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState('');
  const [showCompleteConfirm, setShowCompleteConfirm] = useState(false);
  const [declineOfferId, setDeclineOfferId] = useState<string | null>(null);
  const [callState, setCallState] = useState<'NONE' | 'AUDIO' | 'VIDEO'>('NONE');
  
  const chatEndRef = useRef<HTMLDivElement>(null);
  const lastMessageIdRef = useRef<string | null>(null);

  useEffect(() => {
    if (!listing) navigate('/home');
  }, [listing, navigate]);

  // Load messages on mount and interval
  useEffect(() => {
    if (listing?.id) {
      setMessages(getDealMessages(listing.id));
      const interval = setInterval(() => {
        setMessages(getDealMessages(listing.id));
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [listing?.id, getDealMessages]);

  // Smart Auto-Scroll: Only scroll if the last message is new
  useEffect(() => {
    const lastMsg = messages[messages.length - 1];
    if (lastMsg && lastMsg.id !== lastMessageIdRef.current) {
      lastMessageIdRef.current = lastMsg.id;
      // Small timeout to allow render
      setTimeout(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      }, 100);
    }
  }, [messages]);

  if (!listing || !user) return null;

  const handlePlaceBid = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bidAmount) return;
    
    addOffer(listing.id, {
      id: Date.now().toString(),
      brokerName: user.name, 
      amount: Number(bidAmount),
      timestamp: Date.now()
    });
    setBidAmount('');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    
    sendDealMessage(listing.id, chatInput);
    // Optimistically update
    setMessages(getDealMessages(listing.id)); 
    setChatInput('');
  };

  const handleCompleteDeal = () => {
    completeDeal(listing.id);
    setShowCompleteConfirm(false);
  };

  const confirmDecline = () => {
    if (declineOfferId) {
      declineOffer(listing.id, declineOfferId);
      setDeclineOfferId(null);
    }
  };

  const simulateCall = (type: 'AUDIO' | 'VIDEO') => {
    setCallState(type);
    setTimeout(() => {
      setCallState('NONE');
    }, 5000); // Simulate 5s call attempt
  };

  const isFarmer = user.role === UserRole.FARMER;
  const isAccepted = listing.status === DealStatus.ACCEPTED || listing.status === DealStatus.COMPLETED;

  const chartData = (listing.offers || []).map((o, index) => ({
    name: `Offer ${index + 1}`,
    amount: o.amount,
    broker: o.brokerName
  }));

  return (
    // Fixed Overlay to take over the screen layout for Chat
    <div className="fixed inset-0 z-[60] bg-gray-50 flex flex-col h-[100dvh] w-full max-w-md mx-auto sm:relative sm:z-0">
      
      {/* Call Overlay */}
      {callState !== 'NONE' && (
        <div className="absolute inset-0 z-[70] bg-gray-900/95 flex flex-col items-center justify-center text-white animate-in fade-in duration-300">
          <div className="w-24 h-24 bg-white/10 rounded-full flex items-center justify-center mb-6 animate-pulse">
            {callState === 'AUDIO' ? <Phone className="w-10 h-10" /> : <Video className="w-10 h-10" />}
          </div>
          <h2 className="text-2xl font-bold mb-2">Calling {isFarmer ? 'Broker' : 'Farmer'}...</h2>
          <p className="text-gray-400">Connecting via secure line...</p>
          <div className="mt-8 text-3xl font-mono tracking-widest">00:03</div>
          <button 
            onClick={() => setCallState('NONE')}
            className="mt-12 bg-red-500 p-4 rounded-full hover:bg-red-600 transition shadow-xl shadow-red-500/30"
          >
            <PhoneCall className="w-6 h-6 rotate-[135deg]" />
          </button>
        </div>
      )}

      {/* Confirmation Modals */}
      {(declineOfferId || showCompleteConfirm) && (
        <div className="absolute inset-0 z-[80] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-xl shadow-2xl p-6 max-w-sm w-full">
            <div className="flex flex-col items-center text-center mb-6">
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${declineOfferId ? 'bg-red-100' : 'bg-yellow-100'}`}>
                {declineOfferId ? <XCircle className="w-6 h-6 text-red-600" /> : <AlertTriangle className="w-6 h-6 text-yellow-600" />}
              </div>
              <h3 className="text-xl font-bold text-gray-900">{declineOfferId ? 'Decline Offer?' : 'Complete Deal?'}</h3>
              <p className="text-gray-500 text-sm mt-2">
                {declineOfferId ? 'This offer will be removed permanently.' : 'Marking this transaction as complete cannot be undone.'}
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => { setDeclineOfferId(null); setShowCompleteConfirm(false); }}
                className="flex-1 py-3 bg-gray-100 text-gray-700 font-bold rounded-xl hover:bg-gray-200"
              >
                Cancel
              </button>
              <button
                onClick={declineOfferId ? confirmDecline : handleCompleteDeal}
                className={`flex-1 py-3 font-bold rounded-xl shadow-lg text-white ${declineOfferId ? 'bg-red-600 hover:bg-red-700' : 'bg-agri-600 hover:bg-agri-700'}`}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Fixed Header */}
      <div className="bg-white border-b border-gray-200 p-3 shadow-sm z-10 flex-shrink-0">
        <div className="flex justify-between items-center mb-2">
          <button onClick={() => navigate(-1)} className="flex items-center text-gray-500 text-sm py-1">
            <ChevronLeft className="w-5 h-5 mr-1" /> Back
          </button>
          
          {isAccepted && listing.status === DealStatus.ACCEPTED && (
             <button 
              onClick={() => setShowCompleteConfirm(true)}
              className="px-3 py-1.5 bg-gray-900 text-white text-xs font-bold rounded-lg hover:bg-black transition shadow"
             >
               Mark Complete
             </button>
           )}
        </div>
        
        <div className="flex justify-between items-start">
           <div>
             <h1 className="text-lg font-bold text-gray-900 flex items-center gap-2">
               {listing.cropType} 
               <span className={`text-[10px] px-2 py-0.5 rounded-full border uppercase ${
                 isAccepted ? 'bg-green-50 text-green-700 border-green-200' : 'bg-blue-50 text-blue-700 border-blue-200'
               }`}>
                 {listing.status}
               </span>
             </h1>
             <p className="text-gray-500 text-xs flex items-center">
               <MapPin className="w-3 h-3 mr-1" /> {listing.location.split(',')[0]}
             </p>
           </div>
           
           {/* Header Call Icons - Always visible at top */}
           {isAccepted && (
             <div className="flex gap-2">
                <button 
                  onClick={() => simulateCall('AUDIO')}
                  className="p-2 bg-agri-50 text-agri-700 rounded-full hover:bg-agri-100 transition shadow-sm"
                >
                  <Phone className="w-5 h-5" />
                </button>
                <button 
                  onClick={() => simulateCall('VIDEO')}
                  className="p-2 bg-agri-50 text-agri-700 rounded-full hover:bg-agri-100 transition shadow-sm"
                >
                  <Video className="w-5 h-5" />
                </button>
             </div>
           )}
        </div>
      </div>

      {/* Main Content Area - Scrollable */}
      <div className="flex-1 overflow-y-auto bg-gray-50 scrollbar-hide relative">
        {/* Bidding Section (Only visible if OPEN) */}
        {!isAccepted && (
          <div className="p-4 pb-20">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-4">
               <h2 className="text-sm font-bold text-gray-900 mb-4 flex items-center justify-between">
                  Live Market
                  <span className="bg-agri-100 text-agri-800 text-[10px] px-2 py-0.5 rounded-full">{listing.offers.length} Bids</span>
               </h2>
               <div style={{ width: '100%', height: 160, minWidth: 0 }} className="mb-4">
                 {chartData.length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <Bar dataKey="amount" radius={[4, 4, 0, 0]}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.amount >= listing.basePrice ? '#10b981' : '#6ee7b7'} />
                        ))}
                      </Bar>
                      <Tooltip cursor={{fill: 'transparent'}} contentStyle={{borderRadius: '8px', border: 'none', fontSize: '12px'}} />
                    </BarChart>
                  </ResponsiveContainer>
                 ) : (
                   <div className="h-full flex items-center justify-center text-xs text-gray-400 border border-dashed rounded bg-gray-50">No Data</div>
                 )}
               </div>

               <div className="space-y-3">
                  {listing.offers.length === 0 ? (
                    <p className="text-center text-gray-400 text-xs py-4">No offers yet. Be the first!</p>
                  ) : (
                    listing.offers.sort((a,b) => b.amount - a.amount).map(offer => (
                      <div key={offer.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg border border-gray-100">
                        <div>
                          <span className="font-bold text-gray-900 block text-sm">{offer.brokerName}</span>
                          <span className="text-[10px] text-gray-500">Offered {offer.amount} PKR/kg</span>
                        </div>
                        {isFarmer && (
                          <div className="flex gap-2">
                             <button onClick={() => setDeclineOfferId(offer.id)} className="p-2 text-red-500 hover:bg-red-50 rounded-lg">
                               <XCircle className="w-4 h-4" />
                             </button>
                             <button onClick={() => acceptOffer(listing.id, offer.id)} className="px-3 py-1.5 bg-agri-600 text-white rounded-lg text-xs font-bold hover:bg-agri-700">
                               Accept
                             </button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
               </div>
            </div>
            
            {!isFarmer && user.role === UserRole.BROKER && (
              <div className="bg-white p-4 rounded-xl border border-gray-200 mt-4 shadow-lg">
                <form onSubmit={handlePlaceBid} className="flex gap-2">
                   <div className="relative flex-grow">
                      <span className="absolute left-3 top-3 text-gray-500 text-xs font-bold">PKR</span>
                      <input 
                        type="number" 
                        placeholder="Price per KG"
                        className="w-full rounded-xl border-gray-300 bg-gray-50 border p-2.5 pl-10 text-sm focus:ring-2 focus:ring-agri-500 outline-none"
                        value={bidAmount}
                        onChange={(e) => setBidAmount(e.target.value)}
                      />
                   </div>
                   <button type="submit" className="bg-agri-600 text-white px-5 rounded-xl font-bold text-sm">Bid</button>
                </form>
              </div>
            )}
          </div>
        )}

        {/* Chat Section (Accepted) */}
        {isAccepted && (
          <div className="p-4 space-y-4">
             {messages.length === 0 && <p className="text-center text-gray-400 text-xs mt-10">Start the conversation...</p>}
             {messages.map((msg, idx) => (
                msg.isSystem ? (
                  <div key={idx} className="flex justify-center my-4 animate-in fade-in slide-in-from-top-2">
                    <div className="bg-green-50 text-green-800 text-xs px-4 py-3 rounded-xl text-center border border-green-100 max-w-[90%] shadow-sm">
                       <p className="font-bold mb-1 flex items-center justify-center gap-1"><Check className="w-3 h-3"/> System Update</p>
                       {msg.text}
                    </div>
                  </div>
                ) : (
                 <div key={idx} className={`flex ${msg.sender === user.name ? 'justify-end' : 'justify-start'}`}>
                   <div className={`max-w-[80%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
                     msg.sender === user.name 
                       ? 'bg-agri-600 text-white rounded-br-none' 
                       : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                   }`}>
                     {msg.text}
                     <span className={`text-[9px] block text-right mt-1 ${msg.sender === user.name ? 'text-agri-200' : 'text-gray-400'}`}>
                       {new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                     </span>
                   </div>
                 </div>
                )
             ))}
             <div ref={chatEndRef} />
          </div>
        )}
      </div>

      {/* Chat Input (Fixed Bottom relative to DealRoom container) */}
      {isAccepted && (
        <div className="bg-white border-t border-gray-200 p-3 z-20 flex-shrink-0 safe-area-bottom">
            <form onSubmit={handleSendMessage} className="flex gap-2">
              <input 
                type="text" 
                placeholder="Type a message..." 
                className="flex-grow rounded-full bg-gray-100 border-transparent focus:bg-white focus:border-agri-500 focus:ring-0 px-4 py-2 text-sm transition"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
              />
              <button 
                type="submit" 
                disabled={!chatInput.trim()}
                className="bg-agri-600 text-white p-2.5 rounded-full hover:bg-agri-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
        </div>
      )}
    </div>
  );
};
