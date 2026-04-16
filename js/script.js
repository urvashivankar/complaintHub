/**
 * ComplaintHub - Smart Complaint Management System
 * Core Logic (Vanilla JS)
 */

document.addEventListener('DOMContentLoaded', () => {
    // Initialize Tooltips and Toasts if any
    const toastElList = [].slice.call(document.querySelectorAll('.toast'));
    const toastList = toastElList.map(toastEl => new bootstrap.Toast(toastEl));

    // Dark Mode Toggle Logic
    const darkModeToggle = document.getElementById('darkModeToggle');
    const body = document.body;

    // Check for saved theme preference
    if (localStorage.getItem('theme') === 'dark') {
        body.classList.add('dark-mode');
        updateDarkModeIcon(true);
    }

    if (darkModeToggle) {
        darkModeToggle.addEventListener('click', () => {
            const isDarkMode = body.classList.toggle('dark-mode');
            localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
            updateDarkModeIcon(isDarkMode);
            
            // Re-render charts if on admin page to apply theme colors
            const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
            if (document.getElementById('statusChart')) {
                renderCharts(complaints);
            }
        });
    }

    function updateDarkModeIcon(isDark) {
        const icon = darkModeToggle.querySelector('i');
        if (isDark) {
            icon.classList.replace('bi-moon-fill', 'bi-sun-fill');
        } else {
            icon.classList.replace('bi-sun-fill', 'bi-moon-fill');
        }
    }

    // --- Complaint Submission Logic (submit.html) ---
    const complaintForm = document.getElementById('complaintForm');
    const titleInput = document.getElementById('complaintTitle');
    const descInput = document.getElementById('complaintDescription');

    // AI-lite Auto Detection
    if (titleInput && descInput) {
        [titleInput, descInput].forEach(input => {
            input.addEventListener('input', () => {
                const text = (titleInput.value + ' ' + descInput.value).toLowerCase();
                if (text.trim().length > 5) {
                    detectAIFields(text);
                }
            });
        });
    }

    function showAIHint(message, targetId) {
        // Target specific input container
        const inputField = document.getElementById(targetId);
        if (!inputField) return;

        const parent = inputField.parentElement;
        parent.style.position = 'relative';

        // Remove existing badge for this field
        const existing = parent.querySelector('.ai-badge');
        if (existing) existing.remove();

        const badge = document.createElement('div');
        badge.className = 'ai-badge';
        badge.innerHTML = `<i class="bi bi-robot"></i> <span>${message}</span>`;
        
        parent.appendChild(badge);

        // Remove after 5 seconds
        setTimeout(() => {
            badge.style.opacity = '0';
            setTimeout(() => badge.remove(), 500);
        }, 5000);
    }

    function detectAIFields(text) {
        const categorySelect = document.getElementById('complaintCategory');
        const prioritySelect = document.getElementById('complaintPriority');
        
        // AI Logic: Category Detection
        const categoryKeywords = {
            'Technical': ['bug', 'error', 'crash', 'technical', 'website', 'app', 'login', 'password', 'slow', 'loading', 'down'],
            'Billing': ['payment', 'bill', 'invoice', 'charge', 'money', 'refund', 'subscription', 'price', 'paid'],
            'Service': ['service', 'quality', 'bad', 'rude', 'support', 'wait', 'time', 'delivery', 'staff']
        };

        for (const [cat, keywords] of Object.entries(categoryKeywords)) {
            if (keywords.some(kw => text.includes(kw))) {
                if (categorySelect.value !== cat) {
                    categorySelect.value = cat;
                    showAIHint(`AI suggested: ${cat}`, 'complaintCategory');
                }
                break;
            }
        }

        // AI Logic: Priority Detection
        const highPriorityKeywords = ['urgent', 'emergency', 'immediately', 'broken', 'not working', 'security', 'hack', 'critical', 'crashing', 'failed'];
        if (highPriorityKeywords.some(kw => text.includes(kw))) {
            if (prioritySelect.value !== 'High') {
                prioritySelect.value = 'High';
                showAIHint('AI set to High Priority', 'complaintPriority');
            }
        }
    }

    if (complaintForm) {
        complaintForm.addEventListener('submit', (e) => {
            e.preventDefault();

            if (!complaintForm.checkValidity()) {
                e.stopPropagation();
                complaintForm.classList.add('was-validated');
                return;
            }

            // Show loading state
            const submitBtn = document.getElementById('submitBtn');
            const spinner = document.getElementById('submitSpinner');
            const btnText = document.getElementById('btnText');
            
            submitBtn.disabled = true;
            spinner.classList.remove('d-none');
            btnText.textContent = 'Submitting...';

            // Simulate network delay
            setTimeout(async () => {
                const currentUser = JSON.parse(localStorage.getItem('currentUser'));
                const complaintData = {
                    id: 'CH-' + Math.floor(1000 + Math.random() * 9000),
                    userId: currentUser?.uid || 'guest',
                    name: document.getElementById('userName').value,
                    email: document.getElementById('userEmail').value,
                    title: document.getElementById('complaintTitle').value,
                    category: document.getElementById('complaintCategory').value,
                    priority: document.getElementById('urgentCheck')?.checked ? 'High' : document.getElementById('complaintPriority').value,
                    description: document.getElementById('complaintDescription').value,
                    status: 'Pending',
                    createdAt: new Date().toLocaleString(),
                    urgent: document.getElementById('urgentCheck')?.checked || false,
                    history: [
                        { status: 'Pending', time: new Date().toLocaleString(), note: 'Complaint submitted by user.' + (document.getElementById('urgentCheck')?.checked ? ' Marked as URGENT.' : '') }
                    ]
                };

                try {
                    await DB.addComplaint(complaintData);
                    
                    // Show success toast
                    const successToast = document.getElementById('successToast');
                    const toast = new bootstrap.Toast(successToast);
                    toast.show();

                    // Reset form
                    complaintForm.reset();
                    complaintForm.classList.remove('was-validated');
                } catch (err) {
                    console.error('Error saving complaint:', err);
                    showAuthToast('Error saving complaint to database.', 'bg-danger');
                }
                
                // Reset button state
                submitBtn.disabled = false;
                spinner.classList.add('d-none');
                btnText.textContent = 'Submit Complaint';
            }, 1500);
        });
    }

    // --- Dashboard Logic (dashboard.html) ---
    const complaintsList = document.getElementById('complaintsList');
    const searchInput = document.getElementById('searchInput');
    const statusFilter = document.getElementById('statusFilter');
    const emptyState = document.getElementById('emptyState');

    if (complaintsList) {
        loadComplaints();

        // Search & Filter Events
        ['searchInput', 'statusFilter', 'priorityFilter', 'categoryFilter', 'sortOrder'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('input', loadComplaints);
        });

        // Edit Modal Logic
        const editForm = document.getElementById('editForm');
        if (editForm) {
            editForm.addEventListener('submit', (e) => {
                e.preventDefault();
                const id = document.getElementById('editComplaintId').value;
                const newStatus = document.getElementById('editStatus').value;
                updateComplaintStatus(id, newStatus);
                
                // Close modal
                const modal = bootstrap.Modal.getInstance(document.getElementById('editModal'));
                modal.hide();
                loadComplaints();
            });
        }

        // Delete Confirmation Logic
        const confirmDeleteBtn = document.getElementById('confirmDeleteBtn');
        let complaintToDeleteId = null;

        window.setDeleteId = (id) => {
            complaintToDeleteId = id;
        };

        if (confirmDeleteBtn) {
            confirmDeleteBtn.addEventListener('click', () => {
                if (complaintToDeleteId) {
                    deleteComplaint(complaintToDeleteId);
                    const modal = bootstrap.Modal.getInstance(document.getElementById('deleteModal'));
                    modal.hide();
                    loadComplaints();
                }
            });
        }
    }

    // --- Admin Panel Logic (admin.html) ---
    const adminComplaintsList = document.getElementById('adminComplaintsList');
    const adminSearchInput = document.getElementById('adminSearchInput');
    const adminStatusFilter = document.getElementById('adminStatusFilter');
    const adminEmptyState = document.getElementById('adminEmptyState');

    if (adminComplaintsList) {
        loadAdminDashboard();

        // Search & Filter Events
        ['adminSearchInput', 'adminStatusFilter', 'adminPriorityFilter', 'adminCategoryFilter', 'adminSortOrder'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.addEventListener('input', loadAdminDashboard);
        });

        // Admin Edit Modal Logic
        const adminEditForm = document.getElementById('adminEditForm');
        if (adminEditForm) {
            adminEditForm.addEventListener('submit', async (e) => {
                e.preventDefault();
                const id = document.getElementById('adminEditId').value;
                const newStatus = document.getElementById('adminEditStatus').value;
                await updateComplaintStatus(id, newStatus);
                
                // Close modal
                const modalEl = document.getElementById('adminEditModal');
                const modal = bootstrap.Modal.getInstance(modalEl) || new bootstrap.Modal(modalEl);
                modal.hide();
                loadAdminDashboard();
            });
        }

        // Admin Delete Confirmation Logic
        const adminConfirmDeleteBtn = document.getElementById('adminConfirmDeleteBtn');
        let adminToDeleteId = null;

        window.setAdminDeleteId = (id) => {
            adminToDeleteId = id;
            const modal = new bootstrap.Modal(document.getElementById('adminDeleteModal'));
            modal.show();
        };

        if (adminConfirmDeleteBtn) {
            adminConfirmDeleteBtn.addEventListener('click', async () => {
                if (adminToDeleteId) {
                    await DB.deleteComplaint(adminToDeleteId);
                    const modalEl = document.getElementById('adminDeleteModal');
                    const modal = bootstrap.Modal.getInstance(modalEl);
                    modal.hide();
                    loadAdminDashboard();
                }
            });
        }
    }

    // Role-Based Simulation
    const roleToggle = document.getElementById('roleToggle');
    if (roleToggle) {
        updateRoleUI();
        roleToggle.addEventListener('click', () => {
            const currentRole = localStorage.getItem('role') || 'user';
            const newRole = currentRole === 'user' ? 'admin' : 'user';
            localStorage.setItem('role', newRole);
            updateRoleUI();
            
            // Redirect if on admin page but switched to user
            if (newRole === 'user' && window.location.pathname.includes('admin.html')) {
                window.location.href = 'index.html';
            }
        });
    }

    function updateRoleUI() {
        const currentRole = localStorage.getItem('role') || 'user';
        const adminLinks = document.querySelectorAll('.admin-only');
        const roleBtnText = roleToggle?.querySelector('span');
        
        adminLinks.forEach(link => {
            link.classList.toggle('d-none', currentRole !== 'admin');
        });

        if (roleBtnText) {
            roleBtnText.textContent = currentRole === 'user' ? 'Admin Access' : 'User View';
        }
    }

    // --- Auth Logic (auth.html) ---
    const loginForm = document.getElementById('loginForm');
    const signupForm = document.getElementById('signupForm');

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('loginEmail').value;
            const password = document.getElementById('loginPassword').value;

            try {
                const user = await DB.login(email, password);
                loginUser(user);
            } catch (err) {
                console.error('Login error:', err);
                showAuthToast('Invalid credentials or network error.', 'bg-danger');
            }
        });
    }

    if (signupForm) {
        signupForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('signupName').value;
            const email = document.getElementById('signupEmail').value;
            const password = document.getElementById('signupPassword').value;

            try {
                await DB.signup({ name, email, password, role: 'user' });
                showAuthToast('Account created! You can now log in.', 'bg-success');
                // Switch to login tab
                setTimeout(() => {
                    if (typeof switchTab === 'function') switchTab('login');
                }, 1500);
            } catch (err) {
                console.error('Signup error:', err);
                showAuthToast('Error creating account. Email may already exist.', 'bg-warning text-dark');
            }
        });
    }

    function loginUser(userData) {
        localStorage.setItem('currentUser', JSON.stringify(userData));
        localStorage.setItem('role', userData.role);
        showAuthToast(`Welcome back, ${userData.name}! Redirecting...`, 'bg-success');
        setTimeout(() => {
            window.location.href = userData.role === 'admin' ? 'admin.html' : 'dashboard.html';
        }, 1500);
    }

    function showAuthToast(msg, bgClass) {
        const toastEl = document.getElementById('authToast');
        const toastMsg = document.getElementById('toastMsg');
        if (toastEl && toastMsg) {
            toastMsg.textContent = msg;
            toastEl.className = `toast align-items-center text-white border-0 ${bgClass}`;
            const toast = new bootstrap.Toast(toastEl);
            toast.show();
        }
    }

    // Navigation Auth State
    function updateNavAuthState() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const authContainer = document.getElementById('authContainer');
        if (!authContainer) return;

        if (currentUser) {
            authContainer.innerHTML = `
                <div class="dropdown">
                    <button class="btn btn-outline-light btn-sm dropdown-toggle rounded-pill px-3" type="button" data-bs-toggle="dropdown">
                        <i class="bi bi-person-circle me-1"></i> ${currentUser.name}
                    </button>
                    <ul class="dropdown-menu dropdown-menu-end shadow border-0 mt-2">
                        <li><a class="dropdown-item small" href="dashboard.html"><i class="bi bi-speedometer2 me-2"></i> My Dashboard</a></li>
                        ${currentUser.role === 'admin' ? '<li><a class="dropdown-item small" href="admin.html"><i class="bi bi-shield-check me-2"></i> Admin Panel</a></li>' : ''}
                        <li><hr class="dropdown-divider"></li>
                        <li><a class="dropdown-item small text-danger" href="#" id="logoutBtn"><i class="bi bi-box-arrow-right me-2"></i> Logout</a></li>
                    </ul>
                </div>
            `;
            document.getElementById('logoutBtn')?.addEventListener('click', logout);
        } else {
            authContainer.innerHTML = `
                <a href="auth.html" class="btn btn-outline-light btn-sm rounded-pill px-3">
                    <i class="bi bi-box-arrow-in-right me-1"></i> Login / Join
                </a>
            `;
        }
    }

    function logout(e) {
        if (e) e.preventDefault();
        localStorage.removeItem('currentUser');
        localStorage.removeItem('role');
        window.location.href = 'index.html';
    }

    // Call nav update
    updateNavAuthState();

    // Route Protection
    const protectedPages = ['dashboard.html', 'admin.html', 'submit.html'];
    const currentPage = window.location.pathname.split('/').pop();
    if (protectedPages.includes(currentPage)) {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        if (!currentUser) {
            window.location.href = 'auth.html';
        } else if (currentPage === 'admin.html' && currentUser.role !== 'admin') {
            window.location.href = 'dashboard.html';
        }
    }

    // Newsletter Logic
    const newsletterBtn = document.querySelector('.premium-footer .btn-primary');
    const newsletterInput = document.querySelector('.premium-footer .form-control');
    if (newsletterBtn && newsletterInput) {
        newsletterBtn.addEventListener('click', () => {
            const email = newsletterInput.value;
            if (email && email.includes('@')) {
                showAuthToast('Thanks for subscribing to our newsletter!', 'bg-success');
                newsletterInput.value = '';
            } else {
                showAuthToast('Please enter a valid email address.', 'bg-warning text-dark');
            }
        });
    }

    // --- Helper Functions ---

    async function loadAdminDashboard() {
        let complaints = await DB.getComplaints();
        
        // Populate sample data if empty for demonstration (only if using LocalStorage fallback)
        if (complaints.length === 0 && !isFirebaseConfigured()) {
            complaints = [
                { id: 'CH-1001', name: 'John Doe', email: 'john@example.com', title: 'Slow Internet connection', category: 'Technical', priority: 'High', description: 'My internet speed has been below 1Mbps for 3 days.', status: 'Pending', createdAt: new Date().toLocaleString(), urgent: true, history: [{status: 'Pending', time: new Date().toLocaleString(), note: 'Initial submission'}] },
                { id: 'CH-1002', name: 'Alice Smith', email: 'alice@example.com', title: 'Incorrect billing amount', category: 'Billing', priority: 'Medium', description: 'I was charged double for last month.', status: 'In Progress', createdAt: new Date().toLocaleString(), history: [{status: 'Pending', time: new Date().toLocaleString(), note: 'Initial submission'}] },
                { id: 'CH-1003', name: 'Bob Wilson', email: 'bob@example.com', title: 'Excellent support', category: 'Service', priority: 'Low', description: 'Just wanted to say thanks!', status: 'Resolved', createdAt: new Date().toLocaleString(), history: [{status: 'Pending', time: new Date().toLocaleString(), note: 'Initial submission'}] }
            ];
            localStorage.setItem('complaints', JSON.stringify(complaints));
        }

        updateStats(complaints);
        
        const searchTerm = (document.getElementById('adminSearchInput')?.value || '').toLowerCase();
        const filterStatus = document.getElementById('adminStatusFilter')?.value || 'All';
        const filterPriority = document.getElementById('adminPriorityFilter')?.value || 'All';
        const filterCategory = document.getElementById('adminCategoryFilter')?.value || 'All';
        const sortOrder = document.getElementById('adminSortOrder')?.value || 'newest';

        let filteredComplaints = complaints.filter(c => {
            const matchesSearch = c.title.toLowerCase().includes(searchTerm) || c.id.toLowerCase().includes(searchTerm) || c.name.toLowerCase().includes(searchTerm);
            const matchesStatus = filterStatus === 'All' || c.status === filterStatus;
            const matchesPriority = filterPriority === 'All' || c.priority === filterPriority;
            const matchesCategory = filterCategory === 'All' || c.category === filterCategory;
            return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
        });

        // Sorting
        filteredComplaints.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
        });

        renderAdminComplaints(filteredComplaints);
    }

    function updateStats(complaints) {
        const stats = {
            total: complaints.length,
            pending: complaints.filter(c => c.status === 'Pending').length,
            progress: complaints.filter(c => c.status === 'In Progress').length,
            resolved: complaints.filter(c => c.status === 'Resolved').length
        };

        const totalEl = document.getElementById('totalCount');
        const pendingEl = document.getElementById('pendingCount');
        const progressEl = document.getElementById('progressCount');
        const resolvedEl = document.getElementById('resolvedCount');

        if (totalEl) totalEl.textContent = stats.total;
        if (pendingEl) pendingEl.textContent = stats.pending;
        if (progressEl) progressEl.textContent = stats.progress;
        if (resolvedEl) resolvedEl.textContent = stats.resolved;

        // Update Charts if on Admin page
        if (document.getElementById('statusChart')) {
            try {
                renderCharts(complaints);
            } catch (err) {
                console.error('Error rendering charts:', err);
            }
        }
    }

    let statusChartInstance = null;
    let categoryChartInstance = null;

    function renderCharts(complaints) {
        if (typeof Chart === 'undefined') {
            return;
        }

        const statusCanvas = document.getElementById('statusChart');
        const categoryCanvas = document.getElementById('categoryChart');

        if (!statusCanvas || !categoryCanvas) return;

        const isDark = document.body.classList.contains('dark-mode');
        const textColor = isDark ? '#94a3b8' : '#64748b';
        const gridColor = isDark ? 'rgba(255, 255, 255, 0.05)' : 'rgba(0, 0, 0, 0.05)';

        const statusData = {
            'Pending': complaints.filter(c => c.status === 'Pending').length,
            'In Progress': complaints.filter(c => c.status === 'In Progress').length,
            'Resolved': complaints.filter(c => c.status === 'Resolved').length
        };

        const categories = [...new Set(complaints.map(c => c.category))];
        const categoryData = categories.map(cat => complaints.filter(c => c.category === cat).length);

        const ctxStatus = statusCanvas.getContext('2d');
        const ctxCategory = categoryCanvas.getContext('2d');

        if (statusChartInstance) statusChartInstance.destroy();
        if (categoryChartInstance) categoryChartInstance.destroy();

        statusChartInstance = new Chart(ctxStatus, {
            type: 'bar',
            data: {
                labels: Object.keys(statusData),
                datasets: [{
                    label: 'Complaints',
                    data: Object.values(statusData),
                    backgroundColor: ['#64748b', '#0ea5e9', '#10b981'],
                    borderRadius: 8,
                    borderWidth: 0
                }]
            },
            options: { 
                responsive: true,
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { display: false },
                    tooltip: {
                        padding: 12,
                        backgroundColor: isDark ? '#1e293b' : '#0f172a',
                        titleFont: { size: 14, weight: 'bold' },
                        bodyFont: { size: 13 },
                        displayColors: false
                    }
                },
                scales: {
                    y: { 
                        beginAtZero: true, 
                        grid: { color: gridColor, drawBorder: false }, 
                        ticks: { color: textColor, precision: 0 } 
                    },
                    x: { 
                        grid: { display: false }, 
                        ticks: { color: textColor } 
                    }
                }
            }
        });

        categoryChartInstance = new Chart(ctxCategory, {
            type: 'doughnut',
            data: {
                labels: categories,
                datasets: [{
                    data: categoryData,
                    backgroundColor: ['#6366f1', '#f59e0b', '#10b981', '#8b5cf6', '#f97316'],
                    borderWidth: isDark ? 0 : 2,
                    borderColor: '#ffffff'
                }]
            },
            options: { 
                responsive: true,
                maintainAspectRatio: false, 
                plugins: { 
                    legend: { 
                        position: 'bottom', 
                        labels: { 
                            padding: 20, 
                            usePointStyle: true, 
                            font: { size: 12 },
                            color: textColor
                        } 
                    },
                    tooltip: {
                        padding: 12,
                        backgroundColor: isDark ? '#1e293b' : '#0f172a',
                        displayColors: false
                    }
                },
                cutout: '75%'
            }
        });
    }

    function renderAdminComplaints(complaints) {
        const listContainer = document.getElementById('adminComplaintsList');
        const emptyState = document.getElementById('adminEmptyState');

        if (!listContainer) return;
        
        listContainer.innerHTML = '';
        
        if (complaints.length === 0) {
            if (emptyState) emptyState.classList.remove('d-none');
            return;
        }

        if (emptyState) emptyState.classList.add('d-none');

        complaints.forEach(c => {
            const row = document.createElement('tr');
            row.className = 'border-bottom-0';
            row.innerHTML = `
                <td class="ps-4 fw-bold text-primary">${c.id}</td>
                <td>
                    <div class="fw-semibold">${c.title} ${c.urgent ? '<span class="badge bg-danger ms-1" style="font-size: 0.6rem;">URGENT</span>' : ''}</div>
                    <small class="text-muted d-block">${c.category} | ${c.createdAt}</small>
                </td>
                <td>
                    <div class="fw-medium">${c.name}</div>
                    <small class="text-muted">${c.email}</small>
                </td>
                <td>${getPriorityBadge(c.priority)}</td>
                <td>${getStatusBadge(c.status)}</td>
                <td class="text-end pe-4">
                    <button class="btn btn-sm btn-outline-info me-1" onclick="viewComplaintDetails('${c.id}')" title="View Timeline">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="openAdminEditModal('${c.id}', '${c.title}', '${c.status}')" title="Manage">
                        <i class="bi bi-gear"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="setAdminDeleteId('${c.id}')" title="Delete">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            listContainer.appendChild(row);
        });
    }

    window.openAdminEditModal = (id, title, status) => {
        document.getElementById('adminEditId').value = id;
        document.getElementById('adminDisplayId').textContent = id;
        document.getElementById('adminDisplayTitle').textContent = title;
        document.getElementById('adminEditStatus').value = status;
        
        const modal = new bootstrap.Modal(document.getElementById('adminEditModal'));
        modal.show();
    };

    window.exportData = () => {
        const complaints = localStorage.getItem('complaints') || '[]';
        const blob = new Blob([complaints], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `complaints_export_${new Date().toISOString().split('T')[0]}.json`;
        a.click();
        URL.revokeObjectURL(url);
    };

    // --- Helper Functions ---

    function saveComplaint(complaint) {
        const complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
        complaints.push(complaint);
        localStorage.setItem('complaints', JSON.stringify(complaints));
    }

    async function loadComplaints() {
        const currentUser = JSON.parse(localStorage.getItem('currentUser'));
        const complaints = await DB.getComplaints(currentUser?.role === 'admin' ? null : currentUser?.uid);
        
        const searchTerm = (document.getElementById('searchInput')?.value || '').toLowerCase();
        const filterStatus = document.getElementById('statusFilter')?.value || 'All';
        const filterPriority = document.getElementById('priorityFilter')?.value || 'All';
        const filterCategory = document.getElementById('categoryFilter')?.value || 'All';
        const sortOrder = document.getElementById('sortOrder')?.value || 'newest';

        let filteredComplaints = complaints.filter(c => {
            const matchesSearch = c.title.toLowerCase().includes(searchTerm) || c.id.toLowerCase().includes(searchTerm);
            const matchesStatus = filterStatus === 'All' || c.status === filterStatus;
            const matchesPriority = filterPriority === 'All' || c.priority === filterPriority;
            const matchesCategory = filterCategory === 'All' || c.category === filterCategory;
            return matchesSearch && matchesStatus && matchesPriority && matchesCategory;
        });

        // Sorting
        filteredComplaints.sort((a, b) => {
            const dateA = new Date(a.createdAt);
            const dateB = new Date(b.createdAt);
            return sortOrder === 'newest' ? dateB - dateA : dateA - dateB;
        });

        renderComplaints(filteredComplaints);
    }

    function renderComplaints(complaints) {
        complaintsList.innerHTML = '';
        
        if (complaints.length === 0) {
            emptyState.classList.remove('d-none');
            return;
        }

        emptyState.classList.add('d-none');

        complaints.forEach(c => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td class="ps-4 fw-bold text-primary">${c.id}</td>
                <td>
                    <div class="fw-semibold">${c.title} ${c.urgent ? '<span class="badge bg-danger ms-1" style="font-size: 0.6rem;">URGENT</span>' : ''}</div>
                    <small class="text-muted">${c.createdAt}</small>
                </td>
                <td><span class="badge bg-light text-dark border">${c.category}</span></td>
                <td>${getPriorityBadge(c.priority)}</td>
                <td>${getStatusBadge(c.status)}</td>
                <td class="text-end pe-4">
                    <button class="btn btn-sm btn-outline-info me-1" onclick="viewComplaintDetails('${c.id}')" title="View Details">
                        <i class="bi bi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="setDeleteId('${c.id}')" data-bs-toggle="modal" data-bs-target="#deleteModal" title="Delete">
                        <i class="bi bi-trash"></i>
                    </button>
                </td>
            `;
            complaintsList.appendChild(row);
        });
    }

    function getPriorityBadge(priority) {
        const colors = {
            'Low': 'bg-success',
            'Medium': 'bg-warning text-dark',
            'High': 'bg-danger'
        };
        return `<span class="badge ${colors[priority]}">${priority}</span>`;
    }

    function getStatusBadge(status) {
        const colors = {
            'Pending': 'bg-secondary',
            'In Progress': 'bg-info text-dark',
            'Resolved': 'bg-success'
        };
        return `<span class="badge ${colors[status]}">${status}</span>`;
    }

    // Global function to open edit modal (since it's called from inline onclick)
    window.openEditModal = (id, title, status) => {
        document.getElementById('editComplaintId').value = id;
        document.getElementById('displayComplaintId').textContent = id;
        document.getElementById('displayComplaintTitle').textContent = title;
        document.getElementById('editStatus').value = status;
        
        const editModal = new bootstrap.Modal(document.getElementById('editModal'));
        editModal.show();
    };

    async function updateComplaintStatus(id, newStatus) {
        const complaints = await DB.getComplaints();
        const index = complaints.findIndex(c => c.id === id);
        if (index !== -1) {
            const oldStatus = complaints[index].status;
            const history = complaints[index].history || [];
            history.push({
                status: newStatus,
                time: new Date().toLocaleString(),
                note: `Status updated from ${oldStatus} to ${newStatus} by Admin.`
            });
            
            await DB.updateComplaint(id, { status: newStatus, history: history });
        }
    }

    // Timeline / View Details Logic
    window.viewComplaintDetails = async (id) => {
        const complaints = await DB.getComplaints();
        const c = complaints.find(complaint => complaint.id === id);
        if (!c) return;

        const modalHtml = `
            <div class="modal fade" id="detailsModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header border-0 bg-light">
                            <h5 class="modal-title fw-bold">Complaint Details: ${c.id}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body p-4">
                            <div class="row g-4 mb-4">
                                <div class="col-md-7">
                                    <h6 class="fw-bold mb-3">Information</h6>
                                    <p class="mb-1 text-muted small">TITLE</p>
                                    <p class="fw-medium mb-3">${c.title}</p>
                                    <p class="mb-1 text-muted small">DESCRIPTION</p>
                                    <p class="mb-3">${c.description}</p>
                                    <div class="d-flex gap-4">
                                        <div>
                                            <p class="mb-1 text-muted small">CATEGORY</p>
                                            <span class="badge bg-light text-dark border">${c.category}</span>
                                        </div>
                                        <div>
                                            <p class="mb-1 text-muted small">PRIORITY</p>
                                            ${getPriorityBadge(c.priority)}
                                        </div>
                                        <div>
                                            <p class="mb-1 text-muted small">STATUS</p>
                                            ${getStatusBadge(c.status)}
                                        </div>
                                    </div>
                                </div>
                                <div class="col-md-5">
                                    <h6 class="fw-bold mb-3">Status Timeline</h6>
                                    <div class="timeline-container ps-3 border-start">
                                        ${(c.history || []).map(h => `
                                            <div class="timeline-item mb-3 position-relative">
                                                <div class="timeline-dot bg-primary rounded-circle position-absolute" style="left: -20px; width: 10px; height: 10px; top: 6px;"></div>
                                                <div class="small fw-bold">${h.status}</div>
                                                <div class="text-muted" style="font-size: 0.75rem;">${h.time}</div>
                                                <div class="small text-muted">${h.note}</div>
                                            </div>
                                        `).join('')}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existing = document.getElementById('detailsModal');
        if (existing) existing.remove();

        document.body.insertAdjacentHTML('beforeend', modalHtml);
        const detailsModal = new bootstrap.Modal(document.getElementById('detailsModal'));
        detailsModal.show();
    };

    function deleteComplaint(id) {
        let complaints = JSON.parse(localStorage.getItem('complaints') || '[]');
        complaints = complaints.filter(c => c.id !== id);
        localStorage.setItem('complaints', JSON.stringify(complaints));
    }
});