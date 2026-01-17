import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button, Card, Input, Modal } from '../../components/ui/Shared';
import { ArrowLeft, MapPin, Briefcase, Calendar, Edit2, Save, X, Camera, Users, UserCheck } from 'lucide-react';

export const UserProfile: React.FC<{ onBack: () => void }> = ({ onBack }) => {
  const { currentUser, updateUser, users } = useApp();
  const [isEditing, setIsEditing] = useState(false);
  const [showFollowList, setShowFollowList] = useState<'followers' | 'following' | null>(null);

  // Form State
  const [formData, setFormData] = useState({
    fullName: currentUser?.fullName || '',
    profession: currentUser?.profession || '',
    description: currentUser?.description || '',
    city: currentUser?.city || '',
    state: currentUser?.state || '',
    country: currentUser?.country || '',
    profileImage: currentUser?.profileImage || ''
  });

  if (!currentUser) return null;

  const joinDate = new Date(currentUser.joinDate).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
  });

  const followersCount = currentUser.followers?.length || 0;
  const followingCount = currentUser.following?.length || 0;

  // Get list of users for modal
  const listUsers = showFollowList === 'followers' 
    ? users.filter(u => currentUser.followers?.includes(u.id))
    : users.filter(u => currentUser.following?.includes(u.id));

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          const url = URL.createObjectURL(file);
          setFormData({ ...formData, profileImage: url });
      }
  };

  const handleSave = () => {
      updateUser({
          ...currentUser,
          fullName: formData.fullName,
          profession: formData.profession,
          description: formData.description,
          city: formData.city,
          state: formData.state,
          country: formData.country,
          profileImage: formData.profileImage
      });
      setIsEditing(false);
  };

  return (
    <div className="min-h-screen bg-black text-white p-4 pt-8 pb-24">
        {/* Header */}
        <div className="flex items-center justify-between mb-8 sticky top-0 bg-black/90 backdrop-blur-md py-4 z-10 border-b border-zinc-800">
            <div className="flex items-center gap-4">
                <button onClick={onBack} className="p-2 rounded-full bg-zinc-900 hover:bg-zinc-800 transition-colors">
                    <ArrowLeft size={24} />
                </button>
                <h1 className="text-xl font-bold text-white">My Profile</h1>
            </div>
            {!isEditing && (
                <button onClick={() => setIsEditing(true)} className="flex items-center gap-2 text-emerald-500 hover:text-emerald-400">
                    <Edit2 size={18} /> <span className="text-sm font-bold">Edit</span>
                </button>
            )}
        </div>

        {/* VIEW MODE */}
        {!isEditing ? (
            <div className="max-w-xl mx-auto space-y-6">
                {/* Main Profile Card */}
                <Card className="p-6 bg-zinc-900 border-zinc-800 text-center relative overflow-hidden">
                    <div className="absolute top-0 left-0 right-0 h-24 bg-gradient-to-b from-emerald-900/40 to-transparent pointer-events-none"></div>
                    
                    <div className="relative inline-block mb-4">
                        <img 
                            src={currentUser.profileImage} 
                            alt="Profile" 
                            className="w-28 h-28 rounded-full border-4 border-black object-cover shadow-2xl"
                        />
                    </div>
                    
                    <h2 className="text-2xl font-bold text-white">{currentUser.fullName}</h2>
                    <p className="text-sm text-zinc-400 flex items-center justify-center gap-1 mt-1">
                        <Calendar size={14}/> Joined {joinDate}
                    </p>

                    {/* FOLLOW STATS BUTTONS */}
                    <div className="flex justify-center gap-4 mt-6 mb-2">
                        <button 
                            onClick={() => setShowFollowList('followers')}
                            className="bg-black/50 hover:bg-black border border-zinc-800 px-4 py-2 rounded-xl flex flex-col items-center min-w-[100px] transition-all active:scale-95"
                        >
                            <span className="text-xl font-bold text-white">{followersCount}</span>
                            <span className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Followers</span>
                        </button>

                        <button 
                            onClick={() => setShowFollowList('following')}
                            className="bg-black/50 hover:bg-black border border-zinc-800 px-4 py-2 rounded-xl flex flex-col items-center min-w-[100px] transition-all active:scale-95"
                        >
                            <span className="text-xl font-bold text-white">{followingCount}</span>
                            <span className="text-xs text-zinc-500 uppercase font-bold tracking-wider">Following</span>
                        </button>
                    </div>

                    <div className="mt-6 space-y-3 text-left">
                         <div className="bg-black/40 p-3 rounded-lg border border-zinc-800 flex justify-between items-center">
                             <span className="text-zinc-500 text-xs uppercase font-bold">Email</span>
                             <span className="text-zinc-300 font-mono text-sm">{currentUser.email}</span>
                         </div>
                         <div className="bg-black/40 p-3 rounded-lg border border-zinc-800 flex justify-between items-center">
                             <span className="text-zinc-500 text-xs uppercase font-bold">Password</span>
                             <span className="text-zinc-300 font-mono text-sm">••••••••••</span>
                         </div>
                    </div>
                </Card>
                
                <div className="h-px bg-zinc-800 w-full"></div>

                {/* Details Section */}
                <Card className="p-6 bg-zinc-900 border-zinc-800">
                    <h3 className="text-lg font-bold text-emerald-500 mb-4 border-b border-zinc-800 pb-2">About Me</h3>
                    
                    <div className="space-y-4">
                        <div>
                            <p className="text-zinc-500 text-xs uppercase mb-1 flex items-center gap-1"><Briefcase size={12}/> Profession</p>
                            <p className="text-lg text-white font-medium">{currentUser.profession || 'Not set'}</p>
                        </div>
                        
                        <div>
                            <p className="text-zinc-500 text-xs uppercase mb-1 flex items-center gap-1"><MapPin size={12}/> Location</p>
                            <p className="text-white">
                                {currentUser.city || 'City'}, {currentUser.state || 'State'}, {currentUser.country || 'Country'}
                            </p>
                        </div>

                        <div>
                            <p className="text-zinc-500 text-xs uppercase mb-1">Bio / Description</p>
                            <p className="text-zinc-300 leading-relaxed text-sm">
                                {currentUser.description || 'No description provided.'}
                            </p>
                        </div>
                    </div>
                </Card>
            </div>
        ) : (
            // EDIT MODE
            <div className="max-w-xl mx-auto animate-in fade-in slide-in-from-bottom-4 duration-300">
                 <Card className="p-6 bg-zinc-900 border-zinc-800">
                    <div className="text-center mb-6">
                        <div className="relative inline-block">
                             <img 
                                src={formData.profileImage} 
                                alt="Profile" 
                                className="w-24 h-24 rounded-full border-2 border-emerald-500 object-cover opacity-50"
                            />
                            <div className="absolute inset-0 flex items-center justify-center">
                                <label className="cursor-pointer bg-black/50 p-2 rounded-full hover:bg-emerald-500/80 transition-colors text-white">
                                    <Camera size={20} />
                                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                                </label>
                            </div>
                        </div>
                        <p className="text-xs text-zinc-500 mt-2">Tap icon to change photo</p>
                    </div>

                    <div className="space-y-4">
                        <Input label="Full Name" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} />
                        
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Profession" value={formData.profession} onChange={e => setFormData({...formData, profession: e.target.value})} placeholder="e.g. Student" />
                            <Input label="City/Village" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} placeholder="e.g. Mumbai" />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="State" value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} placeholder="e.g. Maharashtra" />
                            <Input label="Country" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} placeholder="e.g. India" />
                        </div>

                        <div>
                            <label className="block text-xs font-medium text-zinc-400 mb-1 ml-1">Bio / Description</label>
                            <textarea 
                                className="w-full bg-zinc-950 border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors h-24 resize-none"
                                value={formData.description}
                                onChange={e => setFormData({...formData, description: e.target.value})}
                                placeholder="Tell us something about yourself..."
                            />
                        </div>
                    </div>

                    <div className="flex gap-3 mt-8">
                        <Button onClick={handleSave} className="flex-1 flex items-center justify-center gap-2">
                            <Save size={18} /> Save Changes
                        </Button>
                        <Button onClick={() => setIsEditing(false)} variant="secondary" className="flex items-center justify-center gap-2">
                            <X size={18} /> Cancel
                        </Button>
                    </div>
                 </Card>
            </div>
        )}

        {/* LIST MODAL */}
        <Modal 
            isOpen={!!showFollowList} 
            onClose={() => setShowFollowList(null)} 
            title={showFollowList === 'followers' ? 'Followers' : 'Following'}
        >
            <div className="flex flex-col gap-3 max-h-[60vh] overflow-y-auto">
                {listUsers.length === 0 && <p className="text-zinc-500 text-center py-4">No users found.</p>}
                {listUsers.map(u => (
                    <div key={u.id} className="flex items-center gap-3 p-3 bg-zinc-950 rounded-lg border border-zinc-800">
                        <img src={u.profileImage} className="w-10 h-10 rounded-full" alt="" />
                        <div>
                            <p className="font-bold text-sm">{u.fullName}</p>
                            <p className="text-xs text-zinc-500">{u.profession || 'User'}</p>
                        </div>
                    </div>
                ))}
            </div>
        </Modal>
    </div>
  );
};