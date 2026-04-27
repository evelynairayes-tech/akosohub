import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth, handleFirestoreError, OperationType } from '../firebase';

export interface AuditLogEntry {
  userId: string;
  userEmail: string;
  action: string;
  metadata: any;
  tenantId: string;
  timestamp: any;
}

/**
 * Logs a user action to the audit_logs collection for security and compliance.
 * @param action - The name of the action being performed (e.g., 'invoice_created', 'user_deleted')
 * @param metadata - Additional context about the action
 * @param tenantId - The ID of the tenant where the action occurred
 */
export async function logAuditAction(action: string, metadata: any = {}, tenantId: string = 'system') {
  const user = auth.currentUser;
  if (!user) return;

  try {
    await addDoc(collection(db, 'audit_logs'), {
      userId: user.uid,
      userEmail: user.email,
      action,
      metadata,
      tenantId,
      timestamp: serverTimestamp()
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'audit_logs');
  }
}
