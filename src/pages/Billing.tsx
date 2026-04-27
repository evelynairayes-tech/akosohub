import { useState, useEffect } from 'react';
import { 
  FileText, 
  Plus, 
  Search, 
  Filter, 
  Download, 
  Send, 
  CheckCircle2, 
  Clock, 
  AlertCircle,
  MoreHorizontal,
  DollarSign,
  CreditCard,
  History
} from 'lucide-react';
import { collection, query, where, onSnapshot, addDoc, updateDoc, doc, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { Invoice, Project, UserProfile } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { DataTable } from '../components/DataTable';
import { logAuditAction } from '../lib/auditLogger';
import { useNotifications } from '../NotificationContext';
import { sendUnifiedNotification } from '../services/unifiedNotificationService';

export default function Billing() {
  const { activeTenant, profile } = useAuth();
  const { showNotification } = useNotifications();
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [clients, setClients] = useState<UserProfile[]>([]);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);

  const [newInvoice, setNewInvoice] = useState({
    clientId: '',
    projectId: '',
    dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    items: [{ description: '', quantity: 1, rate: 0, amount: 0 }],
    notes: ''
  });

  useEffect(() => {
    if (!activeTenant?.id) return;

    const unsubInvoices = onSnapshot(
      query(collection(db, 'invoices'), where('tenantId', '==', activeTenant.id), orderBy('createdAt', 'desc')),
      (snap) => setInvoices(snap.docs.map(d => ({ id: d.id, ...d.data() } as Invoice))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'invoices')
    );

    const unsubProjects = onSnapshot(
      query(collection(db, 'projects'), where('tenantId', '==', activeTenant.id)),
      (snap) => setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() } as Project))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'projects')
    );

    const unsubClients = onSnapshot(
      query(collection(db, 'users'), where('tenantId', '==', activeTenant.id), where('role', '==', 'client')),
      (snap) => setClients(snap.docs.map(d => ({ uid: d.id, ...d.data() } as UserProfile))),
      (err) => handleFirestoreError(err, OperationType.LIST, 'users')
    );

    return () => {
      unsubInvoices();
      unsubProjects();
      unsubClients();
    };
  }, [activeTenant]);

  const handleCreateInvoice = async () => {
    if (!activeTenant || !profile) return;

    try {
      const totalAmount = newInvoice.items.reduce((acc, curr) => acc + curr.amount, 0);
      const invoiceData = {
        ...newInvoice,
        tenantId: activeTenant.id,
        amount: totalAmount,
        status: 'draft',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'invoices'), invoiceData);
      
      // Unified Notification
      await sendUnifiedNotification({
        userId: invoiceData.clientId,
        tenantId: activeTenant.id,
        title: 'New Invoice Created',
        message: `A new invoice for ${totalAmount} has been generated.`,
        type: 'success',
        auditAction: 'invoice_created',
        auditMetadata: { amount: totalAmount }
      });

      setIsCreateModalOpen(false);
      showNotification('Invoice created successfully', 'success');
      setNewInvoice({
        clientId: '',
        projectId: '',
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        items: [{ description: '', quantity: 1, rate: 0, amount: 0 }],
        notes: ''
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, 'invoices');
      showNotification('Failed to create invoice', 'error');
    }
  };

  const handleSendInvoice = async (invoice: Invoice) => {
    if (!activeTenant) return;
    try {
      await updateDoc(doc(db, 'invoices', invoice.id), { 
        status: 'sent',
        updatedAt: new Date().toISOString()
      });
      
      // Unified Notification: Simulate email delivery
      await sendUnifiedNotification({
        userId: invoice.clientId,
        tenantId: activeTenant.id,
        title: 'Invoice Sent',
        message: `Invoice #${invoice.id.slice(0, 8)} has been sent to your email.`,
        type: 'info',
        emailSubject: `Invoice from AkósoHub: #${invoice.id.slice(0, 8)}`,
        emailBody: `Hello, your invoice for ${invoice.amount} is ready.\n\nDue Date: ${invoice.dueDate}`,
        recipientEmail: 'client@example.com', // Fetch real email in production
        auditAction: 'invoice_sent',
        auditMetadata: { invoiceId: invoice.id }
      });

      showNotification(`Invoice #${invoice.id.slice(0, 8)} sent to client via email`, 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `invoices/${invoice.id}`);
      showNotification('Failed to send invoice', 'error');
    }
  };

  const handleMarkAsPaid = async (invoice: Invoice) => {
    if (!activeTenant) return;
    try {
      await updateDoc(doc(db, 'invoices', invoice.id), { 
        status: 'paid',
        updatedAt: new Date().toISOString()
      });
      
      // If linked to a project, we could update project revenue if we had that field
      await logAuditAction('invoice_paid', { invoiceId: invoice.id, amount: invoice.amount }, activeTenant.id);
      showNotification('Invoice marked as paid', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `invoices/${invoice.id}`);
      showNotification('Failed to update invoice', 'error');
    }
  };

  const columns = [
    {
      header: 'Invoice #',
      accessor: (item: Invoice) => (
        <div className="flex items-center gap-3">
          <div className="p-2 bg-blue-50 rounded-lg text-blue-600">
            <FileText size={16} />
          </div>
          <span className="text-sm font-bold text-gray-900 uppercase">{item.id.slice(0, 8)}</span>
        </div>
      )
    },
    {
      header: 'Client',
      accessor: (item: Invoice) => (
        <span className="text-sm font-medium text-gray-700">
          {clients.find(c => c.uid === item.clientId)?.displayName || 'Unknown Client'}
        </span>
      )
    },
    {
      header: 'Amount',
      accessor: (item: Invoice) => (
        <span className="text-sm font-black text-gray-900">₦{item.amount.toLocaleString()}</span>
      )
    },
    {
      header: 'Status',
      accessor: (item: Invoice) => (
        <span className={`text-[10px] font-bold px-2 py-1 rounded-full uppercase ${
          item.status === 'paid' ? 'bg-green-100 text-green-600' :
          item.status === 'sent' ? 'bg-blue-100 text-blue-600' :
          item.status === 'overdue' ? 'bg-red-100 text-red-600' :
          'bg-gray-100 text-gray-600'
        }`}>
          {item.status}
        </span>
      )
    },
    {
      header: 'Due Date',
      accessor: (item: Invoice) => (
        <span className="text-xs text-gray-500 font-medium">{new Date(item.dueDate).toLocaleDateString()}</span>
      )
    },
    {
      header: 'Actions',
      accessor: (item: Invoice) => (
        <div className="flex items-center gap-2">
          {item.status === 'draft' && (
            <button 
              onClick={(e) => { e.stopPropagation(); handleSendInvoice(item); }}
              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
              title="Send Invoice"
            >
              <Send size={14} />
            </button>
          )}
          {item.status === 'sent' && (
            <button 
              onClick={(e) => { e.stopPropagation(); handleMarkAsPaid(item); }}
              className="p-1.5 text-green-600 hover:bg-green-50 rounded-lg transition-all"
              title="Mark as Paid"
            >
              <CheckCircle2 size={14} />
            </button>
          )}
          <button className="p-1.5 text-gray-400 hover:bg-gray-50 rounded-lg transition-all">
            <Download size={14} />
          </button>
        </div>
      )
    }
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">Billing & Invoices</h1>
          <p className="text-gray-500 font-medium">Manage your client billing and track payments</p>
        </div>
        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-[#0f172a] text-white rounded-xl font-bold hover:bg-black transition-all shadow-lg"
        >
          <Plus size={20} />
          New Invoice
        </button>
      </div>

      {/* Billing Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-green-50 rounded-2xl text-green-600">
              <CheckCircle2 size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">Total Paid</p>
              <h3 className="text-xl font-black text-gray-900">₦{invoices.filter(i => i.status === 'paid').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-blue-50 rounded-2xl text-blue-600">
              <Clock size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">Pending</p>
              <h3 className="text-xl font-black text-gray-900">₦{invoices.filter(i => i.status === 'sent').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</h3>
            </div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-3xl border border-gray-100 shadow-sm">
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-red-50 rounded-2xl text-red-600">
              <AlertCircle size={24} />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase">Overdue</p>
              <h3 className="text-xl font-black text-gray-900">₦{invoices.filter(i => i.status === 'overdue').reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</h3>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        <DataTable 
          data={invoices}
          columns={columns}
          onRowClick={(item) => setSelectedInvoice(item)}
          searchPlaceholder="Search invoices..."
        />
      </div>

      {/* Create Invoice Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateModalOpen(false)}
              className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
            />
            <motion.aside 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed top-0 right-0 bottom-0 w-full max-w-md bg-white shadow-2xl z-50 flex flex-col"
            >
              <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-lg font-bold text-gray-900">Create New Invoice</h3>
                <button onClick={() => setIsCreateModalOpen(false)} className="p-2 hover:bg-gray-100 rounded-lg transition-all">
                  <Plus className="rotate-45 text-gray-400" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Client</label>
                  <select 
                    value={newInvoice.clientId}
                    onChange={(e) => setNewInvoice({ ...newInvoice, clientId: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Client</option>
                    {clients.map(c => (
                      <option key={c.uid} value={c.uid}>{c.displayName || c.email}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Project (Optional)</label>
                  <select 
                    value={newInvoice.projectId}
                    onChange={(e) => setNewInvoice({ ...newInvoice, projectId: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Select Project</option>
                    {projects.map(p => (
                      <option key={p.id} value={p.id}>{p.name}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-400 uppercase">Due Date</label>
                  <input 
                    type="date"
                    value={newInvoice.dueDate}
                    onChange={(e) => setNewInvoice({ ...newInvoice, dueDate: e.target.value })}
                    className="w-full p-3 bg-gray-50 border border-gray-100 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-gray-400 uppercase">Items</label>
                    <button 
                      onClick={() => setNewInvoice({ 
                        ...newInvoice, 
                        items: [...newInvoice.items, { description: '', quantity: 1, rate: 0, amount: 0 }] 
                      })}
                      className="text-xs font-bold text-blue-600 hover:underline"
                    >
                      + Add Item
                    </button>
                  </div>
                  {newInvoice.items.map((item, i) => (
                    <div key={i} className="p-4 bg-gray-50 rounded-2xl border border-gray-100 space-y-3">
                      <input 
                        type="text"
                        placeholder="Description"
                        value={item.description}
                        onChange={(e) => {
                          const updated = [...newInvoice.items];
                          updated[i].description = e.target.value;
                          setNewInvoice({ ...newInvoice, items: updated });
                        }}
                        className="w-full p-2 bg-white border border-gray-100 rounded-lg text-sm outline-none"
                      />
                      <div className="grid grid-cols-2 gap-3">
                        <input 
                          type="number"
                          placeholder="Qty"
                          value={item.quantity}
                          onChange={(e) => {
                            const updated = [...newInvoice.items];
                            updated[i].quantity = Number(e.target.value);
                            updated[i].amount = updated[i].quantity * updated[i].rate;
                            setNewInvoice({ ...newInvoice, items: updated });
                          }}
                          className="w-full p-2 bg-white border border-gray-100 rounded-lg text-sm outline-none"
                        />
                        <input 
                          type="number"
                          placeholder="Rate"
                          value={item.rate}
                          onChange={(e) => {
                            const updated = [...newInvoice.items];
                            updated[i].rate = Number(e.target.value);
                            updated[i].amount = updated[i].quantity * updated[i].rate;
                            setNewInvoice({ ...newInvoice, items: updated });
                          }}
                          className="w-full p-2 bg-white border border-gray-100 rounded-lg text-sm outline-none"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-6 border-t border-gray-100 bg-gray-50">
                <div className="flex items-center justify-between mb-4">
                  <span className="text-sm font-bold text-gray-500">Total Amount</span>
                  <span className="text-lg font-black text-gray-900">₦{newInvoice.items.reduce((acc, curr) => acc + curr.amount, 0).toLocaleString()}</span>
                </div>
                <button 
                  onClick={handleCreateInvoice}
                  disabled={!newInvoice.clientId || newInvoice.items[0].amount === 0}
                  className="w-full py-4 bg-[#0f172a] text-white font-bold rounded-xl hover:bg-black transition-all shadow-lg disabled:opacity-50"
                >
                  Create Invoice
                </button>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
