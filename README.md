# 🚀 ComplaintHub – Smart Management 

**ComplaintHub** is a high-end, full-stack SaaS application designed to revolutionize how organizations manage and resolve user complaints. Built with a premium "Glassmorphic" UI, AI-powered intelligence, and real-time cloud synchronization, this project is engineered to stand out in professional portfolios and technical interviews.

---

## 📄 Problem Statement
In many organizations, complaint management is often slow, opaque, and manual. Users are left in the dark about their issue status, while administrators struggle with disorganized data, lack of prioritization, and manual categorization. This leads to:
- **High Latency:** Long resolution times due to manual sorting.
- **Low Transparency:** Users lose trust when they can't track progress.
- **Data Silos:** Lack of centralized analytics prevents organizations from identifying recurring patterns.

## ✅ The Solution
ComplaintHub solves these challenges by providing a centralized, AI-enhanced platform:
- **Automated Intelligence:** Real-time NLP simulation categorizes and prioritizes issues instantly.
- **Visual Accountability:** A live status timeline keeps users informed at every step.
- **Data-Driven Insights:** Advanced admin dashboards provide actionable metrics via interactive charts.
- **Cloud Scalability:** Powered by Firebase for real-time synchronization and secure authentication.

---

## 🧩 Key Features

### 🤖 AI-Powered Intelligence (NLP Simulation)
- **Smart Categorization:** Automatically detects issue categories (Technical, Billing, Service) as you type.
- **Urgency Detection:** Scans for critical keywords like "crash", "payment", or "urgent" to auto-set priority.
- **Interactive Suggestions:** Floating AI robot badges provide real-time feedback during submission.

### 📊 Advanced Analytics Dashboard
- **Live Data Visualization:** Interactive charts powered by `Chart.js` (Bar & Doughnut).
- **System Monitoring:** Real-time counters for Total, Pending, In Progress, and Resolved tickets.
- **Trend Analysis:** Visual breakdown of status distribution and category-wide resolution patterns.

### 🔐 Full-Stack Cloud Integration
- **Firebase Firestore:** Persistent cloud database ensuring data is available across all devices.
- **Firebase Auth:** Secure user registration and login system with persistent sessions.
- **Auto-Fallback Logic:** Smart system that automatically switches to `LocalStorage` if the cloud is unavailable.

### 🕒 Transparency & Tracking
- **Visual Status Timeline:** A step-by-step visual history for every complaint.
- **Audit Logs:** Detailed timestamps and status-change descriptions for full accountability.
- **Role-Based Access Control (RBAC):** Distinct dashboards for standard Users and System Administrators.

### 🎨 Premium UI/UX
- **SaaS Design System:** Custom glassmorphism, smooth transitions, and high-end gradients (`#7209b7` to `#4361ee`).
- **Dark/Light Mode:** A persistent theme system that even adapts chart colors dynamically.
- **Fully Responsive:** Optimized for mobile, tablet, and ultra-wide desktop displays.

---

## 🛠️ Tech Stack
- **Frontend:** HTML5, CSS3 (Advanced Custom Styling), Bootstrap 5.
- **Logic:** Vanilla JavaScript (ES6+), Async/Await, Pattern Matching.
- **Database:** Firebase Firestore (NoSQL).
- **Auth:** Firebase Authentication.
- **Visualization:** Chart.js.
- **Icons:** Bootstrap Icons & Google Fonts (Poppins).

---

## 📂 Project Structure
```text
ComplaintHub/
├── index.html        # Landing page with premium SaaS hero
├── submit.html       # Smart submission form with AI badges
├── dashboard.html    # User's personal tracking dashboard
├── admin.html        # Admin Control Panel with Analytics
├── auth.html         # Premium Login & Sign-up portal
├── css/
│   └── style.css     # Global theme, animations, & Dark Mode
└── js/
    ├── db.js         # Firebase Abstraction Layer (The "Brain")
    └── script.js     # UI logic, AI detection, & Event Handling
```

---

## 🚀 How to Run Locally
1. **Clone the Project:**
   ```bash
   git clone https://github.com/your-username/complainthub.git
   ```
2. **Open the Project:**
   Simply open `index.html` in any modern web browser.
3. **Demo Credentials (Admin):**
   - **Email:** `admin@hub.com`
   - **Password:** `admin123`






