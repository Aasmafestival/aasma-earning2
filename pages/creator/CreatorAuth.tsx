import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button, Input, Card, SectionTitle } from '../../components/ui/Shared';
import { Upload, Briefcase, MapPin, CheckCircle, Lock } from 'lucide-react';

export const CreatorAuth: React.FC = () => {
    const { applyForCreator, creatorLogin } = useApp();
    const [mode, setMode] = useState<'login' | 'register'>('login');
    const [submitted, setSubmitted] = useState(false);

    // Login State
    const [userId, setUserId] = useState('');
    const [password, setPassword] = useState('');
    const [loginError, setLoginError] = useState('');

    // Register State
    const [formData, setFormData] = useState({
        fullName: '',
        aadhaarNumber: '',
        panNumber: '',
        dob: '',
        mobile: '',
        email: '',
        password: '', // User's personal record pass
        country: '',
        state: '',
        villageCity: '',
        profession: ''
    });
    const [files, setFiles] = useState<{
        aadhaarFront: string;
        aadhaarBack: string;
        photo: string;
    }>({ aadhaarFront: '', aadhaarBack: '', photo: '' });

    const handleFile = (field: keyof typeof files, e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFiles({ ...files, [field]: URL.createObjectURL(e.target.files[0]) });
        }
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        await applyForCreator({
            ...formData,
            ...files
        });
        setSubmitted(true);
    };

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        const res = await creatorLogin(userId, password);
        if (!res.success) setLoginError(res.msg);
    };

    if (submitted) {
        return (
            <div className="min-h-screen bg-black flex items-center justify-center p-4">
                <Card className="p-8 text-center max-w-md bg-zinc-900 border-emerald-500 border-2">
                    <CheckCircle className="mx-auto text-emerald-500 mb-4" size={64} />
                    <h2 className="text-2xl font-bold text-white mb-2">Application Submitted!</h2>
                    <p className="text-zinc-400">
                        Admin will review your details. If approved, you will receive your <strong>User ID</strong> and <strong>Password</strong> via Email or WhatsApp.
                    </p>
                    <Button onClick={() => { setSubmitted(false); setMode('login'); }} className="mt-6 w-full">Back to Login</Button>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center p-4">
            <h1 className="text-3xl font-black text-emerald-500 mb-8 tracking-tighter">TASK CREATOR PORTAL</h1>

            <Card className="w-full max-w-2xl bg-zinc-900 border-zinc-800 p-6 shadow-2xl">
                <div className="flex border-b border-zinc-800 mb-6">
                    <button 
                        onClick={() => setMode('login')} 
                        className={`flex-1 py-3 font-bold ${mode === 'login' ? 'text-emerald-500 border-b-2 border-emerald-500' : 'text-zinc-500'}`}
                    >
                        Login
                    </button>
                    <button 
                        onClick={() => setMode('register')} 
                        className={`flex-1 py-3 font-bold ${mode === 'register' ? 'text-emerald-500 border-b-2 border-emerald-500' : 'text-zinc-500'}`}
                    >
                        Apply for Creator
                    </button>
                </div>

                {mode === 'login' ? (
                    <form onSubmit={handleLogin} className="space-y-4 max-w-md mx-auto py-8">
                        <SectionTitle title="Creator Login" subtitle="Enter credentials provided by Admin" />
                        {loginError && <p className="text-red-500 text-sm bg-red-950/30 p-2 rounded text-center">{loginError}</p>}
                        <Input label="User ID" value={userId} onChange={e => setUserId(e.target.value)} placeholder="e.g. CR_12345" />
                        <Input label="Password" type="password" value={password} onChange={e => setPassword(e.target.value)} />
                        <Button type="submit" className="w-full h-12 text-lg mt-4">Login Dashboard</Button>
                    </form>
                ) : (
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input label="Full Name" value={formData.fullName} onChange={e => setFormData({...formData, fullName: e.target.value})} required />
                            <Input label="Date of Birth" type="date" value={formData.dob} onChange={e => setFormData({...formData, dob: e.target.value})} required />
                            
                            <Input label="Aadhaar Number" value={formData.aadhaarNumber} onChange={e => setFormData({...formData, aadhaarNumber: e.target.value})} required />
                            <Input label="PAN Number" value={formData.panNumber} onChange={e => setFormData({...formData, panNumber: e.target.value})} required />
                            
                            <div className="md:col-span-2 grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-xs text-zinc-400 mb-1">Aadhaar Front</label>
                                    <input type="file" onChange={e => handleFile('aadhaarFront', e)} className="text-xs text-zinc-500" accept="image/*" required />
                                </div>
                                <div>
                                    <label className="block text-xs text-zinc-400 mb-1">Aadhaar Back</label>
                                    <input type="file" onChange={e => handleFile('aadhaarBack', e)} className="text-xs text-zinc-500" accept="image/*" required />
                                </div>
                            </div>

                            <Input label="Mobile Number" value={formData.mobile} onChange={e => setFormData({...formData, mobile: e.target.value})} required />
                            <Input label="Email ID" type="email" value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} required />
                            
                            <Input label="Set Personal Password" type="password" value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})} required placeholder="For your records" />
                            
                            <div className="md:col-span-2">
                                <label className="block text-xs text-zinc-400 mb-1">Your Photo</label>
                                <input type="file" onChange={e => handleFile('photo', e)} className="text-xs text-zinc-500" accept="image/*" required />
                            </div>

                            <div className="md:col-span-2 border-t border-zinc-800 pt-4 mt-2">
                                <p className="text-emerald-500 font-bold text-sm mb-2 flex items-center gap-2"><MapPin size={16}/> Location Details</p>
                            </div>
                            
                            <Input label="Country" value={formData.country} onChange={e => setFormData({...formData, country: e.target.value})} required />
                            <Input label="State" value={formData.state} onChange={e => setFormData({...formData, state: e.target.value})} required />
                            <Input label="Village / City" value={formData.villageCity} onChange={e => setFormData({...formData, villageCity: e.target.value})} required />
                            <Input label="Profession" value={formData.profession} onChange={e => setFormData({...formData, profession: e.target.value})} required />
                        </div>

                        <Button type="submit" className="w-full mt-6 h-12 text-lg font-bold">Submit Application</Button>
                    </form>
                )}
            </Card>
        </div>
    );
};