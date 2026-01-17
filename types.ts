export enum UserStatus {
  ACTIVE = 'active',
  BLOCKED = 'blocked',
  SUSPENDED = 'suspended',
  FROZEN = 'frozen'
}

export interface UserPaymentDetails {
  accountName: string;
  upiId: string;
  mobile: string;
}

export interface User {
  id: string;
  fullName: string;
  email: string;
  mobile: string;
  password?: string; // Stored locally for simulation
  profileImage: string;
  balance: number;
  upiId?: string; // Deprecated
  paymentDetails?: UserPaymentDetails; 
  referralCode: string;
  referredBy?: string; 
  tasksCompleted: number;
  completedTaskIds?: string[]; 
  status: UserStatus;
  joinDate: string;
  profession?: string;
  description?: string;
  city?: string;
  state?: string;
  country?: string;
  following?: string[]; 
  followers?: string[]; 
  strikes: number; 
  isFlagged: boolean; 
  flagReason?: string;
  frozenUntil?: string; // ISO Date string for when the freeze expires
}

// --- NEW CREATOR TYPES ---
export interface CreatorRequest {
  id: string; // Unique Request ID
  fullName: string;
  aadhaarNumber: string;
  panNumber: string;
  dob: string;
  aadhaarFront: string; // Image URL
  aadhaarBack: string; // Image URL
  mobile: string;
  email: string;
  password: string; // Password set by user for their record, not login
  photo: string; // Personal Photo
  country: string;
  state: string;
  villageCity: string;
  profession: string;
  status: 'pending' | 'approved' | 'rejected';
  requestDate: string;
}

export interface Creator {
  userId: string; // The special ID created by Admin
  password: string; // The special Password created by Admin
  name: string;
  originalRequestId: string;
}
// -------------------------

export enum TaskType {
  NEWS = 'news',
  APP = 'app',
  WATCH = 'watch'
}

export interface Task {
  id: string;
  type: TaskType;
  title: string;
  description?: string;
  reward: number; // In Coins
  image?: string; // Thumbnail or Logo
  link?: string; // Video link or App install link
  timer?: number; // For news or watch duration (seconds)
  terms?: string;
  createdBy?: string; // 'admin' or Creator ID
}

export interface Transaction {
  id: string;
  userId: string;
  amount: number; // Rupees
  coins: number;
  type: 'credit' | 'debit';
  category: 'task' | 'referral' | 'withdrawal';
  status: 'pending' | 'success' | 'rejected';
  date: string;
  details?: string;
}

export interface AppSettings {
  appName: string;
  coinRate: number; // How many coins = 1 Rupee
  referralReward: number; // Amount in Rupees
  referralTaskThreshold: number; // Tasks needed to unlock referral bonus
  minWithdrawal: number; // Minimum amount required to withdraw
  adminEmail: string;
  adminPass: string; // Stored for simulation edit
  // Gatekeeper Credentials for Creator Portal
  creatorGateEmail: string;
  creatorGatePass: string;
  masterPass: string; // Security Master Password
  showVideoAds: boolean;
  showCodeAds: boolean;
  // CMS Content
  privacyPolicyContent: string;
  termsConditionsContent: string;
}

export interface Ad {
  id: string;
  name: string;
  type: 'video' | 'code';
  content: string; // Video URL or HTML Code
  redirectUrl?: string;
  buttonText?: string;
  // Targeting
  triggerType: 'banner_top' | 'banner_bottom' | 'task_completion';
  triggerThreshold?: number; // For 'task_completion': Run every X tasks
  timer?: number; // Force watch time (video) or display time (code modal)
  endCardTimer?: number; // New: How long the end card shows before auto-close
}