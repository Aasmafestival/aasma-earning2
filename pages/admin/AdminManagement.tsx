import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button, Card, Input, SectionTitle, Modal } from '../../components/ui/Shared';
import { Search, ShieldAlert, AlertTriangle, Snowflake, Trash2, Ban, Clock, Users, Trophy, Lock, Unlock, KeyRound, Video, Code, Plus, Play, Monitor, Link as LinkIcon, Edit2, FileText, Shield, Save } from 'lucide-react';
import { UserStatus, Ad } from '../../types';

// ... existing AdminTransactions and AdminUsers components ...

export const AdminTransactions: React.FC = () => {
    const { transactions, processWithdrawal } = useApp();
    // Filter only withdrawals
    const withdrawals = transactions.filter(t => t.category === 'withdrawal');

    return (
        <div className="space-y-4">
            <SectionTitle title="Withdrawal Requests" subtitle="Manage user payout requests" />
            {withdrawals.length === 0 && <p className="text-zinc-500">No requests found.</p>}
            {withdrawals.map(tx => (
                <Card key={tx.id} className="p-4 bg-zinc-900 border-zinc-800">
                    <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                        <div>
                            <p className="font-bold text-lg">Amount: ₹{tx.amount}</p>
                            <p className="text-sm text-zinc-400">User ID: {tx.userId}</p>
                            <p className="text-sm text-zinc-500">Date: {new Date(tx.date).toLocaleDateString()}</p>
                            <p className="text-xs text-emerald-500 font-mono mt-1">{tx.details}</p>
                        </div>
                        <div className="flex items-center gap-4">
                            <span className={`px-2 py-1 rounded text-xs uppercase font-bold ${
                                tx.status === 'pending' ? 'bg-yellow-500/20 text-yellow-500' :
                                tx.status === 'success' ? 'bg-emerald-500/20 text-emerald-500' : 'bg-red-500/20 text-red-500'
                            }`}>{tx.status}</span>
                            
                            {tx.status === 'pending' && (
                                <div className="flex gap-2">
                                    <Button onClick={() => processWithdrawal(tx.id, 'approve')} className="py-1 px-3 text-sm">Approve</Button>
                                    <Button onClick={() => processWithdrawal(tx.id, 'reject')} variant="danger" className="py-1 px-3 text-sm">Reject</Button>
                                    <Button onClick={() => processWithdrawal(tx.id, 'freeze')} variant="secondary" className="py-1 px-3 text-sm">Freeze</Button>
                                </div>
                            )}
                        </div>
                    </div>
                </Card>
            ))}
        </div>
    );
};

