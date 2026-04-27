import React, { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  onSnapshot, 
  addDoc, 
  orderBy, 
  doc, 
  updateDoc 
} from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';
import { useAuth } from '../AuthContext';
import { 
  Plus, 
  MessageSquare, 
  Search, 
  Filter, 
  Clock, 
  AlertCircle, 
  CheckCircle2, 
  ChevronRight,
  Send,
  User,
  Paperclip
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { SupportTicket, TicketComment } from '../types';
import { useNotifications } from '../NotificationContext';
import { sendUnifiedNotification } from '../services/unifiedNotificationService';

export default function Support() {
  const { activeTenant, profile } = useAuth();
  const { showNotification } = useNotifications();
  const [tickets, setTickets] = useState<SupportTicket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newTicket, setNewTicket] = useState({
    subject: '',
    description: '',
    priority: 'medium' as SupportTicket['priority'],
    category: 'technical' as SupportTicket['category']
  });

  useEffect(() => {
    if (!activeTenant || !profile) return;

    let q;
    if (['super_admin', 'admin', 'employee'].includes(profile.role)) {
      q = query(
        collection(db, 'tickets'),
        where('tenantId', '==', activeTenant.id),
        orderBy('createdAt', 'desc')
      );
    } else {
      q = query(
        collection(db, 'tickets'),
        where('tenantId', '==', activeTenant.id),
        where('userId', '==', profile.uid),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const ticketData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as SupportTicket));
      setTickets(ticketData);
      setLoading(false);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'tickets');
    });

    return () => unsubscribe();
  }, [activeTenant, profile]);

  useEffect(() => {
    if (!selectedTicket) return;

    const q = query(
      collection(db, 'ticket_comments'),
      where('ticketId', '==', selectedTicket.id),
      orderBy('createdAt', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const commentData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as TicketComment));
      setComments(commentData);
    }, (error) => {
      handleFirestoreError(error, OperationType.GET, 'ticket_comments');
    });

    return () => unsubscribe();
  }, [selectedTicket]);

  const handleCreateTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTenant || !profile) return;

    try {
      const ticketData = {
        tenantId: activeTenant.id,
        userId: profile.uid,
        subject: newTicket.subject,
        description: newTicket.description,
        status: 'open',
        priority: newTicket.priority,
        category: newTicket.category,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      const docRef = await addDoc(collection(db, 'tickets'), ticketData);
      
      // Notify Admin
      await sendUnifiedNotification({
        userId: 'admin',
        tenantId: activeTenant.id,
        title: 'New Support Ticket',
        message: `New ticket: ${newTicket.subject} from ${profile.displayName}`,
        type: 'info',
        auditAction: 'ticket_created',
        auditMetadata: { ticketId: docRef.id, subject: newTicket.subject }
      });

      setIsCreateModalOpen(false);
      setNewTicket({ subject: '', description: '', priority: 'medium', category: 'technical' });
      showNotification('Ticket created successfully', 'success');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'tickets');
    }
  };

  const handleAddComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket || !newMessage.trim() || !profile) return;

    try {
      const commentData = {
        ticketId: selectedTicket.id,
        userId: profile.uid,
        message: newMessage,
        createdAt: new Date().toISOString()
      };

      await addDoc(collection(db, 'ticket_comments'), commentData);
      
      // Update ticket updatedAt
      await updateDoc(doc(db, 'tickets', selectedTicket.id), {
        updatedAt: new Date().toISOString()
      });

      // Notify the other party
      const recipientId = profile.uid === selectedTicket.userId ? (selectedTicket.assignedTo || 'admin') : selectedTicket.userId;
      await sendUnifiedNotification({
        userId: recipientId,
        tenantId: activeTenant.id,
        title: 'New Ticket Comment',
        message: `Reply on ticket: ${selectedTicket.subject}`,
        type: 'info',
        auditAction: 'ticket_comment_added',
        auditMetadata: { ticketId: selectedTicket.id }
      });

      setNewMessage('');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'ticket_comments');
    }
  };

  const getStatusColor = (status: SupportTicket['status']) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-600';
      case 'in_progress': return 'bg-yellow-100 text-yellow-600';
      case 'resolved': return 'bg-green-100 text-green-600';
      case 'closed': return 'bg-gray-100 text-gray-600';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getPriorityColor = (priority: SupportTicket['priority']) => {
    switch (priority) {
      case 'urgent': return 'text-red-500';
      case 'high': return 'text-orange-500';
      case 'medium': return 'text-blue-500';
      case 'low': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  return (
    <div className="max-w-7xl mx-auto h-[calc(100vh-8rem)]">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 tracking-tight">Support Tickets</h1>
          <p className="text-gray-500 text-sm mt-1">Manage and resolve customer requests efficiently.</p>
        </div>
        <button 
          onClick={() => setIsCreateModalOpen(true)}
          className="flex items-center gap-2 px-6 py-3 bg-[#0f172a] text-white rounded-2xl font-bold hover:bg-black transition-all shadow-xl shadow-slate-100 active:scale-95"
        >
          <Plus size={20} />
          New Ticket
        </button>
      </div>

      <div className="grid grid-cols-12 gap-8 h-full pb-8">
        {/* Ticket List */}
        <div className="col-span-12 lg:col-span-5 flex flex-col gap-4 overflow-y-auto pr-2 custom-scrollbar">
          {tickets.length === 0 && !loading ? (
            <div className="flex flex-col items-center justify-center p-12 bg-gray-50 rounded-3xl border border-dashed border-gray-200">
              <MessageSquare className="text-gray-300 mb-4" size={48} />
              <p className="text-gray-400 text-sm font-medium">No tickets found.</p>
            </div>
          ) : (
            tickets.map((ticket) => (
              <motion.div
                key={ticket.id}
                layoutId={ticket.id}
                onClick={() => setSelectedTicket(ticket)}
                className={`p-6 rounded-3xl border transition-all cursor-pointer group hover:shadow-lg ${
                  selectedTicket?.id === ticket.id 
                    ? 'border-blue-500 bg-blue-50/30' 
                    : 'border-gray-100 bg-white'
                }`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${getStatusColor(ticket.status)}`}>
                    {ticket.status.replace('_', ' ')}
                  </div>
                  <div className="flex items-center gap-2 text-gray-400 text-xs font-medium">
                    <Clock size={12} />
                    {new Date(ticket.updatedAt).toLocaleDateString()}
                  </div>
                </div>
                <h3 className="text-lg font-bold text-gray-900 mb-2 truncate group-hover:text-blue-600 transition-colors">
                  {ticket.subject}
                </h3>
                <p className="text-sm text-gray-500 line-clamp-2 mb-4 leading-relaxed">
                  {ticket.description}
                </p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-gray-100 flex items-center justify-center text-gray-500">
                      <User size={16} />
                    </div>
                    <span className="text-xs font-bold text-gray-600">ID: {ticket.id.slice(0, 8)}</span>
                  </div>
                  <div className={`flex items-center gap-1.5 text-xs font-bold ${getPriorityColor(ticket.priority)}`}>
                    <AlertCircle size={14} />
                    {ticket.priority.toUpperCase()}
                  </div>
                </div>
              </motion.div>
            ))
          )}
        </div>

        {/* Ticket Detail */}
        <div className="col-span-12 lg:col-span-7 bg-white rounded-[2.5rem] border border-gray-100 shadow-sm overflow-hidden flex flex-col">
          {selectedTicket ? (
            <>
              <div className="p-8 border-b border-gray-50 bg-gray-50/30">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-blue-600 uppercase tracking-widest">{selectedTicket.category}</span>
                  <div className={`px-4 py-1 rounded-full text-xs font-bold ${getStatusColor(selectedTicket.status)}`}>
                    {selectedTicket.status.replace('_', ' ')}
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 leading-tight">{selectedTicket.subject}</h2>
              </div>

              <div className="flex-1 overflow-y-auto p-8 space-y-8 custom-scrollbar">
                {/* Original Description */}
                <div className="flex gap-4">
                  <div className="w-10 h-10 shrink-0 rounded-2xl bg-blue-600 flex items-center justify-center text-white font-bold shadow-lg shadow-blue-100">
                    {profile?.displayName?.[0] || 'U'}
                  </div>
                  <div className="flex-1">
                    <div className="bg-white border border-gray-100 p-6 rounded-3xl rounded-tl-none shadow-sm space-y-4">
                      <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{selectedTicket.description}</p>
                      <div className="pt-4 border-t border-gray-50 flex items-center gap-2 text-gray-400 text-[10px] font-bold uppercase tracking-wider">
                        <User size={12} />
                        Client Post • {new Date(selectedTicket.createdAt).toLocaleString()}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Comments */}
                {comments.map((comment) => (
                  <div key={comment.id} className={`flex gap-4 ${comment.userId === profile?.uid ? 'flex-row-reverse' : ''}`}>
                    <div className={`w-10 h-10 shrink-0 rounded-2xl flex items-center justify-center text-white font-bold shadow-lg ${
                      comment.userId === profile?.uid ? 'bg-slate-800 shadow-slate-100' : 'bg-blue-600 shadow-blue-100'
                    }`}>
                      {comment.userId === profile?.uid ? (profile?.displayName?.[0] || 'M') : 'A'}
                    </div>
                    <div className="flex-1 max-w-[80%]">
                      <div className={`p-6 rounded-3xl shadow-sm space-y-2 ${
                        comment.userId === profile?.uid 
                          ? 'bg-[#0f172a] text-white rounded-tr-none' 
                          : 'bg-white border border-gray-100 rounded-tl-none'
                      }`}>
                        <p className={`text-sm leading-relaxed whitespace-pre-wrap ${
                          comment.userId === profile?.uid ? 'text-gray-100' : 'text-gray-700'
                        }`}>
                          {comment.message}
                        </p>
                        <div className={`text-[10px] font-bold uppercase tracking-widest ${
                          comment.userId === profile?.uid ? 'text-gray-400 text-right' : 'text-gray-400'
                        }`}>
                          {new Date(comment.createdAt).toLocaleString()}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Reply Box */}
              <div className="p-8 border-t border-gray-50 bg-white">
                <form onSubmit={handleAddComment} className="relative">
                  <textarea
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    placeholder="Type your message here..."
                    className="w-full p-6 pr-16 bg-gray-50 border-none rounded-3xl outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-700 min-h-[120px] resize-none leading-relaxed transition-all"
                  />
                  <div className="absolute bottom-4 right-4 flex items-center gap-2">
                    <button type="button" className="p-3 text-gray-400 hover:text-blue-600 transition-colors">
                      <Paperclip size={20} />
                    </button>
                    <button 
                      type="submit"
                      disabled={!newMessage.trim()}
                      className="p-3 bg-blue-600 text-white rounded-2xl hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-blue-100 transition-all active:scale-95"
                    >
                      <Send size={20} />
                    </button>
                  </div>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-gray-400 p-12 bg-gray-50/30">
              <div className="w-24 h-24 rounded-[2rem] bg-white shadow-sm flex items-center justify-center text-gray-300 mb-6">
                <MessageSquare size={40} />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">No Ticket Selected</h3>
              <p className="text-sm max-w-xs text-center leading-relaxed">
                Select a ticket from the list to view the conversation and reply.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Create Ticket Modal */}
      <AnimatePresence>
        {isCreateModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute inset-0 bg-black/40 backdrop-blur-sm" 
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="relative bg-white rounded-[2.5rem] shadow-2xl w-full max-w-2xl overflow-hidden"
            >
              <div className="p-8 border-b border-gray-50">
                <h3 className="text-2xl font-bold text-gray-900">Open New Ticket</h3>
                <p className="text-gray-500 text-sm mt-1">Fill in the details below to reach our support team.</p>
              </div>
              <form onSubmit={handleCreateTicket} className="p-8 space-y-6">
                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Category</label>
                    <select
                      value={newTicket.category}
                      onChange={(e) => setNewTicket({ ...newTicket, category: e.target.value as any })}
                      className="w-full p-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-medium"
                    >
                      <option value="technical">Technical Support</option>
                      <option value="billing">Billing Inquiry</option>
                      <option value="feature_request">Feature Request</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Priority</label>
                    <select
                      value={newTicket.priority}
                      onChange={(e) => setNewTicket({ ...newTicket, priority: e.target.value as any })}
                      className="w-full p-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-medium"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="urgent">Urgent</option>
                    </select>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Subject</label>
                  <input
                    type="text"
                    required
                    value={newTicket.subject}
                    onChange={(e) => setNewTicket({ ...newTicket, subject: e.target.value })}
                    placeholder="Brief summary of the issue"
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-medium"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold text-gray-500 uppercase tracking-widest">Description</label>
                  <textarea
                    required
                    value={newTicket.description}
                    onChange={(e) => setNewTicket({ ...newTicket, description: e.target.value })}
                    placeholder="Please provide as much detail as possible..."
                    className="w-full p-4 bg-gray-50 border-none rounded-2xl outline-none focus:ring-2 focus:ring-blue-500/20 text-gray-700 font-medium min-h-[160px] resize-none leading-relaxed"
                  />
                </div>
                <div className="flex gap-4 pt-4">
                  <button
                    type="button"
                    onClick={() => setIsCreateModalOpen(false)}
                    className="flex-1 px-8 py-4 bg-gray-100 text-gray-600 rounded-2xl font-bold hover:bg-gray-200 transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-8 py-4 bg-blue-600 text-white rounded-2xl font-bold hover:bg-blue-700 shadow-xl shadow-blue-100 transition-all active:scale-95"
                  >
                    Submit Ticket
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #cbd5e1;
        }
      `}</style>
    </div>
  );
}
