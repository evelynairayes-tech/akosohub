import { collection, addDoc } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { logAuditAction } from '../lib/auditLogger';

export interface UnifiedNotificationOptions {
  userId: string;
  tenantId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  emailSubject?: string;
  emailBody?: string;
  recipientEmail?: string;
  auditAction?: string;
  auditMetadata?: any;
}

/**
 * Unified service to handle in-app notifications, email queuing, and audit logging in one go.
 */
export async function sendUnifiedNotification(options: UnifiedNotificationOptions) {
  const { 
    userId, 
    tenantId, 
    title, 
    message, 
    type, 
    emailSubject, 
    emailBody, 
    recipientEmail,
    auditAction,
    auditMetadata 
  } = options;

  try {
    // 1. Create In-App Notification
    await addDoc(collection(db, 'notifications'), {
      userId,
      tenantId,
      title,
      message,
      type,
      read: false,
      createdAt: new Date().toISOString()
    });

    // 2. Queue Email if requested
    if (recipientEmail && emailSubject && emailBody) {
      await addDoc(collection(db, 'emails'), {
        tenantId,
        userId,
        to: recipientEmail,
        subject: emailSubject,
        body: emailBody,
        status: 'queued',
        createdAt: new Date().toISOString()
      });
    }

    // 3. Log Audit Action if requested
    if (auditAction) {
      await logAuditAction(auditAction, auditMetadata || {}, tenantId);
    }

  } catch (error) {
    console.error("Unified Notification Error:", error);
    handleFirestoreError(error, OperationType.WRITE, 'unified_notification');
  }
}
