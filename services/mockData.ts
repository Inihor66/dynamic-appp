
import { User, AuditApp, SubscriptionType, AppUser, ChatMessage, AppUserRole, ChatGroup, ChatRequest, AuditFormEntry } from '../types';

const STORAGE_KEY_USER = 'audit_pro_user';
const STORAGE_KEY_ALL_USERS = 'audit_pro_global_registry'; 
const STORAGE_KEY_APPS = 'audit_pro_apps';
const STORAGE_KEY_APP_USERS = 'audit_pro_app_users';
const STORAGE_KEY_APP_SESSIONS = 'audit_pro_app_sessions';
const STORAGE_KEY_CHATS = 'audit_pro_chats';
const STORAGE_KEY_VAULT = 'audit_pro_vault';
const STORAGE_KEY_FORM_ENTRIES = 'audit_pro_form_entries';
const STORAGE_KEY_CHAT_GROUPS = 'audit_pro_chat_groups';
const STORAGE_KEY_CHAT_REQUESTS = 'audit_pro_chat_requests';

export const notifyPlanUpdate = () => {
  window.dispatchEvent(new Event('AUDIT_PRO_PLAN_UPDATED'));
};

export interface ManageableIdentity {
  id: string;
  name: string;
  roleLabel: string;
  type: 'PLATFORM' | 'NODE';
  status: 'FREE' | 'PRO' | 'EXPIRED' | 'UNLIMITED';
  expiryDate?: string;
  rawId: string;
  appName?: string;
}

const checkIsExpired = (dateStr?: string) => {
  if (!dateStr) return false;
  return new Date(dateStr) < new Date();
};

export const getAllManageableIdentities = (): ManageableIdentity[] => {
  const identities: ManageableIdentity[] = [];
  
  // 1. Platform Registry
  const outerData = localStorage.getItem(STORAGE_KEY_ALL_USERS);
  const outerUsers: User[] = outerData ? JSON.parse(outerData) : [];
  outerUsers.forEach(u => {
    if (u.uniqueId) {
      const isPro = u.subscription === SubscriptionType.PRO;
      const expired = u.subscriptionExpiry ? checkIsExpired(u.subscriptionExpiry) : false;
      identities.push({
        id: u.uniqueId,
        name: u.name,
        roleLabel: 'Platform Master',
        type: 'PLATFORM',
        status: isPro ? (expired ? 'EXPIRED' : 'PRO') : 'FREE',
        expiryDate: u.subscriptionExpiry,
        rawId: u.id
      });
    }
  });

  // 2. Node Registry (Admin & Firms)
  const innerData = localStorage.getItem(STORAGE_KEY_APP_USERS);
  const appsData = localStorage.getItem(STORAGE_KEY_APPS);
  const innerUsers: AppUser[] = innerData ? JSON.parse(innerData) : [];
  const apps: AuditApp[] = appsData ? JSON.parse(appsData) : [];

  innerUsers.filter(u => u.role !== AppUserRole.STUDENT).forEach(u => {
    const parentApp = apps.find(a => a.id === u.appId);
    const expired = u.nodeExpiry ? checkIsExpired(u.nodeExpiry) : false;
    identities.push({
      id: u.uniqueId,
      name: u.name,
      roleLabel: u.role === AppUserRole.ADMIN ? 'App Admin' : 'Firm Partner',
      type: 'NODE',
      status: u.isUnlocked ? (expired ? 'EXPIRED' : 'UNLIMITED') : 'FREE',
      expiryDate: u.nodeExpiry,
      rawId: u.id,
      appName: parentApp?.name
    });
  });

  return identities;
};

export const deactivateIdentity = (uniqueId: string) => {
  const input = uniqueId.trim().toUpperCase();
  
  // Try Platform
  const outerData = localStorage.getItem(STORAGE_KEY_ALL_USERS);
  if (outerData) {
    let allUsers: User[] = JSON.parse(outerData);
    const idx = allUsers.findIndex(u => (u.uniqueId || '').toUpperCase() === input);
    if (idx > -1) {
      allUsers[idx].subscription = SubscriptionType.FREE;
      allUsers[idx].subscriptionExpiry = undefined;
      localStorage.setItem(STORAGE_KEY_ALL_USERS, JSON.stringify(allUsers));
      const current = getStoredUser();
      if (current && (current.uniqueId || '').toUpperCase() === input) {
        localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(allUsers[idx]));
      }
      notifyPlanUpdate();
      return true;
    }
  }

  // Try Nodes
  const innerData = localStorage.getItem(STORAGE_KEY_APP_USERS);
  if (innerData) {
    let allAppUsers: AppUser[] = JSON.parse(innerData);
    const idx = allAppUsers.findIndex(u => u.uniqueId.toUpperCase() === input);
    if (idx > -1) {
      allAppUsers[idx].isUnlocked = false;
      allAppUsers[idx].nodeExpiry = undefined;
      localStorage.setItem(STORAGE_KEY_APP_USERS, JSON.stringify(allAppUsers));
      
      // Update session if active for any app
      const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY_APP_SESSIONS) || '{}');
      Object.keys(sessions).forEach(appId => {
        if (sessions[appId].uniqueId.toUpperCase() === input) {
          sessions[appId] = allAppUsers[idx];
        }
      });
      localStorage.setItem(STORAGE_KEY_APP_SESSIONS, JSON.stringify(sessions));

      notifyPlanUpdate();
      return true;
    }
  }
  return false;
};

