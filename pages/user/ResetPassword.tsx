import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button, Input, Card } from '../../components/ui/Shared';
import { ArrowLeft, Lock, CheckCircle } from 'lucide-react';

export const ResetPassword: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { currentUser, updateUser } = useApp();
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  if (!currentUser) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 1. Verify Current Password
    // If the user has a password set (normal user), check it.
    if (currentUser.password && currentPass !== currentUser.password) {
        setError('Incorrect current password.');
        return;
    }

    // 2. Validate New Password
    if (newPass.length < 6) {
        setError('New password must be at least 6 characters.');
        return;
    }

    if (newPass !== confirmPass) {
        setError('New passwords do not match.');
        return;
    }

    if (currentUser.password && currentPass === newPass) {
        setError('New password cannot be the same as the old password.');
        return;
    }

    // 3. Update in Database
    updateUser({
        ...currentUser,
        password: newPass
    });

    // 4. Show Success
    setSuccess(true);
    setTimeout(() => {
        onBack();
    }, 2000);
  };

  if (success) {
      return (
        <div className="min-h-screen bg-black text-white p-4 pt-20 flex flex-col items-center justify-center text-center">
            <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mb-6 text-emerald-500 animate-in zoom-in duration-300">
                <CheckCircle size={40} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Password Updated!</h2>
            <p className="text-zinc-400">Your password has been changed successfully.</p>
        </div>
      );
  }

  return (
    <div className="min-h-screen bg-black text-white p-4 pt-8 pb-24">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8 sticky top-0 bg-black/90 backdrop-blur-md py-4 z-10 border-b border-zinc-800">
        <button onClick={onBack} className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors">
          <ArrowLeft size={24} />
        </button>
        <div>
          <h1 className="text-xl font-bold text-white">Reset Password</h1>
          <p className="text-xs text-zinc-400">Secure your account</p>
        </div>
      </div>

      <Card className="p-6 bg-zinc-900 border-zinc-800">
        <div className="flex justify-center mb-6">
            <div className="p-4 bg-black rounded-full border border-zinc-800 text-emerald-500">
                <Lock size={32} />
            </div>
        </div>

        {error && <div className="bg-red-500/10 text-red-500 p-3 rounded-lg mb-4 text-sm text-center font-medium border border-red-500/20">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
            <Input 
                label="Current Password" 
                type="password" 
                value={currentPass} 
                onChange={e => setCurrentPass(e.target.value)} 
                required={!!currentUser.password}
                placeholder="Enter old password"
            />
            
            <div className="h-px bg-zinc-800 my-4"></div>

            <Input 
                label="New Password" 
                type="password" 
                value={newPass} 
                onChange={e => setNewPass(e.target.value)} 
                required 
                placeholder="Minimum 6 characters"
            />

            <Input 
                label="Confirm New Password" 
                type="password" 
                value={confirmPass} 
                onChange={e => setConfirmPass(e.target.value)} 
                required 
                placeholder="Re-enter new password"
            />

            <Button type="submit" className="w-full mt-6 py-3 font-bold text-lg">
                Update Password
            </Button>
        </form>
      </Card>
    </div>
  );
};