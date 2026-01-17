import React, { useState, useMemo } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card, Button, SectionTitle, Input } from '../../components/ui/Shared';
import { Copy, Share2, User, FileText, Shield, LogOut, Trophy, ChevronRight, Users, UserPlus, Check } from 'lucide-react';

export const ReferPage: React.FC = () => {
  const { currentUser, settings, transactions } = useApp();
  if (!currentUser) return null;

  const referralLink = `${window.location.origin}/#/register?ref=${currentUser.referralCode}`;
  
  const copyToClipboard = () => {
      navigator.clipboard.writeText(referralLink);
      alert('Link Copied!');
  };

  const refEarnings = transactions
    .filter(t => t.userId === currentUser.id && t.category === 'referral')
    .reduce((acc, curr) => acc + curr.amount, 0);

  return (
    <div className="pb-24 pt-20 px-4 min-h-screen bg-black text-white">
        <div className="text-center mb-8">
            <div className="w-20 h-20 bg-emerald-500/10 rounded-full flex items-center justify-center mx-auto mb-4 text-emerald-500">
                <Share2 size={40} />
            </div>
            <h1 className="text-2xl font-bold mb-2">Refer & Earn ₹{settings.referralReward}</h1>
            <p className="text-zinc-400 text-sm px-4">
                Share your link with friends. You get ₹{settings.referralReward} when they complete {settings.referralTaskThreshold} tasks.
            </p>
        </div>

        <Card className="p-4 bg-zinc-900 mb-8 border-dashed border-2 border-emerald-900">
            <p className="text-xs text-zinc-500 mb-2 uppercase tracking-wide">Your Referral Code</p>
            <div className="flex justify-between items-center bg-black p-3 rounded-lg border border-zinc-800">
                <span className="font-mono font-bold text-lg tracking-widest text-emerald-500">{currentUser.referralCode}</span>
                <button onClick={copyToClipboard} className="text-zinc-400 hover:text-white"><Copy size={20}/></button>
            </div>
        </Card>

        <Card className="p-4 bg-zinc-900">
            <div className="flex justify-between items-center">
                <span className="text-zinc-400">Total Referral Earnings</span>
                <span className="font-bold text-emerald-500 text-xl">₹{refEarnings}</span>
            </div>
        </Card>
    </div>
  );
};

