import express from "express";
import cors from "cors";
import axios from "axios";
import cron from "node-cron";
import nodemailer from "nodemailer";
import { initializeApp, cert, getApps } from "firebase-admin/app";
import { getFirestore, FieldValue } from "firebase-admin/firestore";

// --- Firebase Admin Setup (Lazy) ---
let adminApp: any = null;
function getAdmin() {
  if (adminApp) return adminApp;

  const existingApps = getApps();
  if (existingApps.length > 0) {
    adminApp = existingApps[0];
    return adminApp;
  }

  const serviceAccountVar = process.env.FIREBASE_SERVICE_ACCOUNT;
  const isJson = serviceAccountVar && serviceAccountVar.trim().startsWith('{');

  if (isJson) {
    try {
      const serviceAccount = JSON.parse(serviceAccountVar!);
      adminApp = initializeApp({
        credential: cert(serviceAccount)
      });
      console.log("Firebase Admin initialized with service account.");
    } catch (e) {
      console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT JSON:", e);
    }
  }

  if (!adminApp) {
    try {
      // Try initializeApp without arguments (uses ADC if available)
      adminApp = initializeApp();
      console.log("Firebase Admin initialized with default credentials.");
    } catch (e) {
      console.warn("Firebase Admin fallback initialization failed or project not configured. Admin features will be mocked.");
      // Mock adminApp for safety
      adminApp = {
        firestore: () => ({
          collection: () => ({
            get: () => Promise.reject(new Error("Firestore Admin not configured")),
            where: () => ({ get: () => Promise.reject(new Error("Firestore Admin not configured")) }),
            doc: () => ({ update: () => Promise.reject(new Error("Firestore Admin not configured")) })
          })
        })
      } as any;
    }
  }
  return adminApp!;
}

const dbAdmin = () => {
  try {
    return getFirestore(getAdmin());
  } catch (e) {
    console.error("Error getting Firestore Admin instance:", e);
    // Return a mock that fails gracefully
    return {
      collection: () => ({
        get: () => Promise.reject(new Error("Firestore Admin instance failure")),
        where: () => ({ get: () => Promise.reject(new Error("Firestore Admin instance failure")) }),
        doc: () => ({ update: () => Promise.reject(new Error("Firestore Admin instance failure")) })
      })
    } as any;
  }
};

// --- Email Service Setup ---
let transporter: any = null;
function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: parseInt(process.env.EMAIL_PORT || "587"),
      secure: process.env.EMAIL_SECURE === "true",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });
  }
  return transporter;
}

async function sendEmail(to: string, subject: string, html: string) {
  try {
    const info = await getTransporter().sendMail({
      from: `"AkósoHub Notifications" <${process.env.EMAIL_USER}>`,
      to,
      subject,
      html,
    });
    console.log("Email sent: %s", info.messageId);
    return info;
  } catch (error) {
    console.error("Error sending email:", error);
    throw error;
  }
}

export function createExpressApp() {
  const app = express();

  app.use(cors());
  app.use(express.json());

  // --- API Routes ---
  
  // Admin: Get all users
  app.get("/api/admin/users", async (req, res) => {
    try {
      const snapshot = await dbAdmin().collection('users').get();
      const users = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      res.json(users);
    } catch (err: any) {
      console.error("Admin fetch error:", err);
      res.json([]);
    }
  });

  // Paystack Payment Initialization
  app.post("/api/payments/initialize", async (req, res) => {
    const { email, plan, tenantId } = req.body;
    const plans: Record<string, number> = {
      basic: 2000,
      pro: 5000,
      enterprise: 15000
    };

    const amount = (plans[plan] || 2000) * 100; // in kobo

    try {
      const response = await axios.post(
        "https://api.paystack.co/transaction/initialize",
        {
          email,
          amount,
          metadata: { plan, tenantId }
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`
          }
        }
      );
      res.json(response.data);
    } catch (err: any) {
      console.error("Paystack error:", err.response?.data || err.message);
      res.status(500).json(err.response?.data || { error: "Payment initialization failed" });
    }
  });

  // Email Notification Endpoint
  app.post("/api/notifications/email", async (req, res) => {
    const { to, subject, body } = req.body;
    
    if (!to || !subject || !body) {
      return res.status(400).json({ error: "Missing required fields: to, subject, body" });
    }

    try {
      const html = `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; rounded: 12px;">
          <h2 style="color: #22c55e;">AkósoHub Notification</h2>
          <p style="color: #475569; line-height: 1.6;">${body}</p>
          <hr style="border: none; border-top: 1px solid #e2e8f0; margin: 20px 0;">
          <p style="font-size: 12px; color: #94a3b8;">This is an automated message from AkósoHub. Please do not reply.</p>
        </div>
      `;

      await sendEmail(to, subject, html);
      res.json({ success: true, message: "Email sent successfully" });
    } catch (error) {
      res.status(500).json({ error: "Failed to send email" });
    }
  });

  // Paystack Webhook
  app.post("/api/webhook/paystack", async (req, res) => {
    const event = req.body;
    if (event.event === "charge.success") {
      const email = event.data.customer.email;
      const plan = event.data.metadata?.plan;
      const tenantId = event.data.metadata?.tenantId;
      console.log("Payment successful for:", email, "Plan:", plan, "Tenant:", tenantId);
    }
    res.sendStatus(200);
  });

  return app;
}

// Separate helper for the scheduler cron
export function startScheduler() {
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date().toISOString();
      const snapshot = await dbAdmin().collection('social_posts')
        .where('status', '==', 'scheduled')
        .get();
      
      if (snapshot.docs.length > 0) {
        console.log(`Checking for scheduled social media posts... Found ${snapshot.docs.length}`);
      }

      for (const doc of snapshot.docs) {
        const post = doc.data();
        if (post.scheduledAt <= now) {
          console.log(`Processing scheduled post: ${doc.id}`);
          await doc.ref.update({ status: 'published', lastProcessedAt: FieldValue.serverTimestamp() });
        }
      }
    } catch (e: any) {
      // Handle the specific "API not used/enabled" error gracefully
      if (e.message && (e.message.includes("PERMISSION_DENIED") || e.message.includes("Firestore Admin not configured"))) {
        // Only log this once in a while or at a lower level if we can
        // For now, let's just log a concise warning
        console.warn("Scheduler: Firestore Admin access is not available (likely API not enabled or credentials missing). Skipping cron turn.");
      } else {
        console.error("Scheduler error:", e);
      }
    }
  });
}