export const updatePlatformFeatures = (systemId: string, months: number) => {
  const data = localStorage.getItem(STORAGE_KEY_ALL_USERS);
  if (!data) return false;
  let allUsers: User[] = JSON.parse(data);
  const input = systemId.trim().toUpperCase();
  const userIndex = allUsers.findIndex(u => (u.uniqueId || '').toUpperCase() === input);

  if (userIndex > -1) {
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + months);
    const updatedUser: User = { 
      ...allUsers[userIndex], 
      subscription: SubscriptionType.PRO,
      subscriptionExpiry: expiry.toISOString()
    };
    allUsers[userIndex] = updatedUser;
    localStorage.setItem(STORAGE_KEY_ALL_USERS, JSON.stringify(allUsers));
    const current = getStoredUser();
    if (current && (current.uniqueId || '').toUpperCase() === input) {
      localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(updatedUser));
    }
    notifyPlanUpdate();
    return true;
  }
  return false;
};

export const updateAppNodeFeatures = (uniqueId: string, months: number) => {
  const usersData = localStorage.getItem(STORAGE_KEY_APP_USERS);
  if (!usersData) return false;
  let allAppUsers: AppUser[] = JSON.parse(usersData);
  const input = uniqueId.trim().toUpperCase();
  const userIndex = allAppUsers.findIndex(u => u.uniqueId.toUpperCase() === input);
  
  if (userIndex > -1) {
    const expiry = new Date();
    expiry.setMonth(expiry.getMonth() + months);
    allAppUsers[userIndex].isUnlocked = true;
    allAppUsers[userIndex].nodeExpiry = expiry.toISOString();
    
    localStorage.setItem(STORAGE_KEY_APP_USERS, JSON.stringify(allAppUsers));

    // Also update active session if it exists
    const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY_APP_SESSIONS) || '{}');
    const appId = allAppUsers[userIndex].appId;
    if (sessions[appId] && sessions[appId].uniqueId.toUpperCase() === input) {
      sessions[appId] = allAppUsers[userIndex];
      localStorage.setItem(STORAGE_KEY_APP_SESSIONS, JSON.stringify(sessions));
    }

    notifyPlanUpdate();
    return { success: true, name: allAppUsers[userIndex].name };
  }
  return false;
};

export const registerGlobalUser = (user: User) => {
  const data = localStorage.getItem(STORAGE_KEY_ALL_USERS);
  const allUsers: User[] = data ? JSON.parse(data) : [];
  const normalizedId = (user.uniqueId || '').trim().toUpperCase();
  const index = allUsers.findIndex(u => (u.uniqueId || '').toUpperCase() === normalizedId);
  if (index > -1) allUsers[index] = { ...allUsers[index], ...user, uniqueId: normalizedId };
  else allUsers.push({ ...user, uniqueId: normalizedId });
  localStorage.setItem(STORAGE_KEY_ALL_USERS, JSON.stringify(allUsers));
};

export const getStoredUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEY_USER);
  return data ? JSON.parse(data) : null;
};

export const saveStoredUser = (user: User) => {
  localStorage.setItem(STORAGE_KEY_USER, JSON.stringify(user));
  registerGlobalUser(user);
  notifyPlanUpdate();
};

export const getStoredApps = (userId: string): AuditApp[] => {
  const data = localStorage.getItem(STORAGE_KEY_APPS);
  const all: AuditApp[] = data ? JSON.parse(data) : [];
  return all.filter(app => app.userId === userId);
};

export const saveNewApp = (app: AuditApp) => {
  const data = localStorage.getItem(STORAGE_KEY_APPS);
  const all: AuditApp[] = data ? JSON.parse(data) : [];
  all.push(app);
  localStorage.setItem(STORAGE_KEY_APPS, JSON.stringify(all));
};

export const getAppById = (appId: string): AuditApp | null => {
  const data = localStorage.getItem(STORAGE_KEY_APPS);
  const allApps: AuditApp[] = data ? JSON.parse(data) : [];
  return allApps.find(app => app.id === appId) || null;
};