export const AdminUsers: React.FC = () => {
    const { users, manageUser } = useApp();
    const [search, setSearch] = useState('');
    const [selectedUser, setSelectedUser] = useState<any | null>(null);

    const filteredUsers = users.filter(u => u.fullName.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()));

    const getRelativeTime = (dateString: string) => {
        const diff = Date.now() - new Date(dateString).getTime();
        const minutes = Math.floor(diff / 60000);
        const hours = Math.floor(minutes / 60);
        const days = Math.floor(hours / 24);

        if (days > 0) return `${days} days ago`;
        if (hours > 0) return `${hours} hours ago`;
        return `${minutes} mins ago`;
    };

    return (
        <div>
            {/* Search Bar */}
            <div className="mb-8">
                <SectionTitle title="All Users" subtitle="Manage all registered users" />
                <div className="relative">
                    <Search className="absolute left-4 top-4 text-zinc-500" size={20} />
                    <input 
                        className="w-full bg-zinc-900 border border-zinc-800 text-white pl-12 pr-4 py-4 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors"
                        placeholder="Search User by Name or Email..." 
                        value={search} 
                        onChange={e => setSearch(e.target.value)} 
                    />
                </div>
            </div>

            {/* Users Grid */}
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {filteredUsers.map(u => (
                    <div 
                        key={u.id} 
                        className={`bg-zinc-900 border border-zinc-800 rounded-xl p-4 cursor-pointer hover:border-emerald-500 transition-all hover:scale-[1.02] flex flex-col items-center text-center ${u.status === UserStatus.BLOCKED ? 'opacity-50 grayscale' : ''}`} 
                        onClick={() => setSelectedUser(u)}
                    >
                        <div className="relative mb-3">
                            <img src={u.profileImage} alt="" className="w-16 h-16 rounded-full object-cover border-2 border-zinc-700" />
                            {u.status === UserStatus.BLOCKED && (
                                <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center">
                                    <Ban className="text-red-500" size={24} />
                                </div>
                            )}
                             {u.status === UserStatus.FROZEN && (
                                <div className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center">
                                    <Snowflake className="text-blue-500" size={24} />
                                </div>
                            )}
                        </div>
                        <p className="font-bold text-white truncate w-full">{u.fullName}</p>
                        <p className="text-xs text-zinc-500 mt-1">{getRelativeTime(u.joinDate)}</p>
                    </div>
                ))}
            </div>
            
            {filteredUsers.length === 0 && <p className="text-center text-zinc-500 mt-10">No users found matching "{search}"</p>}

            {/* User Profile Popup (Simplified as requested) */}
            <Modal isOpen={!!selectedUser} onClose={() => setSelectedUser(null)} title="User Profile">
                {selectedUser && (
                    <div className="space-y-6 text-center pt-4">
                        {/* Profile Info */}
                        <div className="flex flex-col items-center">
                            <img src={selectedUser.profileImage} className="w-24 h-24 rounded-full border-4 border-zinc-800 shadow-xl mb-4" alt="" />
                            <h2 className="text-2xl font-bold text-white">{selectedUser.fullName}</h2>
                            <div className="flex items-center gap-1 text-zinc-400 text-sm mt-1">
                                <Clock size={14}/> <span>Joined {getRelativeTime(selectedUser.joinDate)}</span>
                            </div>
                        </div>

                        {/* Stats */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                                <p className="text-zinc-500 text-xs uppercase font-bold flex items-center justify-center gap-1"><Trophy size={12}/> Tasks Done</p>
                                <p className="text-xl font-black text-emerald-500 mt-1">{selectedUser.tasksCompleted}</p>
                            </div>
                            <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800">
                                <p className="text-zinc-500 text-xs uppercase font-bold flex items-center justify-center gap-1"><Users size={12}/> Followers</p>
                                <p className="text-xl font-black text-white mt-1">{selectedUser.followers?.length || 0}</p>
                            </div>
                        </div>
                        
                        {/* Status Message if specific state */}
                        {selectedUser.status === UserStatus.BLOCKED && (
                             <p className="text-red-500 font-bold bg-red-500/10 py-2 rounded">⛔ USER BLOCKED</p>
                        )}
                        {selectedUser.status === UserStatus.FROZEN && (
                             <p className="text-blue-500 font-bold bg-blue-500/10 py-2 rounded">❄️ FROZEN (24 Hours)</p>
                        )}

                        {/* Action Buttons */}
                        <div className="grid grid-cols-3 gap-2 border-t border-zinc-800 pt-6">
                            <Button 
                                variant="secondary" 
                                className="flex flex-col items-center justify-center py-4 h-auto gap-2 text-red-400 hover:text-red-500 bg-red-900/10 hover:bg-red-900/20"
                                onClick={() => { manageUser(selectedUser.id, 'block'); setSelectedUser(null); }}
                            >
                                <Ban size={20} />
                                <span className="text-xs font-bold">BLOCK</span>
                            </Button>

                            <Button 
                                variant="secondary" 
                                className="flex flex-col items-center justify-center py-4 h-auto gap-2 text-blue-400 hover:text-blue-500 bg-blue-900/10 hover:bg-blue-900/20"
                                onClick={() => { manageUser(selectedUser.id, 'freeze'); setSelectedUser(null); }}
                            >
                                <Snowflake size={20} />
                                <span className="text-xs font-bold">FREEZE (1 Day)</span>
                            </Button>

                            <Button 
                                variant="secondary" 
                                className="flex flex-col items-center justify-center py-4 h-auto gap-2 text-zinc-400 hover:text-white"
                                onClick={() => { manageUser(selectedUser.id, 'reject'); setSelectedUser(null); }}
                            >
                                <Trash2 size={20} />
                                <span className="text-xs font-bold">DELETE</span>
                            </Button>
                        </div>
                        
                        {/* Unblock Option if needed */}
                        {(selectedUser.status === UserStatus.BLOCKED || selectedUser.status === UserStatus.FROZEN) && (
                            <Button 
                                className="w-full mt-2 bg-zinc-800 text-white" 
                                onClick={() => { manageUser(selectedUser.id, 'unblock'); setSelectedUser(null); }}
                            >
                                Activate / Unblock User
                            </Button>
                        )}
                    </div>
                )}
            </Modal>
        </div>
    );
};

