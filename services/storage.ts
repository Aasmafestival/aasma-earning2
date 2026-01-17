import { User, Task, Transaction, AppSettings, UserStatus, TaskType, Ad, Creator, CreatorRequest } from '../types';

const KEYS = {
  USERS: 'tm_users',
  TASKS: 'tm_tasks',
  TRANSACTIONS: 'tm_transactions',
  SETTINGS: 'tm_settings',
  ADS: 'tm_ads',
  CURRENT_USER: 'tm_current_user_id',
  CREATORS: 'tm_creators',
  CREATOR_REQUESTS: 'tm_creator_requests',
  ADMIN_UNLOCKED: 'tm_admin_unlocked'
};

// Initial Seed Data
const INITIAL_SETTINGS: AppSettings = {
  appName: 'TaskMaster Pro',
  coinRate: 100, // 100 coins = 1 Rupee
  referralReward: 10,
  referralTaskThreshold: 10,
  minWithdrawal: 50, // Default minimum withdrawal
  adminEmail: 'amit128kumarku@gmail.com',
  adminPass: 'amitji',
  creatorGateEmail: 'amit128ku@gmail.com',
  creatorGatePass: 'amit',
  masterPass: 'amit2026', // Default Master Password
  showVideoAds: true,
  showCodeAds: true,
  privacyPolicyContent: `1. Introduction
Welcome to our platform. We value your trust and are committed to protecting your personal information.

2. Information We Collect
- Personal Info: Name, Email, Mobile.
- Usage Data: Task history, transactions.

3. How We Use Your Data
- To verify tasks and credit coins.
- To process withdrawals.

4. Contact Us
Email: support@taskmasterpro.com`,
  termsConditionsContent: `1. Acceptance of Terms
By accessing this app, you agree to these terms.

2. Eligibility
Users must be at least 18 years old. Only one account per person is allowed.

3. Earning & Withdrawals
Coins are credited after verification. Withdrawals take 24-48 hours.

4. Anti-Fraud
Zero tolerance for VPNs, bots, or fake proofs. Accounts will be blocked.`
};

const INITIAL_TASKS: Task[] = [
  { id: '1', type: TaskType.NEWS, title: 'Crypto Market Updates', reward: 50, timer: 10, terms: 'Read for 10s', image: 'https://picsum.photos/400/200', createdBy: 'admin' },
  { id: '2', type: TaskType.APP, title: 'Dream11', reward: 500, link: '#', terms: 'Install and Register', image: 'https://picsum.photos/100/100', createdBy: 'admin' },
  { id: '3', type: TaskType.WATCH, title: 'Funny Cats Compilation', reward: 100, timer: 30, link: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ', terms: 'Watch 30s', image: 'https://picsum.photos/400/225', createdBy: 'admin' }
];

// Helper to simulate DB
export const storage = {
  getSettings: (): AppSettings => {
    const s = localStorage.getItem(KEYS.SETTINGS);
    if (s) {
        const parsed = JSON.parse(s);
        // Ensure new fields exist if loading from old local storage
        if (!parsed.masterPass) parsed.masterPass = INITIAL_SETTINGS.masterPass;
        if (!parsed.privacyPolicyContent) parsed.privacyPolicyContent = INITIAL_SETTINGS.privacyPolicyContent;
        if (!parsed.termsConditionsContent) parsed.termsConditionsContent = INITIAL_SETTINGS.termsConditionsContent;
        return parsed;
    }
    return INITIAL_SETTINGS;
  },
  saveSettings: (s: AppSettings) => localStorage.setItem(KEYS.SETTINGS, JSON.stringify(s)),

  getUsers: (): User[] => {
    const u = localStorage.getItem(KEYS.USERS);
    return u ? JSON.parse(u) : [];
  },
  saveUsers: (u: User[]) => localStorage.setItem(KEYS.USERS, JSON.stringify(u)),

  getTasks: (): Task[] => {
    const t = localStorage.getItem(KEYS.TASKS);
    return t ? JSON.parse(t) : INITIAL_TASKS;
  },
  saveTasks: (t: Task[]) => localStorage.setItem(KEYS.TASKS, JSON.stringify(t)),

  getTransactions: (): Transaction[] => {
    const t = localStorage.getItem(KEYS.TRANSACTIONS);
    return t ? JSON.parse(t) : [];
  },
  saveTransactions: (t: Transaction[]) => localStorage.setItem(KEYS.TRANSACTIONS, JSON.stringify(t)),

  getAds: (): Ad[] => {
    const a = localStorage.getItem(KEYS.ADS);
    return a ? JSON.parse(a) : [];
  },
  saveAds: (a: Ad[]) => localStorage.setItem(KEYS.ADS, JSON.stringify(a)),

  // Creator Methods
  getCreators: (): Creator[] => {
    const c = localStorage.getItem(KEYS.CREATORS);
    return c ? JSON.parse(c) : [];
  },
  saveCreators: (c: Creator[]) => localStorage.setItem(KEYS.CREATORS, JSON.stringify(c)),

  getCreatorRequests: (): CreatorRequest[] => {
    const cr = localStorage.getItem(KEYS.CREATOR_REQUESTS);
    return cr ? JSON.parse(cr) : [];
  },
  saveCreatorRequests: (cr: CreatorRequest[]) => localStorage.setItem(KEYS.CREATOR_REQUESTS, JSON.stringify(cr)),

  getCurrentUserId: () => localStorage.getItem(KEYS.CURRENT_USER),
  setCurrentUserId: (id: string | null) => {
    if (id) localStorage.setItem(KEYS.CURRENT_USER, id);
    else localStorage.removeItem(KEYS.CURRENT_USER);
  },

  // Master Lock Persistence
  getAdminUnlocked: (): boolean => {
      return localStorage.getItem(KEYS.ADMIN_UNLOCKED) === 'true';
  },
  setAdminUnlocked: (unlocked: boolean) => {
      localStorage.setItem(KEYS.ADMIN_UNLOCKED, String(unlocked));
  }
};