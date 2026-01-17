import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Button, Card, Input, SectionTitle, Modal } from '../../components/ui/Shared';
import { LogOut, Users, UserCheck, UserX, Eye, Save } from 'lucide-react';
import { AdminTransactions, AdminUsers, AdminSettings, AdminAds, AdminCMS } from './AdminManagement';
import { CreatorRequest } from '../../types';

type AdminTab = 'creators' | 'trans' | 'users' | 'ads' | 'settings' | 'privacy' | 'terms';

export const AdminDashboard: React.FC = () => {
  const { logout, creatorRequests, creators, approveCreator, rejectCreator } = useApp();
  const [activeTab, setActiveTab] = useState<AdminTab>('creators');

  // Creator Approval Modal State
  const [viewRequest, setViewRequest] = useState<CreatorRequest | null>(null);
  const [genUserId, setGenUserId] = useState('');
  const [genPass, setGenPass] = useState('');

  const handleApproveClick = () => {
      if(viewRequest && genUserId && genPass) {
          approveCreator(viewRequest.id, genUserId, genPass);
          setViewRequest(null);
          setGenUserId('');
          setGenPass('');
          alert('Creator Approved & ID Created!');
      } else {
          alert('Please enter ID and Password');
      }
  };

  const renderCreatorManagement = () => {
      const pending = creatorRequests.filter(r => r.status === 'pending');
      const rejected = creatorRequests.filter(r => r.status === 'rejected');
      const active = creators;

      return (
          <div className="space-y-6">
              {/* Pending Requests */}
              <Card className="p-4 bg-zinc-900">
                  <SectionTitle title="Pending Applications" subtitle="Review and create credentials" />
                  {pending.length === 0 && <p className="text-zinc-500">No pending requests.</p>}
                  <div className="grid gap-4">
                      {pending.map(req => (
                          <div key={req.id} className="p-4 bg-black border border-zinc-800 rounded-xl flex items-center justify-between">
                              <div className="flex items-center gap-4">
                                  <img src={req.photo} className="w-12 h-12 rounded-full object-cover" alt="" />
                                  <div>
                                      <p className="font-bold text-white">{req.fullName}</p>
                                      <p className="text-xs text-zinc-400">{req.email}</p>
                                      <p className="text-xs text-zinc-500">{new Date(req.requestDate).toLocaleDateString()}</p>
                                  </div>
                              </div>
                              <Button onClick={() => setViewRequest(req)} className="flex items-center gap-2 text-sm">
                                  <Eye size={16}/> Review
                              </Button>
                          </div>
                      ))}
                  </div>
              </Card>

              {/* Active Creators */}
              <Card className="p-4 bg-zinc-900">
                  <SectionTitle title="Active Creators" />
                  {active.length === 0 && <p className="text-zinc-500">No active creators.</p>}
                  <div className="grid gap-4">
                      {active.map(c => (
                          <div key={c.userId} className="p-4 bg-black border-l-4 border-emerald-500 rounded-r-xl">
                              <p className="font-bold text-white">{c.name}</p>
                              <div className="flex gap-4 text-sm text-zinc-400 mt-1">
                                  <span>ID: <span className="text-emerald-500 font-mono">{c.userId}</span></span>
                                  <span>Pass: <span className="text-zinc-500 font-mono">{c.password}</span></span>
                              </div>
                          </div>
                      ))}
                  </div>
              </Card>

               {/* Rejected */}
               {rejected.length > 0 && (
                   <Card className="p-4 bg-zinc-900 opacity-70">
                        <SectionTitle title="Rejected Applications" />
                        <div className="grid gap-4">
                            {rejected.map(r => (
                                <div key={r.id} className="p-3 bg-red-950/20 border border-red-900/50 rounded-xl">
                                    <p className="font-bold text-red-400">{r.fullName}</p>
                                    <p className="text-xs text-zinc-500">{r.email}</p>
                                </div>
                            ))}
                        </div>
                   </Card>
               )}
          </div>
      );
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
        {/* Top Bar */}
        <div className="bg-zinc-900 border-b border-zinc-800 p-4 flex justify-between items-center">
            <h1 className="text-xl font-bold text-emerald-500">Admin Panel</h1>
            <Button variant="danger" onClick={logout} className="flex items-center gap-2"><LogOut size={16}/> Logout</Button>
        </div>

        {/* Secondary Nav */}
        <div className="flex overflow-x-auto bg-black border-b border-zinc-800 p-1">
            {[
                { id: 'creators', label: 'Creator Users' },
                { id: 'trans', label: 'Transactions' },
                { id: 'users', label: 'Users' },
                { id: 'ads', label: 'Ads Manager' },
                { id: 'privacy', label: 'Privacy Change' },
                { id: 'terms', label: 'Terms Change' },
                { id: 'settings', label: 'Settings' }
            ].map(tab => (
                <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id as AdminTab)}
                    className={`px-4 py-3 whitespace-nowrap text-sm font-medium border-b-2 transition-colors ${activeTab === tab.id ? 'border-emerald-500 text-emerald-500' : 'border-transparent text-zinc-400 hover:text-white'}`}
                >
                    {tab.label}
                </button>
            ))}
        </div>

        {/* Content Area */}
        <div className="flex-1 p-6 overflow-y-auto">
            {activeTab === 'creators' && renderCreatorManagement()}
            {activeTab === 'trans' && <AdminTransactions />}
            {activeTab === 'users' && <AdminUsers />}
            {activeTab === 'settings' && <AdminSettings />}
            {activeTab === 'ads' && <AdminAds />}
            {activeTab === 'privacy' && <AdminCMS type="privacy" />}
            {activeTab === 'terms' && <AdminCMS type="terms" />}
        </div>

        {/* Review Modal */}
        <Modal isOpen={!!viewRequest} onClose={() => setViewRequest(null)} title="Review Application">
            {viewRequest && (
                <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm text-zinc-300 bg-black p-4 rounded-xl border border-zinc-800">
                        <p><span className="text-zinc-500 block text-xs">Name</span> {viewRequest.fullName}</p>
                        <p><span className="text-zinc-500 block text-xs">DOB</span> {viewRequest.dob}</p>
                        <p><span className="text-zinc-500 block text-xs">Mobile</span> {viewRequest.mobile}</p>
                        <p><span className="text-zinc-500 block text-xs">Email</span> {viewRequest.email}</p>
                        <p><span className="text-zinc-500 block text-xs">Aadhaar</span> {viewRequest.aadhaarNumber}</p>
                        <p><span className="text-zinc-500 block text-xs">PAN</span> {viewRequest.panNumber}</p>
                        <p><span className="text-zinc-500 block text-xs">Location</span> {viewRequest.villageCity}, {viewRequest.state}</p>
                        <p><span className="text-zinc-500 block text-xs">Profession</span> {viewRequest.profession}</p>
                        <p><span className="text-zinc-500 block text-xs">User Set Pass</span> {viewRequest.password}</p>
                    </div>
                    
                    <div>
                        <p className="text-xs text-zinc-500 mb-2">Documents (Aadhaar Front / Back)</p>
                        <div className="flex gap-2">
                            <img src={viewRequest.aadhaarFront} className="w-1/2 h-24 object-cover rounded border border-zinc-700" alt="Front" />
                            <img src={viewRequest.aadhaarBack} className="w-1/2 h-24 object-cover rounded border border-zinc-700" alt="Back" />
                        </div>
                    </div>

                    <div className="pt-4 border-t border-zinc-800">
                        <p className="font-bold text-white mb-2">Generate Credentials</p>
                        <div className="grid grid-cols-2 gap-2 mb-4">
                            <Input label="Create User ID" value={genUserId} onChange={e => setGenUserId(e.target.value)} placeholder="e.g. USER_01" />
                            <Input label="Create Password" value={genPass} onChange={e => setGenPass(e.target.value)} placeholder="e.g. Pass@123" />
                        </div>
                        <div className="flex gap-3">
                            <Button onClick={handleApproveClick} className="flex-1 flex items-center justify-center gap-2">
                                <Save size={16}/> Approve & Save
                            </Button>
                            <Button variant="danger" onClick={() => { rejectCreator(viewRequest.id); setViewRequest(null); }} className="flex-1">
                                Reject
                            </Button>
                        </div>
                    </div>
                </div>
            )}
        </Modal>
    </div>
  );
};