export const getAppUsers = (appId: string): AppUser[] => {
  const data = localStorage.getItem(STORAGE_KEY_APP_USERS);
  return data ? JSON.parse(data).filter((u: AppUser) => u.appId === appId) : [];
};

export const registerAppUser = (appId: string, userData: any) => {
  const data = localStorage.getItem(STORAGE_KEY_APP_USERS);
  const all: AppUser[] = data ? JSON.parse(data) : [];
  const newUser: AppUser = { 
    ...userData, 
    id: Math.random().toString(36).substr(2, 9), 
    appId, 
    blockedIds: [],
    uniqueId: userData.uniqueId || `UID-${Math.random().toString(36).substr(2, 5).toUpperCase()}`
  };
  all.push(newUser);
  localStorage.setItem(STORAGE_KEY_APP_USERS, JSON.stringify(all));
  return newUser;
};

export const loginAppUser = (appId: string, email: string, role: AppUserRole): AppUser | null => {
  const users = getAppUsers(appId);
  return users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.role === role) || null;
};

export const setAppSession = (appId: string, user: AppUser | null) => {
  const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY_APP_SESSIONS) || '{}');
  if (user) sessions[appId] = user; else delete sessions[appId];
  localStorage.setItem(STORAGE_KEY_APP_SESSIONS, JSON.stringify(sessions));
};

export const getAppSession = (appId: string): AppUser | null => {
  const sessions = JSON.parse(localStorage.getItem(STORAGE_KEY_APP_SESSIONS) || '{}');
  return sessions[appId] || null;
};

export const getAppFormEntries = (appId: string): AuditFormEntry[] => {
  const data = localStorage.getItem(STORAGE_KEY_FORM_ENTRIES);
  const all: AuditFormEntry[] = data ? JSON.parse(data) : [];
  return all.filter(e => e.appId === appId && e.status !== 'deleted');
};

export const saveFormEntry = (appId: string, entry: Partial<AuditFormEntry>) => {
  const data = localStorage.getItem(STORAGE_KEY_FORM_ENTRIES);
  let all: AuditFormEntry[] = data ? JSON.parse(data) : [];
  if (entry.id) {
    all = all.map(e => e.id === entry.id ? { ...e, ...entry } as AuditFormEntry : e);
  } else {
    const newEntry: AuditFormEntry = { ...entry, id: Math.random().toString(36).substr(2, 9), appId, dynamicFields: entry.dynamicFields || [], status: entry.status || 'pending' } as AuditFormEntry;
    all.push(newEntry);
  }
  localStorage.setItem(STORAGE_KEY_FORM_ENTRIES, JSON.stringify(all));
};

export const updateFormEntryStatus = (entryId: string, status: AuditFormEntry['status']) => {
  const data = localStorage.getItem(STORAGE_KEY_FORM_ENTRIES);
  let all: AuditFormEntry[] = data ? JSON.parse(data) : [];
  all = all.map(e => e.id === entryId ? { ...e, status } : e);
  localStorage.setItem(STORAGE_KEY_FORM_ENTRIES, JSON.stringify(all));
};

export const getAppEntryCount = (appId: string): number => {
  return getAppFormEntries(appId).length;
};

export const authorizeTransaction = (txnId: string) => {
  const vault = JSON.parse(localStorage.getItem(STORAGE_KEY_VAULT) || '[]');
  if (!vault.includes(txnId.toUpperCase())) {
    vault.push(txnId.toUpperCase());
    localStorage.setItem(STORAGE_KEY_VAULT, JSON.stringify(vault));
  }
};

export const getVerifiedVault = (): string[] => JSON.parse(localStorage.getItem(STORAGE_KEY_VAULT) || '[]');
export const removeTransaction = (id: string) => {
  const vault = getVerifiedVault().filter(v => v !== id);
  localStorage.setItem(STORAGE_KEY_VAULT, JSON.stringify(vault));
};

export const apiVerifyPayment = async (txnId: string) => {
  const vault = getVerifiedVault();
  return vault.includes(txnId.toUpperCase()) ? { status: 'CONFIRMED' } : { status: 'PENDING' };
};

export const updateSubscription = (type: SubscriptionType) => {
  const user = getStoredUser();
  if (user) {
    user.subscription = type;
    saveStoredUser(user);
  }
};

export const updateUserProfile = (userData: Partial<User>) => {
  const user = getStoredUser();
  if (user) {
    const updated = { ...user, ...userData };
    saveStoredUser(updated);
  }
};

export const getChatMessages = (appId: string, sessionId: string): ChatMessage[] => {
  const data = localStorage.getItem(STORAGE_KEY_CHATS);
  const all: ChatMessage[] = data ? JSON.parse(data) : [];
  return all.filter(m => m.appId === appId && m.sessionId === sessionId);
};

