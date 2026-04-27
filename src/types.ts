export type UserRole = 'super_admin' | 'admin' | 'manager' | 'technician' | 'developer' | 'employee' | 'client' | 'company' | 'agency';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: string;
  roleId?: string;
  tenantId: string;
  tenantIds?: string[];
  activeTenantId?: string;
  photoURL?: string;
  phoneNumber?: string;
  status: 'active' | 'inactive';
  twoFactorEnabled?: boolean;
  createdAt: string;
}

export interface Invoice {
  id: string;
  tenantId: string;
  clientId: string;
  projectId?: string;
  amount: number;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  dueDate: string;
  items: {
    description: string;
    quantity: number;
    rate: number;
    amount: number;
  }[];
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Expense {
  id: string;
  tenantId: string;
  projectId: string;
  amount: number;
  category: string;
  description: string;
  date: string;
  recordedBy: string;
  createdAt: string;
}

export interface ScheduleEvent {
  id: string;
  tenantId: string;
  title: string;
  description: string;
  start: string;
  end: string;
  type: 'task' | 'milestone' | 'meeting' | 'other';
  projectId?: string;
  assignedTo?: string[];
  createdAt: string;
}

export interface Tenant {
  id: string;
  name: string;
  ownerId: string;
  plan: 'basic' | 'pro' | 'enterprise';
  status: 'active' | 'suspended';
  createdAt: string;
  settings: {
    theme: string;
    logo?: string;
    primaryColor: string;
  };
  purchasedThemes?: string[];
}

export interface Project {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  templateId?: string;
  type: 'solar' | 'compliance' | 'web_dev' | 'app_dev' | 'other';
  status: 'pending' | 'ongoing' | 'completed' | 'on_hold';
  clientId: string;
  assignedStaff: string[];
  startDate: string;
  endDate?: string;
  budget: number;
  actualSpend: number;
  createdAt: string;
  updatedAt: string;
}

export interface ComplianceApplication {
  id: string;
  tenantId: string;
  clientId: string;
  type: string; // e.g., 'NAFDAC', 'SON'
  productName: string;
  status: 'pending' | 'reviewing' | 'approved' | 'rejected' | 'additional_info';
  documents: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SocialPost {
  id: string;
  tenantId: string;
  content: string;
  platforms: string[];
  scheduledAt: string;
  status: 'scheduled' | 'published' | 'failed';
  mediaUrls?: string[];
  createdAt: string;
}

export interface Product {
  id: string;
  tenantId: string;
  name: string;
  description: string;
  price: number;
  category: 'solar' | 'compliance' | 'software' | 'website_theme' | 'other';
  stock?: number;
  imageUrl?: string;
  createdAt: string;
}

export interface Order {
  id: string;
  tenantId: string;
  clientId: string;
  items: {
    productId: string;
    quantity: number;
    price: number;
  }[];
  totalAmount: number;
  status: 'pending' | 'paid' | 'shipped' | 'delivered' | 'cancelled';
  paymentReference?: string;
  createdAt: string;
}

export interface Lead {
  id: string;
  tenantId: string;
  name: string;
  email: string;
  phone?: string;
  source: string;
  status: 'new' | 'contacted' | 'qualified' | 'lost' | 'converted';
  notes: string;
  createdAt: string;
}

export interface WebsiteElement {
  id: string;
  type: 'header' | 'text' | 'button' | 'image' | 'section' | 'hero' | 'features' | 'testimonials' | 'navbar' | 'footer' | 'contact_form';
  content: string;
  style?: any;
}

export interface SEOConfig {
  title: string;
  description: string;
  keywords: string;
  ogImage?: string;
}

export interface ThemeConfig {
  primaryColor: string;
  secondaryColor: string;
  fontFamily: string;
  borderRadius: string;
}

export interface WebsiteConfig {
  elements: WebsiteElement[];
  theme: ThemeConfig;
  seo: SEOConfig;
}

export interface Blog {
  id: string;
  tenantId: string;
  title: string;
  content: string;
  authorId: string;
  tags: string[];
  status: 'draft' | 'published';
  publishedAt?: string;
  createdAt: string;
}

export interface Role {
  id: string;
  name: string;
  description: string;
  permissions: string[];
  tenantId: string;
}

export interface ProjectTemplate {
  id: string;
  name: string;
  description: string;
  tasks: {
    title: string;
    description: string;
  }[];
  tenantId: string;
}

export interface Task {
  id: string;
  projectId: string;
  tenantId: string;
  title: string;
  description: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  assignedTo: string;
  dependencies: string[];
  dueDate?: string;
  createdAt: string;
}

export interface TaskHistory {
  id: string;
  taskId: string;
  projectId: string;
  tenantId: string;
  type: 'assignment' | 'status' | 'comment';
  fromValue: string;
  toValue: string;
  changedBy: string;
  createdAt: string;
}

export interface SupportTicket {
  id: string;
  tenantId: string;
  userId: string;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved' | 'closed';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  category: 'technical' | 'billing' | 'feature_request' | 'other';
  assignedTo?: string;
  createdAt: string;
  updatedAt: string;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  userId: string;
  message: string;
  attachments?: string[];
  createdAt: string;
}
