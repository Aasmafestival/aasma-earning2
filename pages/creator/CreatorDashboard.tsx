import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button, Card, Input, SectionTitle } from '../../components/ui/Shared';
import { Task, TaskType } from '../../types';
import { PlayCircle, Download, Newspaper, LogOut, Upload, ExternalLink } from 'lucide-react';

export const CreatorDashboard: React.FC = () => {
  const { currentCreator, logout, saveTask, tasks, settings } = useApp();
  const [activeTab, setActiveTab] = useState<TaskType>(TaskType.APP);

  // Task Form State
  const [title, setTitle] = useState('');
  const [reward, setReward] = useState('');
  const [link, setLink] = useState('');
  const [timer, setTimer] = useState('');
  const [image, setImage] = useState('');
  const [terms, setTerms] = useState('');

  if (!currentCreator) return null;

  const resetForm = () => {
    setTitle('');
    setReward('');
    setLink('');
    setTimer('');
    setImage('');
    setTerms('');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          const url = URL.createObjectURL(file);
          setImage(url);
      }
  };

  const handleSaveTask = () => {
      saveTask({
          id: '',
          type: activeTab,
          title,
          reward: Number(reward),
          link,
          timer: Number(timer),
          image: image || `https://picsum.photos/seed/${Date.now()}/200`,
          terms,
          createdBy: currentCreator.userId
      });
      alert('Task Created Successfully!');
      resetForm();
  };

  const myTasks = tasks.filter(t => t.createdBy === currentCreator.userId && t.type === activeTab);

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
        {/* Header */}
        <div className="bg-zinc-900 border-b border-zinc-800 p-4 flex justify-between items-center sticky top-0 z-20">
            <div>
                <h1 className="text-xl font-black text-emerald-500 tracking-tight">{settings.appName}</h1>
                <a href="/#" target="_blank" className="text-xs text-zinc-400 flex items-center gap-1 hover:text-white">
                    Visit Website <ExternalLink size={10} />
                </a>
            </div>
            <div className="flex items-center gap-4">
                <span className="text-zinc-300 text-sm hidden md:block">Hi, {currentCreator.name}</span>
                <Button variant="danger" onClick={logout} className="flex items-center gap-2 text-sm px-3 py-1">
                    <LogOut size={16}/> Logout
                </Button>
            </div>
        </div>

        {/* Nav Bar */}
        <div className="flex justify-center bg-black border-b border-zinc-800 p-2 gap-2">
            {[
                { id: TaskType.APP, label: 'App Task', icon: Download },
                { id: TaskType.NEWS, label: 'News Task', icon: Newspaper },
                { id: TaskType.WATCH, label: 'Watch Task', icon: PlayCircle },
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => { setActiveTab(tab.id); resetForm(); }}
                    className={`flex items-center gap-2 px-6 py-3 rounded-full transition-all ${activeTab === tab.id ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-900/40' : 'bg-zinc-900 text-zinc-400 hover:bg-zinc-800'}`}
                >
                    <tab.icon size={18} />
                    <span className="font-bold">{tab.label}</span>
                </button>
            ))}
        </div>

        {/* Content */}
        <div className="flex-1 p-4 md:p-8 max-w-4xl mx-auto w-full">
            
            {/* Create Form */}
            <Card className="p-6 bg-zinc-900 mb-8 border-l-4 border-emerald-500 shadow-xl">
                <SectionTitle title={`Create ${activeTab === 'app' ? 'App' : activeTab === 'watch' ? 'Video' : 'News'} Task`} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input label="Task Title" value={title} onChange={e => setTitle(e.target.value)} placeholder={`e.g. ${activeTab === 'app' ? 'Install Dream11' : 'Watch this video'}`} />
                    
                    <div className="md:col-span-1">
                        <label className="block text-xs font-medium text-zinc-400 mb-1 ml-1">Upload Logo / Thumbnail</label>
                        <div className="flex gap-2">
                            <div className="relative flex-1">
                                <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer w-full" />
                                <div className="bg-zinc-950 border border-zinc-800 rounded-xl px-4 py-3 text-zinc-500 text-sm flex items-center justify-between">
                                    <span>{image ? 'Image Selected' : 'Choose File'}</span>
                                    <Upload size={16}/> 
                                </div>
                            </div>
                        </div>
                    </div>

                    <Input label={activeTab === 'watch' ? "Video URL" : activeTab === 'app' ? "App Install Link" : "Article URL"} value={link} onChange={e => setLink(e.target.value)} placeholder="https://..." />
                    
                    <Input label="Reward (Coins)" type="number" value={reward} onChange={e => setReward(e.target.value)} placeholder="e.g. 100" />
                    
                    <Input label="Timer (seconds)" type="number" value={timer} onChange={e => setTimer(e.target.value)} placeholder="e.g. 60" />
                    
                    <div className="md:col-span-2">
                        <label className="block text-xs font-medium text-zinc-400 mb-1 ml-1">Terms & Conditions</label>
                        <textarea 
                            className="w-full bg-zinc-950 border border-zinc-800 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors h-24 resize-none"
                            value={terms}
                            onChange={e => setTerms(e.target.value)}
                            placeholder="Describe steps to complete..."
                        />
                    </div>
                </div>
                <Button onClick={handleSaveTask} className="w-full mt-6 h-12 text-lg font-bold shadow-emerald-500/20">
                    Save Task
                </Button>
            </Card>

            {/* My Created Tasks List */}
            <SectionTitle title="My Tasks" subtitle="Tasks created by you are live on the website" />
            <div className="space-y-3">
                {myTasks.length === 0 && <p className="text-zinc-500 text-center py-8">No tasks created yet.</p>}
                {myTasks.map(t => (
                    <div key={t.id} className="flex items-center gap-4 bg-zinc-900 p-4 rounded-xl border border-zinc-800">
                        <img src={t.image} alt="" className="w-16 h-16 rounded-lg object-cover bg-black" />
                        <div className="flex-1">
                            <h3 className="font-bold text-white">{t.title}</h3>
                            <p className="text-emerald-500 font-bold text-sm">{t.reward} Coins</p>
                            <p className="text-zinc-500 text-xs mt-1">{t.terms}</p>
                        </div>
                        <div className="text-right text-xs text-zinc-600">
                            {t.timer}s timer
                        </div>
                    </div>
                ))}
            </div>

        </div>
    </div>
  );
};