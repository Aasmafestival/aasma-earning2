import React, { useState } from 'react';
import { useApp } from '../../contexts/AppContext';
import { Card, Button, Input, Modal, SectionTitle } from '../../components/ui/Shared';
import { Wallet as WalletIcon, ArrowUpRight, ArrowDownLeft, History, PlusCircle, CreditCard, Edit2, AlertCircle, CheckCircle } from 'lucide-react';

export const WalletPage: React.FC<{ onNavigate: (page: string) => void }> = ({ onNavigate }) => {
  const { currentUser, settings, transactions, requestWithdrawal } = useApp();
  const [amount, setAmount] = useState('');
  const [showConfirm, setShowConfirm] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  if (!currentUser) return null;

  const userTxs = transactions.filter(t => t.userId === currentUser.id);
  const walletBalanceRupees = (currentUser.balance / settings.coinRate).toFixed(2);
  const hasPaymentMethod = !!currentUser.paymentDetails;

  const handleWithdrawClick = () => {
      if (!amount) return alert("Please enter amount");
      if (Number(amount) < settings.minWithdrawal) return alert(`Minimum withdrawal is ₹${settings.minWithdrawal}`);
      if (!hasPaymentMethod) {
          alert("Please add a payment method first.");
          onNavigate('payment-method');
          return;
      }
      setShowConfirm(true);
  };

  const confirmWithdrawal = () => {
      const res = requestWithdrawal(Number(amount));
      if (res.success) {
          setSuccessMsg(res.msg);
          setTimeout(() => {
              setSuccessMsg('');
              setShowConfirm(false);
              setAmount('');
          }, 2000);
      } else {
          alert(res.msg);
          setShowConfirm(false);
      }
  };

  const deduction = Number(amount) * 0.05;
  const payable = Number(amount) - deduction;

  return (
    <div className="pb-24 pt-20 px-4 min-h-screen bg-black text-white">
      {/* Wallet Balance Card */}
      <Card className="bg-zinc-900 border-zinc-800 p-6 mb-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
          
          <div className="text-center">
              <p className="text-zinc-400 text-sm mb-2 uppercase tracking-widest font-bold">Total Balance</p>
              <h1 className="text-5xl font-black text-white tracking-tighter mb-2">₹{walletBalanceRupees}</h1>
              <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-black/40 rounded-full border border-zinc-800">
                  <div className="w-4 h-4 rounded-full bg-yellow-500 flex items-center justify-center text-[10px] text-black font-bold">C</div>
                  <span className="text-emerald-400 text-xs font-mono">{currentUser.balance} Coins</span>
              </div>
          </div>
      </Card>

      {/* Withdrawal Action Section */}
      <div className="mb-8">
          <SectionTitle title="Withdraw Money" subtitle={`Minimum: ₹${settings.minWithdrawal}`} />
          
          <div className="flex gap-3 mb-4">
              <Input 
                placeholder="Enter Amount" 
                type="number" 
                value={amount} 
                onChange={e => setAmount(e.target.value)} 
                className="bg-zinc-900 h-14 text-lg font-bold" 
              />
          </div>

          <div className="grid grid-cols-1 gap-3">
              {!hasPaymentMethod ? (
                  <Button onClick={() => onNavigate('payment-method')} variant="outline" className="h-12 border-dashed border-emerald-500/50 text-emerald-500 hover:bg-emerald-500/10 flex items-center justify-center gap-2">
                      <PlusCircle size={20} /> Add Payment Method
                  </Button>
              ) : (
                  <Button onClick={() => onNavigate('payment-method')} variant="secondary" className="h-12 flex items-center justify-between px-4 bg-zinc-900 border border-zinc-800">
                      <div className="flex items-center gap-2">
                        <CreditCard size={18} className="text-zinc-400"/>
                        <span className="text-zinc-300 text-sm">{currentUser.paymentDetails?.upiId}</span>
                      </div>
                      <span className="text-emerald-500 text-xs font-bold uppercase">Manage</span>
                  </Button>
              )}

              <Button onClick={handleWithdrawClick} className="h-14 text-lg font-bold shadow-lg shadow-emerald-900/40 mt-2">
                  Withdraw Now
              </Button>
          </div>
      </div>

      <SectionTitle title="Recent Transactions" />
      
      <div className="space-y-3">
          {userTxs.length === 0 && <p className="text-zinc-600 text-center py-4 bg-zinc-900/50 rounded-xl border border-zinc-800/50 border-dashed">No transactions yet.</p>}
          {userTxs.slice().reverse().map(tx => (
              <Card key={tx.id} className="p-4 flex justify-between items-center bg-zinc-900 border-zinc-800">
                  <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-full ${tx.type === 'credit' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                          {tx.type === 'credit' ? <ArrowDownLeft size={20}/> : <ArrowUpRight size={20}/>}
                      </div>
                      <div>
                          <p className="font-bold capitalize text-sm">{tx.category}</p>
                          <p className="text-[10px] text-zinc-500">{new Date(tx.date).toLocaleDateString()} • {new Date(tx.date).toLocaleTimeString()}</p>
                      </div>
                  </div>
                  <div className="text-right">
                      <p className={`font-bold ${tx.type === 'credit' ? 'text-emerald-500' : 'text-white'}`}>
                          {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                      </p>
                      <p className={`text-[10px] uppercase font-bold tracking-wide mt-0.5 ${
                          tx.status === 'success' ? 'text-emerald-500' : 
                          tx.status === 'pending' ? 'text-yellow-500' : 'text-red-500'
                      }`}>{tx.status}</p>
                  </div>
              </Card>
          ))}
      </div>

      {/* WITHDRAWAL CONFIRMATION MODAL */}
      <Modal isOpen={showConfirm} onClose={() => setShowConfirm(false)} title="Confirm Withdrawal">
          {successMsg ? (
              <div className="text-center py-8 animate-in zoom-in duration-300">
                  <div className="w-16 h-16 bg-emerald-500/20 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-4">
                      <CheckCircle size={32} />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Request Submitted!</h3>
                  <p className="text-zinc-400 text-sm">Your money will be transferred shortly.</p>
              </div>
          ) : (
            <div className="space-y-4 pt-2">
                <div className="text-center mb-6">
                    <p className="text-zinc-500 text-xs uppercase font-bold mb-1">Requested Amount</p>
                    <h2 className="text-4xl font-black text-white">₹{amount}</h2>
                </div>

                <div className="bg-black p-4 rounded-xl border border-zinc-800 space-y-3">
                    <div className="flex justify-between items-center text-sm">
                        <span className="text-zinc-400">Platform Fee (5%)</span>
                        <span className="text-red-400 font-mono">-₹{deduction.toFixed(2)}</span>
                    </div>

                    <div className="h-px bg-zinc-800"></div>

                    <div className="flex justify-between items-center text-sm">
                        <span className="text-zinc-400">Sending To</span>
                        <div className="text-right">
                             <div className="flex items-center gap-2 justify-end">
                                <span className="text-white font-medium">{currentUser.paymentDetails?.upiId}</span>
                                <button onClick={() => { setShowConfirm(false); onNavigate('payment-method'); }} className="text-emerald-500 hover:text-emerald-400">
                                    <Edit2 size={14} />
                                </button>
                             </div>
                             <p className="text-[10px] text-zinc-500">{currentUser.paymentDetails?.accountName}</p>
                        </div>
                    </div>

                    <div className="h-px bg-zinc-800"></div>

                    <div className="flex justify-between items-center text-lg font-bold">
                        <span className="text-white">You Receive</span>
                        <span className="text-emerald-500">₹{payable.toFixed(2)}</span>
                    </div>
                </div>

                <Button onClick={confirmWithdrawal} className="w-full h-12 text-lg font-bold mt-4 shadow-lg shadow-emerald-500/20">
                    Confirm & Withdraw
                </Button>
            </div>
          )}
      </Modal>
    </div>
  );
};