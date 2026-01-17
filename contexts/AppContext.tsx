import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Task, Transaction, AppSettings, Ad, UserStatus, TaskType, Creator, CreatorRequest } from '../types';
import { storage } from '../services/storage';
import { verifyTaskCompliance } from '../services/ai';

interface AppContextType {
  currentUser: User | null;
  currentCreator: Creator | null; // For Creator Portal
  isAdmin: boolean;
  users: User[];
  creators: Creator[];
  creatorRequests: CreatorRequest[];
  tasks: Task[];
  transactions: Transaction[];
  settings: AppSettings;
  ads: Ad[];
  loading: boolean;
  isMasterUnlocked: boolean; // NEW
  
  login: (email: string, pass: string) => Promise<{ success: boolean; msg: string; isAdmin?: boolean; isCreatorGate?: boolean }>;
  creatorLogin: (userId: string, pass: string) => Promise<{ success: boolean; msg: string }>;
  register: (data: Omit<User, 'id' | 'balance' | 'tasksCompleted' | 'status' | 'joinDate' | 'referralCode' | 'strikes' | 'isFlagged' | 'completedTaskIds' | 'following' | 'followers' | 'paymentDetails'>) => Promise<{ success: boolean; msg: string }>;
  applyForCreator: (data: Omit<CreatorRequest, 'id' | 'status' | 'requestDate'>) => Promise<void>;
  approveCreator: (requestId: string, newUserId: string, newPass: string) => void;
  rejectCreator: (requestId: string) => void;
  loginAsGuest: () => Promise<void>;
  logout: () => void;
  updateUser: (user: User) => void;
  refreshData: () => void;
  // Admin Actions
  saveTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  processWithdrawal: (txId: string, action: 'approve' | 'reject' | 'freeze') => void;
  manageUser: (userId: string, action: 'block' | 'suspend' | 'freeze' | 'reject' | 'unblock' | 'reset_flags') => void;
  updateSettings: (s: AppSettings) => void;
  saveAd: (ad: Ad) => void;
  deleteAd: (id: string) => void;
  unlockMaster: (pass: string) => boolean; // NEW
  changeMasterPass: (oldPass: string, newPass: string) => { success: boolean; msg: string }; // NEW
  
