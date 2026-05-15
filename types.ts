
export enum SubscriptionType {
  FREE = 'FREE',
  PRO_PENDING = 'PRO_PENDING',
  PRO = 'PRO'
}

export enum AppUserRole {
  ADMIN = 'ADMIN',
  FIRM = 'FIRM',
  STUDENT = 'STUDENT'
}

export interface DynamicField {
  id: string;
  label: string;
  type: 'text' | 'photo';
  value?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  location?: string;
  uniqueId?: string;
  subscription: SubscriptionType;
  subscriptionExpiry?: string;
  appCount: number;
  // Platform Level Flags
  unlimitedApps?: boolean;
  // Add unlimitedEntries to User interface
  unlimitedEntries?: boolean;
}

export interface AppUser {
  id: string;
  appId: string;
  name: string;
  uniqueId: string;
  uniqueCode?: string;
  email: string;
  role: AppUserRole;
  password?: string;
  phoneNo?: string;
  location?: string;
  photoUrl?: string;
  blockedIds: string[]; 
  aadharNo?: string;
  // Node Level Granular Flags
  isUnlocked?: boolean;
  nodeExpiry?: string;
}

export interface ChatGroup {
  id: string;
  appId: string;
  name: string;
  memberIds: string[];
  createdBy: string;
}

export interface ChatRequest {
  id: string;
  appId: string;
  fromId: string;
  toId: string;
  status: 'pending' | 'accepted' | 'rejected';
}

export interface AuditFormEntry {
  id: string;
  appId: string;
  studentId: string;
  studentName?: string;
  studentPhone?: string;
  studentAadhar?: string;
  firmName: string;
  location: string;
  expectedDate: string;
  auditDate?: string;
  description: string;
  status: 'pending' | 'reviewed' | 'submitted' | 'deleted';
  dynamicFields: DynamicField[];
  hiddenFields?: string[];
  feesRange?: string;
  postEditFees?: string;
  paymentTerm?: string;
  reminderDate?: string;
  tc?: string;
  paymentReminder?: boolean;
  isFutureDated?: boolean;
  lastEditedAt?: string;
  adminCodes?: string;
}

export interface ChatMessage {
  id: string;
  appId: string;
  sessionId: string; 
  senderId: string;
  senderName: string;
  senderRole: AppUserRole;
  text?: string;
  isRead: boolean;
  attachmentUrl?: string;
  attachmentType?: 'image' | 'watermark_photo' | 'video' | 'pdf' | 'doc';
  attachmentName?: string;
  timestamp: string;
}

export interface AuditApp {
  id: string;
  userId: string;
  name: string;
  type: string;
  createdAt: string;
  status: 'active' | 'draft' | 'archived';
  // Add unlimitedEntries to AuditApp interface
  unlimitedEntries?: boolean;
}