export const MenuPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
    const { currentUser, logout, users, transactions, toggleFollow } = useApp();
    const [showLeaderboard, setShowLeaderboard] = useState(false);
    const [lbTab, setLbTab] = useState<'daily' | 'weekly' | 'monthly'>('daily');

    if (!currentUser) return null;

    // Leaderboard Calculation Logic
    const leaderboardData = useMemo(() => {
        const now = new Date();
        const cutoff = new Date();

        if (lbTab === 'daily') {
            cutoff.setHours(0, 0, 0, 0); // Start of today
        } else if (lbTab === 'weekly') {
            cutoff.setDate(now.getDate() - 7);
        } else if (lbTab === 'monthly') {
            cutoff.setDate(now.getDate() - 30);
        }

        // Calculate earnings for period
        const ranking = users.map(u => {
            const periodEarnings = transactions
                .filter(t => {
                    const tDate = new Date(t.date);
                    return t.userId === u.id && 
                           t.type === 'credit' && 
                           (t.category === 'task' || t.category === 'referral') &&
                           tDate >= cutoff;
                })
                .reduce((sum, t) => sum + t.coins, 0);
            
            return { ...u, periodEarnings };
        });

        // Sort by earnings desc, filter out zero earnings if desired (keeping 0 for demo)
        return ranking.sort((a, b) => b.periodEarnings - a.periodEarnings);
    }, [users, transactions, lbTab]);

    return (
        <div className="pb-24 pt-20 px-4 min-h-screen bg-black text-white">
            {/* Clickable Profile Header */}
            <div 
                onClick={() => onNavigate('profile')} 
                className="flex items-center gap-4 mb-8 bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50 cursor-pointer hover:bg-zinc-900 transition-colors group"
            >
                <img src={currentUser.profileImage} alt="Profile" className="w-16 h-16 rounded-full border-2 border-emerald-500 object-cover" />
                <div className="flex-1">
                    <h2 className="text-xl font-bold group-hover:text-emerald-500 transition-colors">{currentUser.fullName}</h2>
                    <p className="text-zinc-400 text-sm">{currentUser.email}</p>
                </div>
                <ChevronRight className="text-zinc-500 group-hover:text-white" />
            </div>

            <div className="grid gap-3">
                <Button variant="secondary" onClick={() => setShowLeaderboard(true)} className="flex items-center justify-between w-full p-4 h-auto">
                    <span className="flex items-center gap-3"><Trophy size={20} className="text-yellow-500"/> Leaderboard</span>
                </Button>
                
                <Button variant="secondary" onClick={() => onNavigate('privacy')} className="flex items-center justify-between w-full p-4 h-auto">
                    <span className="flex items-center gap-3"><Shield size={20} className="text-blue-500"/> Privacy Policy</span>
                </Button>

                <Button variant="secondary" onClick={() => onNavigate('terms')} className="flex items-center justify-between w-full p-4 h-auto">
                    <span className="flex items-center gap-3"><FileText size={20} className="text-purple-500"/> Terms & Conditions</span>
                </Button>

                <Button variant="secondary" onClick={() => onNavigate('reset-password')} className="flex items-center justify-between w-full p-4 h-auto">
                    <span className="flex items-center gap-3"><User size={20} className="text-zinc-400"/> Reset Password</span>
                </Button>

                <Button onClick={logout} variant="danger" className="flex items-center justify-center gap-2 mt-8 w-full">
                    <LogOut size={20} /> Logout
                </Button>
            </div>

            {/* FULL SCREEN LEADERBOARD MODAL */}
            {showLeaderboard && (
                <div className="fixed inset-0 z-50 bg-black flex flex-col animate-in slide-in-from-bottom duration-300">
                    {/* Header */}
                    <div className="p-4 border-b border-zinc-800 flex items-center justify-between bg-zinc-900/50 backdrop-blur-md">
                        <button onClick={() => setShowLeaderboard(false)} className="text-zinc-400 hover:text-white flex items-center gap-1">
                            <ChevronRight className="rotate-180" size={20}/> Back
                        </button>
                        <h2 className="font-bold text-lg flex items-center gap-2"><Trophy className="text-yellow-500" size={20}/> Leaderboard</h2>
                        <div className="w-12"></div>
                    </div>

                    {/* Tabs */}
                    <div className="flex p-2 bg-black border-b border-zinc-800">
                        {['daily', 'weekly', 'monthly'].map((tab) => (
                            <button
                                key={tab}
                                onClick={() => setLbTab(tab as any)}
                                className={`flex-1 py-3 text-sm font-bold uppercase tracking-wider rounded-lg transition-all ${
                                    lbTab === tab ? 'bg-emerald-600 text-white shadow-lg' : 'text-zinc-500 hover:bg-zinc-900'
                                }`}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>

                    {/* User List */}
                    <div className="flex-1 overflow-y-auto p-4 space-y-3">
                        {leaderboardData.map((u, idx) => {
                             const isMe = u.id === currentUser.id;
                             const isFollowing = currentUser.following?.includes(u.id);

                             return (
                                <div key={u.id} className={`flex items-center gap-3 p-4 rounded-xl border transition-all ${isMe ? 'bg-emerald-900/20 border-emerald-500/50' : 'bg-zinc-900 border-zinc-800'}`}>
                                    <div className={`font-black text-xl w-8 text-center ${idx === 0 ? 'text-yellow-400' : idx === 1 ? 'text-zinc-300' : idx === 2 ? 'text-amber-600' : 'text-zinc-600'}`}>
                                        #{idx + 1}
                                    </div>
                                    
                                    <img src={u.profileImage} className="w-12 h-12 rounded-full object-cover border-2 border-zinc-800" alt="" />
                                    
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="font-bold truncate text-white">{u.fullName}</p>
                                            {isMe && <span className="text-[10px] bg-emerald-500 text-black px-1.5 py-0.5 rounded font-bold">YOU</span>}
                                        </div>
                                        <p className="text-xs text-zinc-400 flex items-center gap-1">
                                            Earned: <span className="text-emerald-400 font-bold">+{u.periodEarnings}</span>
                                        </p>
                                    </div>

                                    {!isMe && (
                                        <button 
                                            onClick={() => toggleFollow(u.id)}
                                            className={`p-2 rounded-full transition-all ${isFollowing ? 'bg-zinc-800 text-zinc-400' : 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/50'}`}
                                        >
                                            {isFollowing ? <Check size={18}/> : <UserPlus size={18}/>}
                                        </button>
                                    )}
                                </div>
                             );
                        })}
                        
                        {leaderboardData.length === 0 && (
                            <div className="text-center py-10 text-zinc-500">
                                No activity found for this period.
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};