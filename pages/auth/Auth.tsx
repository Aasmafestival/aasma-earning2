import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button, Input, Card } from '../../components/ui/Shared';
import { User, ArrowRight } from 'lucide-react';
import { CreatorAuth } from '../creator/CreatorAuth';

interface AuthPageProps {
    onCreatorGateAccess?: () => void;
}

export const AuthPage: React.FC<AuthPageProps> = ({ onCreatorGateAccess }) => {
  const [isLogin, setIsLogin] = useState(true);
  const { login, register, loginAsGuest } = useApp();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // Local state to conditionally render Creator Auth if gatekeeper credentials match
  const [showCreatorAuth, setShowCreatorAuth] = useState(false);

  // Form States
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [mobile, setMobile] = useState('');
  const [referral, setReferral] = useState('');
  const [profileImage, setProfileImage] = useState<File | null>(null);

  if (showCreatorAuth) {
      return <CreatorAuth />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    if (isLogin) {
      const res = await login(email, password);
      if (res.isCreatorGate) {
          // If we have a parent handler (App.tsx), call it
          if (onCreatorGateAccess) {
              onCreatorGateAccess();
          } else {
              // Fallback for standalone usage
              setShowCreatorAuth(true);
          }
      } else if (!res.success) {
          setError(res.msg);
      }
    } else {
        // Mock image upload by using a placeholder + random ID if no file, or create object URL
        let imgUrl = `https://picsum.photos/seed/${Date.now()}/200`;
        if (profileImage) {
            imgUrl = URL.createObjectURL(profileImage);
        }

        const res = await register({
            email,
            password,
            fullName,
            mobile,
            profileImage: imgUrl,
            referredBy: referral || undefined
        });
        if (!res.success) setError(res.msg);
    }
    setLoading(false);
  };

  const handleGuestAccess = async () => {
      setLoading(true);
      await loginAsGuest();
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <Card className="w-full max-w-md p-8 bg-zinc-950 border-zinc-800">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-black text-emerald-500 mb-2">TaskMaster Pro</h1>
          <p className="text-zinc-400">{isLogin ? 'Welcome back, earner!' : 'Join us and start earning'}</p>
        </div>

        {error && <div className="bg-red-500/10 text-red-500 p-3 rounded-lg mb-4 text-sm text-center">{error}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <>
              <Input label="Full Name" value={fullName} onChange={e => setFullName(e.target.value)} required />
              <Input label="Mobile Number" value={mobile} onChange={e => setMobile(e.target.value)} required />
              <div className="space-y-1">
                 <label className="block text-xs font-medium text-zinc-400 ml-1">Profile Picture</label>
                 <input type="file" accept="image/*" onChange={e => setProfileImage(e.target.files ? e.target.files[0] : null)} className="block w-full text-sm text-zinc-400 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-zinc-800 file:text-emerald-500 hover:file:bg-zinc-700"/>
              </div>
            </>
          )}
          
          <Input label="Email Address" type="email" value={email} onChange={e => setEmail(e.target.value)} required />
          <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} required />
          
          {!isLogin && (
             <Input label="Referral Code (Optional)" value={referral} onChange={e => setReferral(e.target.value)} />
          )}

          <Button type="submit" className="w-full mt-4" disabled={loading}>
            {loading ? 'Processing...' : (isLogin ? 'Login' : 'Register Now')}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <button 
            onClick={() => setIsLogin(!isLogin)} 
            className="text-sm text-zinc-400 hover:text-emerald-500 transition-colors"
          >
            {isLogin ? "Don't have an account? Sign Up" : "Already have an account? Login"}
          </button>
        </div>

        {/* Skip Registration / Guest Access */}
        <div className="mt-8 border-t border-zinc-800 pt-6">
            <button 
                onClick={handleGuestAccess}
                disabled={loading}
                className="w-full py-3 bg-zinc-900 hover:bg-zinc-800 text-white rounded-xl flex items-center justify-center gap-2 transition-all font-medium border border-zinc-800 hover:border-emerald-500/50 group"
            >
                Start Earning Without Registration
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform text-emerald-500" />
            </button>
        </div>
      </Card>
    </div>
  );
};