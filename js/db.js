/**
 * Firebase Configuration and Initialization
 * Live database configuration for ComplaintHub SaaS
 */

const firebaseConfig = { 
  apiKey: "AIzaSyBaHUYX0VWcUy2eIA0mRSGURPqu9YGv98Q", 
  authDomain: "complainthub-bc64d.firebaseapp.com", 
  projectId: "complainthub-bc64d", 
  storageBucket: "complainthub-bc64d.firebasestorage.app", 
  messagingSenderId: "536554814788", 
  appId: "1:536554814788:web:9b8938243976e3d9d6ab11", 
  measurementId: "G-95RGWQ3F9E" 
}; 

// Initialize Firebase using Compat SDK
firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();

// Check if Firebase is configured (It is now live!)
const isFirebaseConfigured = () => {
    return firebaseConfig.apiKey !== "YOUR_API_KEY";
};

// Abstraction layer for Database operations
const DB = {
    // --- COMPLAINTS ---
    async addComplaint(complaint) {
        if (!isFirebaseConfigured()) {
            const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
            complaints.push(complaint);
            localStorage.setItem('complaints', JSON.stringify(complaints));
            return complaint;
        }
        return await db.collection('complaints').doc(complaint.id).set(complaint);
    },

    async getComplaints(userId = null) {
        if (!isFirebaseConfigured()) {
            let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
            if (userId) complaints = complaints.filter(c => c.userId === userId);
            return complaints;
        }
        let query = db.collection('complaints');
        if (userId) query = query.where('userId', '==', userId);
        const snapshot = await query.get();
        return snapshot.docs.map(doc => doc.data());
    },

    async updateComplaint(id, updates) {
        if (!isFirebaseConfigured()) {
            const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
            const index = complaints.findIndex(c => c.id === id);
            if (index !== -1) {
                complaints[index] = { ...complaints[index], ...updates };
                localStorage.setItem('complaints', JSON.stringify(complaints));
            }
            return;
        }
        return await db.collection('complaints').doc(id).update(updates);
    },

    async deleteComplaint(id) {
        if (!isFirebaseConfigured()) {
            let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
            complaints = complaints.filter(c => c.id !== id);
            localStorage.setItem('complaints', JSON.stringify(complaints));
            return;
        }
        return await db.collection('complaints').doc(id).delete();
    },

    // --- USERS ---
    async signup(user) {
        if (!isFirebaseConfigured()) {
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            users.push(user);
            localStorage.setItem('users', JSON.stringify(users));
            return user;
        }
        // Use Firebase Auth + Firestore
        const authResult = await auth.createUserWithEmailAndPassword(user.email, user.password);
        delete user.password; // Don't store password in Firestore
        user.uid = authResult.user.uid;
        await db.collection('users').doc(user.uid).set(user);
        return user;
    },

    async login(email, password) {
        // Demo Admin Logic
        if (email === 'admin@hub.com' && password === 'admin123') {
            const adminData = { name: 'System Admin', email: email, role: 'admin', uid: 'admin-demo' };
            return adminData;
        }

        if (!isFirebaseConfigured()) {
            const users = JSON.parse(localStorage.getItem('users') || '[]');
            const user = users.find(u => u.email === email && u.password === password);
            if (user) return { ...user, role: 'user' };
            throw new Error('Invalid credentials');
        }
        const authResult = await auth.signInWithEmailAndPassword(email, password);
        const userDoc = await db.collection('users').doc(authResult.user.uid).get();
        return userDoc.data();
    }
};
