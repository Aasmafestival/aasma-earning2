import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button, Input, Card } from '../../components/ui/Shared';
import { ArrowLeft, CreditCard, Save } from 'lucide-react';

export const PaymentMethods: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { currentUser, updateUser } = useApp();
  
  const [formData, setFormData] = useState({
      accountName: currentUser?.paymentDetails?.accountName || '',
      upiId: currentUser?.paymentDetails?.upiId || '',
      confirmUpiId: currentUser?.paymentDetails?.upiId || '',
      mobile: currentUser?.paymentDetails?.mobile || currentUser?.mobile || ''
  });
  const [error, setError] = useState('');

  if (!currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
      e.preventDefault();
      setError('');

      if (formData.upiId !== formData.confirmUpiId) {
          setError('UPI IDs do not match');
          return;
      }

      updateUser({
          ...currentUser,
          paymentDetails: {
              accountName: formData.accountName,
              upiId: formData.upiId,
              mobile: formData.mobile
          }
      });
      
      alert('Payment Method Saved Successfully!');
      onBack();
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 pt-8 pb-24">
        <div className="flex items-center gap-4 mb-8 sticky top-0 bg-black/90 backdrop-blur-md py-4 z-10 border-b border-zinc-800">
            <button onClick={onBack} className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors">
                <ArrowLeft size={24} />
            </button>
            <div>
                <h1 className="text-xl font-bold text-white">Payment Method</h1>
                <p className="text-xs text-zinc-400">Add or update your withdrawal info</p>
            </div>
        </div>

        <Card className="p-6 bg-zinc-900 border-zinc-800 max-w-lg mx-auto">
            <div className="flex justify-center mb-6">
                <div className="p-4 bg-black rounded-full border border-zinc-800 text-emerald-500">
                    <CreditCard size={32} />
                </div>
            </div>

            {error && <div className="bg-red-500/10 text-red-500 p-3 rounded-lg mb-4 text-sm text-center border border-red-500/20">{error}</div>}

            <form onSubmit={handleSubmit} className="space-y-4">
                <Input 
                    label="Account Holder Name" 
                    placeholder="As per bank records"
                    value={formData.accountName}
                    onChange={e => setFormData({...formData, accountName: e.target.value})}
                    required
                />

                <Input 
                    label="UPI ID" 
                    placeholder="e.g. mobile@ybl"
                    value={formData.upiId}
                    onChange={e => setFormData({...formData, upiId: e.target.value})}
                    required
                />

                <Input 
                    label="Confirm UPI ID" 
                    placeholder="Re-enter UPI ID"
                    value={formData.confirmUpiId}
                    onChange={e => setFormData({...formData, confirmUpiId: e.target.value})}
                    required
                />

                <Input 
                    label="Mobile Number" 
                    type="tel"
                    placeholder="Linked to payment"
                    value={formData.mobile}
                    onChange={e => setFormData({...formData, mobile: e.target.value})}
                    required
                />

                <Button type="submit" className="w-full mt-4 flex items-center justify-center gap-2 py-3 text-lg">
                    <Save size={20} /> Save Details
                </Button>
            </form>
        </Card>
    </div>
  );
};