  // User Actions
  completeTask: (taskId: string) => void;
  verifyTaskWithAI: (taskId: string, userProof: string) => Promise<{valid: boolean; reason: string}>;
  requestWithdrawal: (amount: number) => { success: boolean; msg: string };
  toggleFollow: (targetUserId: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [currentCreator, setCurrentCreator] = useState<Creator | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [users, setUsers] = useState<User[]>([]);
  const [creators, setCreators] = useState<Creator[]>([]);
  const [creatorRequests, setCreatorRequests] = useState<CreatorRequest[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [settings, setSettings] = useState<AppSettings>(storage.getSettings());
  const [ads, setAds] = useState<Ad[]>(storage.getAds());
  const [loading, setLoading] = useState(true);
  const [isMasterUnlocked, setIsMasterUnlocked] = useState(storage.getAdminUnlocked());

  useEffect(() => {
    refreshData();
  }, []);

  const refreshData = () => {
    setUsers(storage.getUsers());
    setTasks(storage.getTasks());
    setTransactions(storage.getTransactions());
    setSettings(storage.getSettings());
    setAds(storage.getAds());
    setCreators(storage.getCreators());
    setCreatorRequests(storage.getCreatorRequests());
    setIsMasterUnlocked(storage.getAdminUnlocked());
    
    const curId = storage.getCurrentUserId();
    if (curId) {
      if (curId === 'admin') {
        setIsAdmin(true);
      } else if (curId.startsWith('creator_')) {
          // It's a creator session
          const cId = curId.replace('creator_', '');
          
          // Check for Temporary Login ID
          if (cId === '2026') {
             setCurrentCreator({ userId: '2026', password: 'amit', name: 'Demo Creator', originalRequestId: 'temp' });
          } else {
             const c = storage.getCreators().find(cr => cr.userId === cId);
             if (c) setCurrentCreator(c);
          }
      } else {
        const u = storage.getUsers().find(u => u.id === curId);
        if (u) setCurrentUser(u);
      }
    }
    setLoading(false);
  };

  const login = async (email: string, pass: string) => {
    const currentSettings = storage.getSettings();
    
    // 1. Check Admin
    if (email === currentSettings.adminEmail && pass === currentSettings.adminPass) {
      storage.setCurrentUserId('admin');
      setIsAdmin(true);
      return { success: true, msg: 'Admin Login', isAdmin: true };
    }

    // 2. Check Creator Gatekeeper
    if (email === currentSettings.creatorGateEmail && pass === currentSettings.creatorGatePass) {
      // This is not a login persistence, but a permission grant to view the portal auth
      return { success: true, msg: 'Access Granted', isCreatorGate: true };
    }

    // 3. Check Normal User
    const allUsers = storage.getUsers();
    const user = allUsers.find(u => u.email === email && u.password === pass);
    
    if (user) {
      // CHECK BLOCKED STATUS
      if (user.status === UserStatus.BLOCKED) {
          return { success: false, msg: 'Your account is Blocked by Admin.' };
      }

      // CHECK FROZEN STATUS (24 Hours)
      if (user.status === UserStatus.FROZEN && user.frozenUntil) {
          const now = Date.now();
          const unfreezeTime = new Date(user.frozenUntil).getTime();
          
          if (now < unfreezeTime) {
              const timeLeft = Math.ceil((unfreezeTime - now) / (1000 * 60 * 60));
              return { success: false, msg: `Account Frozen. Try again in ${timeLeft} hours.` };
          } else {
              // Time expired, auto-unfreeze
              const unfrozenUser = { ...user, status: UserStatus.ACTIVE, frozenUntil: undefined };
              updateUser(unfrozenUser);
          }
      }

      storage.setCurrentUserId(user.id);
      setCurrentUser(user);
      return { success: true, msg: 'Login Successful' };
    }
    return { success: false, msg: 'Invalid Credentials' };
  };

  const creatorLogin = async (userId: string, pass: string) => {
      // 1. Temporary Hardcoded Login
      if (userId.trim() === '2026' && pass.trim() === 'amit') {
          const tempCreator: Creator = {
             userId: '2026',
             password: 'amit',
             name: 'Demo Creator',
             originalRequestId: 'temp'
          };
          storage.setCurrentUserId(`creator_2026`);
          setCurrentCreator(tempCreator);
          return { success: true, msg: 'Welcome Demo Creator' };
      }

      // 2. Real Database Login
      const allCreators = storage.getCreators(); 
      const creator = allCreators.find(c => c.userId === userId.trim() && c.password === pass.trim());
      
      if (creator) {
          storage.setCurrentUserId(`creator_${creator.userId}`);
          setCurrentCreator(creator);
          return { success: true, msg: 'Welcome Creator' };
      }
      return { success: false, msg: 'Invalid User ID or Password' };
  };

  const register = async (data: Omit<User, 'id' | 'balance' | 'tasksCompleted' | 'status' | 'joinDate' | 'referralCode' | 'strikes' | 'isFlagged' | 'completedTaskIds' | 'following' | 'followers' | 'paymentDetails'>) => {
    const allUsers = storage.getUsers();
    if (allUsers.find(u => u.email === data.email)) return { success: false, msg: 'Email already exists' };

    const refCode = Math.random().toString(36).substring(2, 8).toUpperCase();
    const newUser: User = {
      ...data,
      id: Date.now().toString(),
      balance: 0,
      tasksCompleted: 0,
      completedTaskIds: [],
      status: UserStatus.ACTIVE,
      joinDate: new Date().toISOString(),
      referralCode: refCode,
      strikes: 0,
      isFlagged: false,
      profession: '',
      description: '',
      city: '',
      state: '',
      country: '',
      following: [],
      followers: []
    };

    const updatedUsers = [...allUsers, newUser];
    storage.saveUsers(updatedUsers);
    setUsers(updatedUsers);
    storage.setCurrentUserId(newUser.id);
    setCurrentUser(newUser);

    return { success: true, msg: 'Registration Successful' };
  };

  const applyForCreator = async (data: Omit<CreatorRequest, 'id' | 'status' | 'requestDate'>) => {
      const newReq: CreatorRequest = {
          ...data,
          id: Date.now().toString(),
          status: 'pending',
          requestDate: new Date().toISOString()
      };
      const updatedReqs = [...creatorRequests, newReq];
      storage.saveCreatorRequests(updatedReqs);
      setCreatorRequests(updatedReqs);
  };

  const approveCreator = (requestId: string, newUserId: string, newPass: string) => {
      const req = creatorRequests.find(r => r.id === requestId);
      if (!req) return;

      const updatedReqs = creatorRequests.map(r => r.id === requestId ? { ...r, status: 'approved' as const } : r);
      storage.saveCreatorRequests(updatedReqs);
      setCreatorRequests(updatedReqs);

      const newCreator: Creator = {
          userId: newUserId.trim(),
          password: newPass.trim(),
          name: req.fullName,
          originalRequestId: req.id
      };
      const updatedCreators = [...creators, newCreator];
      storage.saveCreators(updatedCreators);
      setCreators(updatedCreators);
  };

  const rejectCreator = (requestId: string) => {
      const updatedReqs = creatorRequests.map(r => r.id === requestId ? { ...r, status: 'rejected' as const } : r);
      storage.saveCreatorRequests(updatedReqs);
      setCreatorRequests(updatedReqs);
  };

  const loginAsGuest = async () => {
    const guestId = `guest_${Date.now()}`;
    const guestUser: User = {
        id: guestId,
        fullName: 'Guest User',
        email: `${guestId}@temp.com`,
        mobile: '0000000000',
        profileImage: `https://picsum.photos/seed/${guestId}/200`,
        balance: 0,
        tasksCompleted: 0,
        completedTaskIds: [],
        status: UserStatus.ACTIVE,
        joinDate: new Date().toISOString(),
        referralCode: 'GUEST',
        strikes: 0,
        isFlagged: false,
        profession: 'Explorer',
        description: 'Just checking out the app.',
        city: 'Internet',
        state: 'Virtual',
        country: 'Global',
        following: [],
        followers: []
    };
    const updatedUsers = [...users, guestUser];
    storage.saveUsers(updatedUsers);
    setUsers(updatedUsers);
    storage.setCurrentUserId(guestId);
    setCurrentUser(guestUser);
  };

  const logout = () => {
    storage.setCurrentUserId(null);
    setCurrentUser(null);
    setCurrentCreator(null);
    setIsAdmin(false);
  };

  const updateUser = (user: User) => {
      const updatedUsers = users.map(u => u.id === user.id ? user : u);
      storage.saveUsers(updatedUsers);
      setUsers(updatedUsers);
      if (currentUser?.id === user.id) setCurrentUser(user);
  };

  const saveTask = (task: Task) => {
      let newTasks = [...tasks];
      if (task.id) {
          newTasks = newTasks.map(t => t.id === task.id ? task : t);
      } else {
          task.id = Date.now().toString();
          newTasks.push(task);
      }
      storage.saveTasks(newTasks);
      setTasks(newTasks);
  };

  const deleteTask = (id: string) => {
      const newTasks = tasks.filter(t => t.id !== id);
      storage.saveTasks(newTasks);
      setTasks(newTasks);
  };

  const processWithdrawal = (txId: string, action: 'approve' | 'reject' | 'freeze') => {
      const allTransactions = storage.getTransactions();
      const tx = allTransactions.find(t => t.id === txId);
      if (!tx) return;

      const newStatus = action === 'approve' ? 'success' : action === 'reject' ? 'rejected' : 'pending';
      const updatedTx = { ...tx, status: newStatus };
      
      const newTransactions = allTransactions.map(t => t.id === txId ? updatedTx : t) as Transaction[];
      storage.saveTransactions(newTransactions);
      setTransactions(newTransactions);

      if (action === 'reject' && tx.status === 'pending') {
          const user = users.find(u => u.id === tx.userId);
          if (user) {
              const refundedUser = { ...user, balance: user.balance + tx.coins };
              updateUser(refundedUser);
          }
      }
  };

  const manageUser = (userId: string, action: 'block' | 'suspend' | 'freeze' | 'reject' | 'unblock' | 'reset_flags') => {
      let allUsers = storage.getUsers();
      if (action === 'reject') {
          allUsers = allUsers.filter(u => u.id !== userId);
          storage.saveUsers(allUsers);
          setUsers(allUsers);
          return;
      }
      const updatedUsers = allUsers.map(u => {
          if (u.id === userId) {
              if (action === 'reset_flags') return { ...u, isFlagged: false, strikes: 0, flagReason: undefined };
              if (action === 'unblock') return { ...u, status: UserStatus.ACTIVE, frozenUntil: undefined };
              
              if (action === 'freeze') {
                  const oneDayFromNow = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
                  return { ...u, status: UserStatus.FROZEN, frozenUntil: oneDayFromNow };
              }

              const newStatus = action === 'block' ? UserStatus.BLOCKED : UserStatus.SUSPENDED;
              return { ...u, status: newStatus };
          }
          return u;
      });
      storage.saveUsers(updatedUsers);
      setUsers(updatedUsers);
  };

  const updateSettings = (s: AppSettings) => {
      storage.saveSettings(s);
      setSettings(s);
  };

  const saveAd = (ad: Ad) => {
      // FIX: correctly check if ad exists in current state to determine add vs update
      const existingAdIndex = ads.findIndex(a => a.id === ad.id);
      
      let newAds;
      if (existingAdIndex >= 0) {
          // Update
          newAds = ads.map(a => a.id === ad.id ? ad : a);
      } else {
          // Create
          newAds = [...ads, ad];
      }
      
      storage.saveAds(newAds);
      setAds(newAds);
  };

  const deleteAd = (id: string) => {
      const newAds = ads.filter(a => a.id !== id);
      storage.saveAds(newAds);
      setAds(newAds);
  };

  // Master Lock Logic
  const unlockMaster = (pass: string) => {
      if (pass === settings.masterPass) {
          storage.setAdminUnlocked(true);
          setIsMasterUnlocked(true);
          return true;
      }
      return false;
  };

  const changeMasterPass = (oldPass: string, newPass: string) => {
      if (oldPass !== settings.masterPass) return { success: false, msg: 'Incorrect Old Password' };
      const newSettings = { ...settings, masterPass: newPass };
      storage.saveSettings(newSettings);
      setSettings(newSettings);
      return { success: true, msg: 'Master Password Updated' };
  };

  const completeTask = (taskId: string) => {
      if (!currentUser) return;
      const task = tasks.find(t => t.id === taskId);
      if (!task) return;

      if (currentUser.completedTaskIds?.includes(taskId)) return;

      const updatedUser = { 
          ...currentUser,
          balance: currentUser.balance + task.reward,
          tasksCompleted: currentUser.tasksCompleted + 1,
          completedTaskIds: [...(currentUser.completedTaskIds || []), taskId]
      };

      const tx: Transaction = {
          id: Date.now().toString(),
          userId: currentUser.id,
          amount: task.reward / settings.coinRate,
          coins: task.reward,
          type: 'credit',
          category: 'task',
          status: 'success',
          date: new Date().toISOString(),
          details: `Completed: ${task.title}`
      };
      const newTxs = [...transactions, tx];
      setTransactions(newTxs);
      storage.saveTransactions(newTxs);

      if (updatedUser.referredBy && updatedUser.tasksCompleted === settings.referralTaskThreshold) {
          const referrer = users.find(u => u.id === updatedUser.referredBy);
          if (referrer) {
              const rewardCoins = settings.referralReward * settings.coinRate;
              const updatedReferrer = { ...referrer, balance: referrer.balance + rewardCoins };
              const allUsers = storage.getUsers();
              const savedUsers = allUsers.map(u => u.id === referrer.id ? updatedReferrer : u);
              storage.saveUsers(savedUsers);
              setUsers(savedUsers); 

              const refTx: Transaction = {
                   id: `ref_${Date.now()}`,
                   userId: referrer.id,
                   amount: settings.referralReward,
                   coins: rewardCoins,
                   type: 'credit',
                   category: 'referral',
                   status: 'success',
                   date: new Date().toISOString(),
                   details: `Referral Bonus for ${updatedUser.fullName}`
              };
              const newTxsWithRef = [...newTxs, refTx];
              setTransactions(newTxsWithRef);
              storage.saveTransactions(newTxsWithRef);
          }
      }
      updateUser(updatedUser);
  };

  const verifyTaskWithAI = async (taskId: string, userProof: string) => {
      const task = tasks.find(t => t.id === taskId);
      if (!task) return { valid: false, reason: 'Task not found' };
      return verifyTaskCompliance(task.title, task.terms || '', userProof);
  };

  const requestWithdrawal = (amount: number) => {
      if (!currentUser) return { success: false, msg: 'Login required' };
      if (!currentUser.paymentDetails) return { success: false, msg: 'Please add payment method' };

      const coinsNeeded = amount * settings.coinRate;
      
      if (amount < settings.minWithdrawal) return { success: false, msg: `Minimum withdrawal is ₹${settings.minWithdrawal}` };
      if (currentUser.balance < coinsNeeded) return { success: false, msg: 'Insufficient Balance' };

      const updatedUser = { ...currentUser, balance: currentUser.balance - coinsNeeded };
      updateUser(updatedUser);

      const tx: Transaction = {
          id: Date.now().toString(),
          userId: currentUser.id,
          amount: amount,
          coins: coinsNeeded,
          type: 'debit',
          category: 'withdrawal',
          status: 'pending',
          date: new Date().toISOString(),
          details: `To ${currentUser.paymentDetails.upiId} (${currentUser.paymentDetails.accountName})`
      };
      
      const newTxs = [...transactions, tx];
      setTransactions(newTxs);
      storage.saveTransactions(newTxs);
      return { success: true, msg: 'Withdrawal Request Sent' };
  };

  const toggleFollow = (targetUserId: string) => {
      if (!currentUser) return;
      
      const targetUser = users.find(u => u.id === targetUserId);
      if (!targetUser) return;

      let isFollowing = currentUser.following?.includes(targetUserId);
      let newFollowing = [...(currentUser.following || [])];
      let newFollowers = [...(targetUser.followers || [])];

      if (isFollowing) {
          newFollowing = newFollowing.filter(id => id !== targetUserId);
          newFollowers = newFollowers.filter(id => id !== currentUser.id);
      } else {
          newFollowing.push(targetUserId);
          newFollowers.push(currentUser.id);
      }

      const updatedCurrentUser = { ...currentUser, following: newFollowing };
      const updatedTargetUser = { ...targetUser, followers: newFollowers };

      const updatedUsersList = users.map(u => {
          if (u.id === currentUser.id) return updatedCurrentUser;
          if (u.id === targetUserId) return updatedTargetUser;
          return u;
      });

      storage.saveUsers(updatedUsersList);
      setUsers(updatedUsersList);
      setCurrentUser(updatedCurrentUser);
  };

  return (
    <AppContext.Provider value={{
      currentUser, currentCreator, isAdmin, users, creators, creatorRequests, tasks, transactions, settings, ads, loading, isMasterUnlocked,
      login, creatorLogin, register, loginAsGuest, logout, updateUser, refreshData,
      applyForCreator, approveCreator, rejectCreator,
      saveTask, deleteTask, processWithdrawal, manageUser, updateSettings, saveAd, deleteAd,
      unlockMaster, changeMasterPass,
      completeTask, verifyTaskWithAI, requestWithdrawal, toggleFollow
    }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};