export const sendChatMessage = (msg: ChatMessage) => {
  const data = localStorage.getItem(STORAGE_KEY_CHATS);
  const all: ChatMessage[] = data ? JSON.parse(data) : [];
  all.push(msg);
  localStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(all));
};

export const markMessagesAsRead = (appId: string, sessionId: string, userId: string) => {
  const data = localStorage.getItem(STORAGE_KEY_CHATS);
  let all: ChatMessage[] = data ? JSON.parse(data) : [];
  all = all.map(m => (m.appId === appId && m.sessionId === sessionId && m.senderId !== userId) ? { ...m, isRead: true } : m);
  localStorage.setItem(STORAGE_KEY_CHATS, JSON.stringify(all));
};

export const updateAppUser = (appId: string, userId: string, updates: Partial<AppUser>) => {
  const data = localStorage.getItem(STORAGE_KEY_APP_USERS);
  let all: AppUser[] = data ? JSON.parse(data) : [];
  all = all.map(u => u.id === userId && u.appId === appId ? { ...u, ...updates } : u);
  localStorage.setItem(STORAGE_KEY_APP_USERS, JSON.stringify(all));
};

export const getSupportSessions = (): { userId: string, userName: string, appId: string, lastMessage: string }[] => {
  const chatData = localStorage.getItem(STORAGE_KEY_CHATS);
  if (!chatData) return [];
  const allMessages: ChatMessage[] = JSON.parse(chatData);
  const supportMsgs = allMessages.filter(m => m.sessionId === 'support-desk');
  const sessions: Record<string, any> = {};
  supportMsgs.forEach(m => {
    const otherId = m.senderId === 'support-desk' ? m.sessionId : m.senderId;
    if (!sessions[otherId]) {
      sessions[otherId] = {
        userId: otherId,
        userName: m.senderId === 'support-desk' ? 'Node' : m.senderName,
        appId: m.appId,
        lastMessage: m.text || 'Transmitting...'
      };
    }
  });
  return Object.values(sessions);
};

export const getPrivateSessionId = (id1: string, id2: string) => {
  return [id1, id2].sort().join('_');
};

/** Fix: Missing Chat related exports */

/** Retrieves groups associated with an app */
export const getAppGroups = (appId: string): ChatGroup[] => {
  const data = localStorage.getItem(STORAGE_KEY_CHAT_GROUPS);
  const all: ChatGroup[] = data ? JSON.parse(data) : [];
  return all.filter(g => g.appId === appId);
};

/** Saves a new group to storage */
export const createChatGroup = (group: ChatGroup) => {
  const data = localStorage.getItem(STORAGE_KEY_CHAT_GROUPS);
  const all: ChatGroup[] = data ? JSON.parse(data) : [];
  all.push(group);
  localStorage.setItem(STORAGE_KEY_CHAT_GROUPS, JSON.stringify(all));
};

/** Retrieves chat requests associated with an app */
export const getAppChatRequests = (appId: string): ChatRequest[] => {
  const data = localStorage.getItem(STORAGE_KEY_CHAT_REQUESTS);
  const all: ChatRequest[] = data ? JSON.parse(data) : [];
  return all.filter(r => r.appId === appId);
};

/** Sends a new chat request */
export const sendPeerChatRequest = (req: ChatRequest) => {
  const data = localStorage.getItem(STORAGE_KEY_CHAT_REQUESTS);
  const all: ChatRequest[] = data ? JSON.parse(data) : [];
  all.push(req);
  localStorage.setItem(STORAGE_KEY_CHAT_REQUESTS, JSON.stringify(all));
};

/** Updates the status of a chat request */
export const updateChatRequestStatus = (requestId: string, status: ChatRequest['status']) => {
  const data = localStorage.getItem(STORAGE_KEY_CHAT_REQUESTS);
  let all: ChatRequest[] = data ? JSON.parse(data) : [];
  all = all.map(r => r.id === requestId ? { ...r, status } : r);
  localStorage.setItem(STORAGE_KEY_CHAT_REQUESTS, JSON.stringify(all));
};

/** Toggles block/unblock status for a user in the app context */
export const toggleBlockUser = (appId: string, userId: string, targetId: string) => {
  const data = localStorage.getItem(STORAGE_KEY_APP_USERS);
  let all: AppUser[] = data ? JSON.parse(data) : [];
  all = all.map(u => {
    if (u.id === userId && u.appId === appId) {
      const blockedIds = u.blockedIds || [];
      const newBlockedIds = blockedIds.includes(targetId)
        ? blockedIds.filter(id => id !== targetId)
        : [...blockedIds, targetId];
      return { ...u, blockedIds: newBlockedIds };
    }
    return u;
  });
  localStorage.setItem(STORAGE_KEY_APP_USERS, JSON.stringify(all));
};