export const AdminAds: React.FC = () => {
    const { ads, saveAd, deleteAd } = useApp();
    const [isCreating, setIsCreating] = useState(false);
    const [editingAdId, setEditingAdId] = useState<string | null>(null);

    // Form State
    const [adType, setAdType] = useState<'video' | 'code'>('video');
    const [name, setName] = useState('');
    const [content, setContent] = useState(''); // Video URL or HTML
    const [redirectUrl, setRedirectUrl] = useState('');
    const [buttonText, setButtonText] = useState('');
    const [triggerType, setTriggerType] = useState<'banner_top' | 'banner_bottom' | 'task_completion'>('task_completion');
    const [triggerThreshold, setTriggerThreshold] = useState('1');
    const [timer, setTimer] = useState('0'); // Duration/Close Timer
    const [endCardTimer, setEndCardTimer] = useState('5'); // New Timer for end card

    const resetForm = () => {
        setIsCreating(false);
        setEditingAdId(null);
        setName('');
        setContent('');
        setRedirectUrl('');
        setButtonText('');
        setTriggerType('task_completion');
        setTriggerThreshold('1');
        setTimer('0');
        setEndCardTimer('5');
        setAdType('video');
    };

    const handleEdit = (ad: Ad) => {
        setEditingAdId(ad.id);
        setIsCreating(true);
        setName(ad.name);
        setAdType(ad.type);
        setContent(ad.content);
        setRedirectUrl(ad.redirectUrl || '');
        setButtonText(ad.buttonText || '');
        setTriggerType(ad.triggerType);
        setTriggerThreshold(ad.triggerThreshold?.toString() || '1');
        setTimer(ad.timer?.toString() || '0');
        setEndCardTimer(ad.endCardTimer?.toString() || '5');
    };

    const handleSave = () => {
        if (!name || !content) {
            alert("Name and Content are required.");
            return;
        }

        const newAd: Ad = {
            id: editingAdId || Date.now().toString(),
            name,
            type: adType,
            content,
            redirectUrl: adType === 'video' ? redirectUrl : undefined,
            buttonText: adType === 'video' ? buttonText : undefined,
            triggerType,
            triggerThreshold: triggerType === 'task_completion' ? Number(triggerThreshold) : undefined,
            timer: Number(timer),
            endCardTimer: Number(endCardTimer)
        };

        saveAd(newAd);
        alert(editingAdId ? 'Ad Updated!' : 'Ad Created!');
        resetForm();
    };

    const handleFileToUrl = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const url = URL.createObjectURL(e.target.files[0]);
            setContent(url);
        }
    };

    return (
        <div>
            <div className="flex justify-between items-center mb-6">
                <SectionTitle title="Ad Manager" subtitle="Create and manage video/code ads" />
                <Button onClick={() => { resetForm(); setIsCreating(true); }} className="flex items-center gap-2">
                    <Plus size={18} /> Create Ad
                </Button>
            </div>

            {/* CREATE / EDIT FORM */}
            <Modal isOpen={isCreating} onClose={resetForm} title={editingAdId ? "Edit Ad" : "Create New Ad"}>
                <div className="space-y-4 pt-2 max-h-[70vh] overflow-y-auto pr-2">
                    {/* Type Selector */}
                    <div className="flex bg-zinc-950 p-1 rounded-lg border border-zinc-800 mb-4">
                        <button 
                            onClick={() => setAdType('video')}
                            className={`flex-1 py-2 rounded-md text-sm font-bold flex items-center justify-center gap-2 transition-all ${adType === 'video' ? 'bg-emerald-600 text-white' : 'text-zinc-500 hover:text-white'}`}
                        >
                            <Video size={16} /> Video Ad
                        </button>
                        <button 
                            onClick={() => setAdType('code')}
                            className={`flex-1 py-2 rounded-md text-sm font-bold flex items-center justify-center gap-2 transition-all ${adType === 'code' ? 'bg-emerald-600 text-white' : 'text-zinc-500 hover:text-white'}`}
                        >
                            <Code size={16} /> Code Ad
                        </button>
                    </div>

                    <Input label="Ad Name (Internal)" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. App Install Promo" />

                    {/* Conditional Fields */}
                    {adType === 'video' ? (
                        <>
                            <div className="space-y-2">
                                <label className="block text-xs font-medium text-zinc-400 ml-1">Video Source</label>
                                <div className="flex gap-2">
                                    <Input value={content} onChange={e => setContent(e.target.value)} placeholder="Paste Video URL" className="flex-1"/>
                                    <div className="relative">
                                        <input type="file" accept="video/*" onChange={handleFileToUrl} className="absolute inset-0 opacity-0 cursor-pointer w-full" />
                                        <div className="h-full bg-zinc-800 hover:bg-zinc-700 px-3 rounded-xl flex items-center justify-center border border-zinc-700 cursor-pointer">
                                            <span className="text-xs text-white">Upload</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <Input label="Redirect Link" value={redirectUrl} onChange={e => setRedirectUrl(e.target.value)} placeholder="https://..." />
                            <Input label="Button Name" value={buttonText} onChange={e => setButtonText(e.target.value)} placeholder="e.g. Install Now" />
                            
                            <Input 
                                label="Close Button/Auto-Close Delay (Seconds)" 
                                type="number" 
                                value={endCardTimer} 
                                onChange={e => setEndCardTimer(e.target.value)} 
                                placeholder="How long until close button appears on end card?"
                            />
                        </>
                    ) : (
                        <div className="space-y-1">
                            <label className="block text-xs font-medium text-zinc-400 ml-1">HTML / JS Code</label>
                            <textarea 
                                className="w-full bg-zinc-950 border border-zinc-800 text-emerald-400 font-mono text-sm p-4 rounded-xl focus:outline-none focus:border-emerald-500 min-h-[120px]"
                                value={content}
                                onChange={e => setContent(e.target.value)}
                                placeholder="<script>...</script>"
                            />
                            <p className="text-[10px] text-zinc-500">Supports AdSense, Adsterra, Montag, etc.</p>
                        </div>
                    )}

                    {/* Trigger Configuration */}
                    <div className="bg-zinc-950 p-4 rounded-xl border border-zinc-800 space-y-4">
                        <p className="text-xs font-bold text-zinc-500 uppercase flex items-center gap-2">
                            <Monitor size={14}/> Placement & Logic
                        </p>
                        
                        <div className="space-y-1">
                             <label className="block text-xs font-medium text-zinc-400 ml-1">Where to show?</label>
                             <select 
                                value={triggerType} 
                                onChange={e => setTriggerType(e.target.value as any)}
                                className="w-full bg-zinc-900 border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500"
                            >
                                <option value="task_completion">After Task Completion (Interstitial)</option>
                                <option value="banner_top">Banner Top (Code Only)</option>
                                <option value="banner_bottom">Banner Bottom (Code Only)</option>
                            </select>
                        </div>

                        {triggerType === 'task_completion' && (
                            <div className="grid grid-cols-2 gap-4">
                                <Input 
                                    label="Show Every X Tasks" 
                                    type="number" 
                                    value={triggerThreshold} 
                                    onChange={e => setTriggerThreshold(e.target.value)} 
                                    placeholder="e.g. 1 (Every task)"
                                />
                                <Input 
                                    label={adType === 'video' ? "Force Watch (sec)" : "Auto Close (sec)"}
                                    type="number" 
                                    value={timer} 
                                    onChange={e => setTimer(e.target.value)} 
                                    placeholder="0 = User closes manually"
                                />
                            </div>
                        )}
                    </div>

                    <Button onClick={handleSave} className="w-full h-12 text-lg font-bold">
                        {editingAdId ? 'Update Ad' : 'Create Ad'}
                    </Button>
                </div>
            </Modal>

            {/* AD LIST */}
            <div className="grid gap-4">
                {ads.length === 0 && <p className="text-zinc-500 text-center py-8">No ads created.</p>}
                {ads.map(ad => (
                    <Card key={ad.id} className="p-4 bg-zinc-900 border-zinc-800 flex flex-col md:flex-row gap-4 items-start md:items-center justify-between">
                        <div className="flex items-start gap-4">
                            <div className={`p-3 rounded-xl ${ad.type === 'video' ? 'bg-red-500/10 text-red-500' : 'bg-blue-500/10 text-blue-500'}`}>
                                {ad.type === 'video' ? <Play size={24} /> : <Code size={24} />}
                            </div>
                            <div>
                                <h3 className="font-bold text-lg text-white">{ad.name}</h3>
                                <div className="flex items-center gap-3 text-sm text-zinc-400 mt-1">
                                    <span className="bg-zinc-800 px-2 py-0.5 rounded text-xs uppercase">{ad.type}</span>
                                    <span>
                                        {ad.triggerType === 'task_completion' 
                                            ? `Runs every ${ad.triggerThreshold} tasks` 
                                            : `Fixed: ${ad.triggerType.replace('_', ' ')}`
                                        }
                                    </span>
                                </div>
                                {ad.type === 'video' && ad.redirectUrl && (
                                    <div className="flex items-center gap-1 text-xs text-emerald-500 mt-1">
                                        <LinkIcon size={12}/> {ad.redirectUrl}
                                    </div>
                                )}
                                {ad.type === 'video' && (
                                     <div className="text-xs text-zinc-500 mt-1">End Card Duration: {ad.endCardTimer || 5}s</div>
                                )}
                            </div>
                        </div>

                        <div className="flex gap-2 w-full md:w-auto">
                            <Button onClick={() => handleEdit(ad)} variant="secondary" className="flex-1 md:flex-none">
                                <Edit2 size={16} />
                            </Button>
                            <Button onClick={() => deleteAd(ad.id)} variant="danger" className="flex-1 md:flex-none">
                                <Trash2 size={16} />
                            </Button>
                        </div>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export const AdminCMS: React.FC<{ type: 'privacy' | 'terms' }> = ({ type }) => {
    const { settings, updateSettings } = useApp();
    const [content, setContent] = useState(type === 'privacy' ? settings.privacyPolicyContent : settings.termsConditionsContent);

    const handleSave = () => {
        const newSettings = { ...settings };
        if (type === 'privacy') newSettings.privacyPolicyContent = content;
        else newSettings.termsConditionsContent = content;
        
        updateSettings(newSettings);
        alert('Content Updated Successfully!');
    };

    return (
        <div>
            <SectionTitle 
                title={type === 'privacy' ? 'Edit Privacy Policy' : 'Edit Terms & Conditions'} 
                subtitle="Update the content displayed to users in the app." 
            />
            
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-4">
                <textarea 
                    className="w-full h-[60vh] bg-zinc-950 border border-zinc-800 rounded-lg p-4 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 resize-none"
                    value={content}
                    onChange={e => setContent(e.target.value)}
                />
            </div>

            <div className="mt-4 flex justify-end">
                <Button onClick={handleSave} className="flex items-center gap-2 px-6 py-3">
                    <Save size={18}/> Save Changes
                </Button>
            </div>
        </div>
    );
};

export const AdminSettings: React.FC = () => {
    const { settings, updateSettings, isMasterUnlocked, unlockMaster, changeMasterPass } = useApp();
    const [formData, setFormData] = useState(settings);
    
    // Auth States
    const [unlockPass, setUnlockPass] = useState('');
    const [unlockError, setUnlockError] = useState('');
    
    // Change Password States
    const [showChangePass, setShowChangePass] = useState(false);
    const [oldPass, setOldPass] = useState('');
    const [newPass, setNewPass] = useState('');
    const [confirmNewPass, setConfirmNewPass] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.type === 'checkbox' ? e.target.checked : e.target.value;
        setFormData({ ...formData, [e.target.name]: val });
    };

    const handleUnlock = () => {
        if (unlockMaster(unlockPass)) {
            setUnlockError('');
            setUnlockPass('');
        } else {
            setUnlockError('Invalid Master Password');
        }
    };

    const handleSaveSettings = () => {
        // Since we are unlocked, we can just save
        updateSettings(formData);
        alert('Settings Saved Successfully!');
    };

    const handleChangePassword = () => {
        if (newPass !== confirmNewPass) {
            alert("New passwords do not match");
            return;
        }
        const res = changeMasterPass(oldPass, newPass);
        if (res.success) {
            alert(res.msg);
            setShowChangePass(false);
            setOldPass('');
            setNewPass('');
            setConfirmNewPass('');
        } else {
            alert(res.msg);
        }
    };

    // --- LOCKED STATE ---
    if (!isMasterUnlocked) {
        return (
            <div className="flex items-center justify-center h-[50vh]">
                <Card className="p-8 max-w-sm w-full bg-zinc-900 border-zinc-800 text-center">
                    <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-6 text-zinc-400">
                        <Lock size={32} />
                    </div>
                    <h2 className="text-xl font-bold text-white mb-2">Settings Locked</h2>
                    <p className="text-zinc-500 text-sm mb-6">Enter Master Password to edit settings.</p>
                    
                    {unlockError && <p className="text-red-500 text-sm mb-2">{unlockError}</p>}
                    
                    <Input 
                        type="password" 
                        placeholder="Master Password" 
                        value={unlockPass} 
                        onChange={e => setUnlockPass(e.target.value)} 
                        className="mb-4 text-center"
                    />
                    
                    <Button onClick={handleUnlock} className="w-full">Unlock Settings</Button>
                </Card>
            </div>
        );
    }

    // --- UNLOCKED STATE ---
    return (
        <Card className="p-6 bg-zinc-900 max-w-2xl">
            <div className="flex justify-between items-center mb-6">
                <SectionTitle title="System Settings" subtitle="Configure app parameters" />
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => setShowChangePass(true)} className="text-xs h-8 px-3">
                        <KeyRound size={14} className="mr-1"/> Change Master Pass
                    </Button>
                    <div className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded-lg text-xs font-bold border border-emerald-500/20 flex items-center gap-1">
                        <Unlock size={12}/> UNLOCKED
                    </div>
                </div>
            </div>
            
            <div className="space-y-6">
                {/* General App Config */}
                <div className="space-y-4">
                     <p className="text-emerald-500 font-bold text-sm border-b border-zinc-800 pb-1">General Configuration</p>
                     <Input label="Website Name" name="appName" value={formData.appName} onChange={handleChange} />
                     <div className="grid grid-cols-2 gap-4">
                        <Input label="Coin Rate (Coins = ₹1)" type="number" name="coinRate" value={formData.coinRate} onChange={handleChange} />
                        <Input label="Min Withdrawal (₹)" type="number" name="minWithdrawal" value={formData.minWithdrawal} onChange={handleChange} />
                    </div>
                </div>

                {/* Referral Config */}
                 <div className="space-y-4">
                     <p className="text-emerald-500 font-bold text-sm border-b border-zinc-800 pb-1">Referral System</p>
                     <div className="grid grid-cols-2 gap-4">
                        <Input label="Referral Reward (₹)" type="number" name="referralReward" value={formData.referralReward} onChange={handleChange} />
                        <Input label="Tasks Required to Unlock" type="number" name="referralTaskThreshold" value={formData.referralTaskThreshold} onChange={handleChange} />
                    </div>
                </div>

                {/* Ads Config */}
                <div className="space-y-2">
                     <p className="text-emerald-500 font-bold text-sm border-b border-zinc-800 pb-1 mb-2">Ad Visibility (Master Switches)</p>
                     <div className="flex gap-6">
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input type="checkbox" name="showVideoAds" checked={formData.showVideoAds as boolean} onChange={handleChange} className="w-4 h-4 accent-emerald-500"/> 
                            <span className="text-sm">Enable Video Ads</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer select-none">
                            <input type="checkbox" name="showCodeAds" checked={formData.showCodeAds as boolean} onChange={handleChange} className="w-4 h-4 accent-emerald-500" /> 
                            <span className="text-sm">Enable Code Ads</span>
                        </label>
                    </div>
                </div>

                {/* Credentials */}
                <div className="space-y-4 pt-2">
                    <p className="text-emerald-500 font-bold text-sm border-b border-zinc-800 pb-1">Access Credentials</p>
                    
                    <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                        <p className="text-xs text-zinc-500 uppercase font-bold mb-2">Admin Panel Access</p>
                        <div className="grid grid-cols-2 gap-3">
                            <Input label="Admin Email" name="adminEmail" value={formData.adminEmail} onChange={handleChange} />
                            <Input label="Admin Password" name="adminPass" value={formData.adminPass} onChange={handleChange} />
                        </div>
                    </div>

                    <div className="p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                        <p className="text-xs text-zinc-500 uppercase font-bold mb-2">Task Creator Portal Access (Gatekeeper)</p>
                        <div className="grid grid-cols-2 gap-3">
                            <Input label="Gate Email" name="creatorGateEmail" value={formData.creatorGateEmail} onChange={handleChange} />
                            <Input label="Gate Password" name="creatorGatePass" value={formData.creatorGatePass} onChange={handleChange} />
                        </div>
                    </div>
                </div>

                <div className="pt-4 mt-4 border-t border-zinc-800">
                     <Button onClick={handleSaveSettings} className="w-full">
                        Save All Changes
                    </Button>
                </div>
            </div>

            {/* Change Master Password Modal */}
            <Modal isOpen={showChangePass} onClose={() => setShowChangePass(false)} title="Change Master Password">
                <div className="space-y-4 pt-4">
                    <Input label="Old Password" type="password" value={oldPass} onChange={e => setOldPass(e.target.value)} />
                    <Input label="New Password" type="password" value={newPass} onChange={e => setNewPass(e.target.value)} />
                    <Input label="Confirm New Password" type="password" value={confirmNewPass} onChange={e => setConfirmNewPass(e.target.value)} />
                    <Button onClick={handleChangePassword} className="w-full mt-2">Update Password</Button>
                </div>
            </Modal>
        </Card>
    );
};