import React, { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { CROP_TYPES, MOCK_LOCATIONS } from '../constants';
import { DealStatus } from '../types';
import { Loader2, Camera } from 'lucide-react';

export const CreateListingForm: React.FC<{ onClose: () => void }> = ({ onClose }) => {
  const { addListing, user } = useAppContext();
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    cropType: CROP_TYPES[0],
    quantity: '',
    quality: 'A',
    location: MOCK_LOCATIONS[0],
    basePrice: '',
    description: '',
    imageUrl: ''
  });

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = reader.result as string;
        setImagePreview(base64);
        setFormData(prev => ({ ...prev, imageUrl: base64 }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    
    await addListing({
      id: Math.random().toString(36).substr(2, 9),
      farmerName: user?.name || 'Farmer',
      cropType: formData.cropType,
      quantity: Number(formData.quantity),
      quality: formData.quality as 'A'|'B'|'C',
      location: formData.location,
      basePrice: Number(formData.basePrice),
      description: formData.description || `Fresh ${formData.cropType} available.`,
      imageUrl: formData.imageUrl || `https://picsum.photos/seed/${formData.cropType}/400/300`,
      status: DealStatus.OPEN,
      offers: [],
      createdAt: Date.now()
    });
    
    setLoading(false);
    onClose();
  };

  return (
    <div className="bg-white p-6 rounded-lg shadow-lg border border-gray-100 mb-8">
      <h2 className="text-2xl font-bold text-agri-800 mb-6">Post New Crop</h2>
      
      <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-200">
         <div className="min-h-[200px] flex flex-col items-center justify-center border-2 border-dashed border-gray-300 rounded-lg bg-white relative overflow-hidden">
            {imagePreview ? (
              <img src={imagePreview} alt="Crop" className="h-48 object-cover w-full" />
            ) : (
              <label className="cursor-pointer text-center p-4 w-full h-full flex flex-col items-center justify-center">
                <Camera className="w-8 h-8 mx-auto text-gray-400 mb-2" />
                <span className="text-sm text-gray-500">Click to Upload Photo</span>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>
            )}
         </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase">Crop</label>
            <select 
              className="w-full p-2 border rounded bg-white"
              value={formData.cropType}
              onChange={e => setFormData({...formData, cropType: e.target.value})}
            >
              {CROP_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 uppercase">Quantity (kg)</label>
            <input 
              type="number" 
              placeholder="e.g. 500"
              className="w-full p-2 border rounded"
              required
              value={formData.quantity}
              onChange={e => setFormData({...formData, quantity: e.target.value})}
            />
          </div>
        </div>

        <div>
          <label className="text-xs font-medium text-gray-500 uppercase">Quality</label>
          <select 
            className="w-full p-2 border rounded bg-white"
            value={formData.quality}
            onChange={e => setFormData({...formData, quality: e.target.value})}
          >
            <option value="A">Grade A</option>
            <option value="B">Grade B</option>
            <option value="C">Grade C</option>
          </select>
        </div>

        <div>
          <label className="text-xs font-medium text-gray-500 uppercase">Description</label>
          <textarea 
             placeholder="Describe your crop..."
             className="w-full rounded-md border-gray-300 p-2 text-sm border"
             rows={3}
             value={formData.description}
             onChange={e => setFormData({...formData, description: e.target.value})}
           />
        </div>

        <div className="flex justify-end space-x-3 pt-4">
          <button type="button" onClick={onClose} className="px-4 py-2 border rounded text-sm">Cancel</button>
          <button type="submit" disabled={loading} className="px-4 py-2 bg-agri-600 text-white rounded text-sm font-medium flex items-center">
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
            Post Listing
          </button>
        </div>
      </form>
    </div>
  );
};
