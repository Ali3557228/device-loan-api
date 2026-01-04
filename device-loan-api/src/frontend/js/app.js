// Configuration
const API_BASE_URL = 'http://localhost:7071/api'; // Azure Functions local URL

// State management
let currentUser = null;
let currentRole = null;
let devices = [];
let myLoans = [];

// DOM Elements
const roleSelector = document.getElementById('roleSelector');
const content = document.getElementById('content');
const studentView = document.getElementById('studentView');
const staffView = document.getElementById('staffView');
const devicesGrid = document.getElementById('devicesGrid');
const loansList = document.getElementById('loansList');
const authButtons = document.getElementById('authButtons');
const userInfo = document.getElementById('userInfo');
const userEmail = document.getElementById('userEmail');
const loginBtn = document.getElementById('loginBtn');
const staffLoginBtn = document.getElementById('staffLoginBtn');
const logoutBtn = document.getElementById('logoutBtn');
const deviceModal = document.getElementById('deviceModal');
const loginModal = document.getElementById('loginModal');

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    setupEventListeners();
    checkExistingSession();
    loadDevices();
});

// Event Listeners
function setupEventListeners() {
    // Role selection
    document.querySelectorAll('.select-role').forEach(button => {
        button.addEventListener('click', (e) => {
            const role = e.target.closest('.role-card').dataset.role;
            selectRole(role);
        });
    });

    // Authentication
    loginBtn.addEventListener('click', () => showLoginModal('student'));
    staffLoginBtn.addEventListener('click', () => showLoginModal('staff'));
    logoutBtn.addEventListener('click', logout);

    // Login form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);

    // Modal close buttons
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.addEventListener('click', () => {
            deviceModal.style.display = 'none';
            loginModal.style.display = 'none';
        });
    });

    // Close modal when clicking outside
    window.addEventListener('click', (e) => {
        if (e.target === deviceModal) deviceModal.style.display = 'none';
        if (e.target === loginModal) loginModal.style.display = 'none';
    });

    // Search and filter
    document.getElementById('searchBox').addEventListener('input', filterDevices);
    document.getElementById('typeFilter').addEventListener('change', filterDevices);

    // Staff form
    document.getElementById('addDeviceForm').addEventListener('submit', handleAddDevice);
}

// Role Selection
function selectRole(role) {
    currentRole = role;
    roleSelector.style.display = 'none';
    content.style.display = 'block';
    
    if (role === 'student') {
        studentView.style.display = 'block';
        staffView.style.display = 'none';
        showLoginModal('student');
    } else {
        studentView.style.display = 'none';
        staffView.style.display = 'block';
        showLoginModal('staff');
    }
}

// Authentication
function showLoginModal(role) {
    currentRole = role;
    loginModal.style.display = 'flex';
}

async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    // Mock authentication for demo
    // In production, this would call your Auth0 login
    currentUser = {
        email: email,
        role: currentRole,
        token: 'mock-jwt-token-' + Date.now()
    };
    
    // Store in localStorage for demo
    localStorage.setItem('deviceLoanUser', JSON.stringify(currentUser));
    
    // Update UI
    updateAuthUI();
    
    // Close modal
    loginModal.style.display = 'none';
    
    // Load user-specific data
    if (currentRole === 'student') {
        loadMyLoans();
    } else {
        loadActiveLoansForStaff();
    }
    
    alert(`Logged in as ${currentRole} (Demo mode - no real authentication)`);
}

function logout() {
    currentUser = null;
    currentRole = null;
    localStorage.removeItem('deviceLoanUser');
    updateAuthUI();
    
    // Reset views
    roleSelector.style.display = 'block';
    content.style.display = 'none';
    studentView.style.display = 'none';
    staffView.style.display = 'none';
}

function checkExistingSession() {
    const savedUser = localStorage.getItem('deviceLoanUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        currentRole = currentUser.role;
        updateAuthUI();
        
        if (currentRole === 'student') {
            roleSelector.style.display = 'none';
            content.style.display = 'block';
            studentView.style.display = 'block';
        } else {
            roleSelector.style.display = 'none';
            content.style.display = 'block';
            staffView.style.display = 'block';
        }
    }
}

function updateAuthUI() {
    if (currentUser) {
        authButtons.style.display = 'none';
        userInfo.style.display = 'flex';
        userEmail.textContent = currentUser.email;
        
        // Show my loans section for students
        const myLoansSection = document.getElementById('myLoansSection');
        if (currentRole === 'student') {
            myLoansSection.style.display = 'block';
        }
    } else {
        authButtons.style.display = 'flex';
        userInfo.style.display = 'none';
    }
}

// Device Management
async function loadDevices() {
    try {
        // Show loading
        devicesGrid.innerHTML = '<div class="spinner"></div>';
        
        // Mock API call - replace with actual API call
        // const response = await fetch(`${API_BASE_URL}/devices`);
        // devices = await response.json();
        
        // Mock data for demo
        devices = [
            {
                id: 'device-1',
                name: 'Dell Latitude Laptop',
                type: 'laptop',
                manufacturer: 'Dell',
                model: 'Latitude 5420',
                status: 'available',
                available: 3,
                location: 'Library Tech Desk',
                specifications: { ram: '16GB', storage: '512GB SSD' }
            },
            {
                id: 'device-2',
                name: 'iPad Pro',
                type: 'tablet',
                manufacturer: 'Apple',
                model: 'iPad Pro 12.9"',
                status: 'available',
                available: 2,
                location: 'Media Center',
                specifications: { storage: '256GB', cellular: 'Yes' }
            },
            {
                id: 'device-3',
                name: 'Canon EOS Camera',
                type: 'camera',
                manufacturer: 'Canon',
                model: 'EOS R6',
                status: 'on_loan',
                available: 0,
                location: 'Media Center',
                specifications: { resolution: '20MP', lens: '24-105mm' }
            },
            {
                id: 'device-4',
                name: 'Samsung Galaxy Phone',
                type: 'phone',
                manufacturer: 'Samsung',
                model: 'Galaxy S21',
                status: 'available',
                available: 5,
                location: 'IT Department',
                specifications: { storage: '128GB', ram: '8GB' }
            },
            {
                id: 'device-5',
                name: 'VR Headset',
                type: 'vr_headset',
                manufacturer: 'Oculus',
                model: 'Quest 2',
                status: 'maintenance',
                available: 0,
                location: 'Innovation Lab',
                specifications: { storage: '256GB', wireless: 'Yes' }
            }
        ];
        
        renderDevices(devices);
    } catch (error) {
        console.error('Error loading devices:', error);
        devicesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-exclamation-triangle"></i>
                <h3>Failed to load devices</h3>
                <p>Please try again later</p>
            </div>
        `;
    }
}

function renderDevices(devicesToRender) {
    if (devicesToRender.length === 0) {
        devicesGrid.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-search"></i>
                <h3>No devices found</h3>
                <p>Try changing your search criteria</p>
            </div>
        `;
        return;
    }
    
    devicesGrid.innerHTML = devicesToRender.map(device => `
        <div class="device-card" data-id="${device.id}">
            <div class="device-header">
                <span class="device-type">${device.type.toUpperCase()}</span>
                <span class="status-badge status-${device.status}">
                    ${device.status.replace('_', ' ').toUpperCase()}
                </span>
            </div>
            <h3 class="device-name">${device.name}</h3>
            <div class="device-details">
                <p><i class="fas fa-building"></i> ${device.location}</p>
                <p><i class="fas fa-layer-group"></i> Available: ${device.available}</p>
                <p><i class="fas fa-microchip"></i> ${device.manufacturer} ${device.model}</p>
            </div>
            <div class="device-actions">
                <button class="btn btn-primary view-details" onclick="showDeviceDetails('${device.id}')">
                    <i class="fas fa-info-circle"></i> Details
                </button>
                ${device.status === 'available' ? `
                <button class="btn btn-secondary reserve-btn" onclick="reserveDevice('${device.id}')" 
                    ${!currentUser ? 'disabled title="Login to reserve"' : ''}>
                    <i class="fas fa-calendar-check"></i> Reserve
                </button>
                ` : ''}
            </div>
        </div>
    `).join('');
}

function filterDevices() {
    const searchTerm = document.getElementById('searchBox').value.toLowerCase();
    const typeFilter = document.getElementById('typeFilter').value;
    
    let filtered = devices;
    
    if (searchTerm) {
        filtered = filtered.filter(device => 
            device.name.toLowerCase().includes(searchTerm) ||
            device.manufacturer.toLowerCase().includes(searchTerm) ||
            device.model.toLowerCase().includes(searchTerm)
        );
    }
    
    if (typeFilter) {
        filtered = filtered.filter(device => device.type === typeFilter);
    }
    
    renderDevices(filtered);
}

function showDeviceDetails(deviceId) {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;
    
    document.getElementById('modalDeviceName').textContent = device.name;
    document.getElementById('modalDeviceType').textContent = device.type;
    document.getElementById('modalDeviceManufacturer').textContent = device.manufacturer;
    document.getElementById('modalDeviceModel').textContent = device.model;
    document.getElementById('modalDeviceStatus').textContent = device.status.toUpperCase();
    document.getElementById('modalDeviceStatus').className = `status-badge status-${device.status}`;
    document.getElementById('modalDeviceAvailable').textContent = device.available;
    document.getElementById('modalDeviceLocation').textContent = device.location;
    
    // Update reserve button
    const reserveBtn = document.getElementById('reserveBtn');
    if (device.status === 'available' && currentUser) {
        reserveBtn.disabled = false;
        reserveBtn.textContent = 'Reserve This Device';
        reserveBtn.onclick = () => reserveDevice(deviceId);
    } else {
        reserveBtn.disabled = true;
        reserveBtn.textContent = device.status === 'available' ? 'Login to Reserve' : 'Not Available';
    }
    
    deviceModal.style.display = 'flex';
}

// Device Actions
async function reserveDevice(deviceId) {
    if (!currentUser) {
        alert('Please login to reserve devices');
        showLoginModal('student');
        return;
    }
    
    if (currentRole !== 'student') {
        alert('Only students can reserve devices');
        return;
    }
    
    try {
        // Mock API call
        // const response = await fetch(`${API_BASE_URL}/loans`, {
        //     method: 'POST',
        //     headers: {
        //         'Authorization': `Bearer ${currentUser.token}`,
        //         'Content-Type': 'application/json'
        //     },
        //     body: JSON.stringify({
        //         deviceId: deviceId,
        //         userId: currentUser.email
        //     })
        // });
        
        // Mock success
        alert(`Device reserved successfully! You can collect it from the location.`);
        
        // Update device status in UI
        const device = devices.find(d => d.id === deviceId);
        if (device) {
            device.status = 'on_loan';
            device.available = Math.max(0, device.available - 1);
        }
        
        // Refresh display
        renderDevices(devices);
        deviceModal.style.display = 'none';
        
        // Add to my loans
        myLoans.push({
            id: 'loan-' + Date.now(),
            deviceId: deviceId,
            deviceName: device.name,
            loanDate: new Date().toISOString(),
            dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString()
        });
        
        loadMyLoans();
        
    } catch (error) {
        console.error('Error reserving device:', error);
        alert('Failed to reserve device. Please try again.');
    }
}

// Loan Management
async function loadMyLoans() {
    if (!currentUser || currentRole !== 'student') return;
    
    // Mock data - replace with API call
    // const response = await fetch(`${API_BASE_URL}/loans/active`, {
    //     headers: { 'Authorization': `Bearer ${currentUser.token}` }
    // });
    // myLoans = await response.json();
    
    // Mock loans
    if (myLoans.length === 0) {
        myLoans = [{
            id: 'loan-1',
            deviceId: 'device-3',
            deviceName: 'Canon EOS Camera',
            loanDate: '2024-01-01T10:00:00Z',
            dueDate: '2024-01-08T10:00:00Z',
            status: 'active'
        }];
    }
    
    renderMyLoans();
}

function renderMyLoans() {
    if (myLoans.length === 0) {
        loansList.innerHTML = `
            <div class="empty-state">
                <i class="fas fa-calendar-check"></i>
                <h3>No active loans</h3>
                <p>Reserve a device to get started</p>
            </div>
        `;
        return;
    }
    
    loansList.innerHTML = myLoans.map(loan => `
        <div class="loan-item">
            <h4>${loan.deviceName}</h4>
            <p><strong>Loaned:</strong> ${new Date(loan.loanDate).toLocaleDateString()}</p>
            <p><strong>Due:</strong> ${new Date(loan.dueDate).toLocaleDateString()}</p>
            <button class="btn btn-secondary" onclick="returnDevice('${loan.id}')">
                <i class="fas fa-undo"></i> Mark Returned
            </button>
        </div>
    `).join('');
}

function returnDevice(loanId) {
    if (confirm('Mark this device as returned?')) {
        myLoans = myLoans.filter(loan => loan.id !== loanId);
        renderMyLoans();
        alert('Device marked as returned. Thank you!');
    }
}

// Staff Functions
async function loadActiveLoansForStaff() {
    // Mock API call for staff view
    const activeLoansStaff = document.getElementById('activeLoansStaff');
    activeLoansStaff.innerHTML = `
        <div class="loan-item">
            <h4>Canon EOS Camera</h4>
            <p><strong>Loaned to:</strong> student1@campus.edu</p>
            <p><strong>Due:</strong> ${new Date().toLocaleDateString()}</p>
            <div class="staff-actions">
                <button class="btn btn-primary">
                    <i class="fas fa-check"></i> Mark Collected
                </button>
                <button class="btn btn-secondary">
                    <i class="fas fa-undo"></i> Mark Returned
                </button>
            </div>
        </div>
    `;
}

async function handleAddDevice(e) {
    e.preventDefault();
    
    if (!currentUser || currentRole !== 'staff') {
        alert('Staff access required');
        return;
    }
    
    const form = e.target;
    const formData = new FormData(form);
    
    // Mock API call
    alert('New device added successfully! (Demo mode)');
    form.reset();
    
    // Refresh device list
    loadDevices();
}

// Make functions available globally for onclick handlers
window.showDeviceDetails = showDeviceDetails;
window.reserveDevice = reserveDevice;
window.returnDevice = returnDevice;

// Add these functions to enhance the UI

// Enhanced device rendering with icons
function getDeviceIcon(type) {
    const icons = {
        'laptop': 'fas fa-laptop',
        'tablet': 'fas fa-tablet-alt',
        'phone': 'fas fa-mobile-alt',
        'camera': 'fas fa-camera',
        'vr_headset': 'fas fa-vr-cardboard',
        'other': 'fas fa-microchip'
    };
    return icons[type] || icons.other;
}

// Update renderDevices function with enhanced design
function renderDevices(devicesToRender) {
    if (devicesToRender.length === 0) {
        devicesGrid.innerHTML = `
            <div class="empty-state glass">
                <i class="fas fa-search" style="font-size: 4rem;"></i>
                <h3>No devices found</h3>
                <p>Try changing your search criteria or check back later</p>
            </div>
        `;
        return;
    }
    
    devicesGrid.innerHTML = devicesToRender.map(device => `
        <div class="device-card glass" data-id="${device.id}" data-status="${device.status}">
            <div class="device-header">
                <div class="device-type-icon ${'type-' + device.type}">
                    <i class="${getDeviceIcon(device.type)}"></i>
                </div>
                <span class="status-badge status-${device.status}">
                    ${device.status === 'available' ? '✅ ' : ''}
                    ${device.status.replace('_', ' ').toUpperCase()}
                </span>
            </div>
            <h3 class="device-name">${device.name}</h3>
            <div class="device-details">
                <p><i class="fas fa-building"></i> <strong>Location:</strong> ${device.location}</p>
                <p><i class="fas fa-layer-group"></i> <strong>Available:</strong> ${device.available} unit${device.available !== 1 ? 's' : ''}</p>
                <p><i class="fas fa-microchip"></i> <strong>Model:</strong> ${device.manufacturer} ${device.model}</p>
                <p><i class="fas fa-calendar"></i> <strong>Last Updated:</strong> ${new Date().toLocaleDateString()}</p>
            </div>
            <div class="device-actions">
                <button class="btn btn-primary view-details" onclick="showDeviceDetails('${device.id}')">
                    <i class="fas fa-info-circle"></i> View Details
                </button>
                ${device.status === 'available' ? `
                <button class="btn btn-secondary reserve-btn" onclick="reserveDevice('${device.id}')" 
                    ${!currentUser ? 'disabled title="Login to reserve"' : ''}>
                    <i class="fas fa-calendar-check"></i> Reserve Now
                </button>
                ` : `
                <button class="btn btn-outline" onclick="notifyWhenAvailable('${device.id}')" 
                    ${!currentUser ? 'disabled title="Login to get notifications"' : ''}>
                    <i class="fas fa-bell"></i> Notify Me
                </button>
                `}
            </div>
        </div>
    `).join('');
    
    // Update statistics
    updateStatistics();
}

// New function for notifications
function notifyWhenAvailable(deviceId) {
    if (!currentUser) {
        showLoginModal('student');
        return;
    }
    
    const device = devices.find(d => d.id === deviceId);
    if (device) {
        alert(`🔔 You'll be notified when ${device.name} becomes available!\n\nWe'll send an email to ${currentUser.email} once it's ready for reservation.`);
        
        // In a real app, this would call your notification service
        console.log(`Notification subscription: ${currentUser.email} for device ${deviceId}`);
    }
}

// Enhanced device details
function showDeviceDetails(deviceId) {
    const device = devices.find(d => d.id === deviceId);
    if (!device) return;
    
    document.getElementById('modalDeviceName').textContent = device.name;
    document.getElementById('modalDeviceType').textContent = device.type.charAt(0).toUpperCase() + device.type.slice(1);
    document.getElementById('modalDeviceManufacturer').textContent = device.manufacturer;
    document.getElementById('modalDeviceModel').textContent = device.model;
    document.getElementById('modalDeviceStatus').textContent = device.status.toUpperCase();
    document.getElementById('modalDeviceStatus').className = `status-badge status-${device.status}`;
    document.getElementById('modalDeviceAvailable').textContent = device.available;
    document.getElementById('modalDeviceLocation').textContent = device.location;
    
    // Add specifications
    const specs = device.specifications || {};
    const specsHtml = Object.entries(specs).map(([key, value]) => 
        `<div style="margin-bottom: 0.5rem;"><strong>${key}:</strong> ${value}</div>`
    ).join('');
    document.getElementById('modalDeviceSpecs').innerHTML = specsHtml || '<em>No specifications available</em>';
    
    // Update buttons
    const reserveBtn = document.getElementById('reserveBtn');
    const notifyBtn = document.getElementById('notifyBtn');
    
    if (device.status === 'available' && currentUser && currentRole === 'student') {
        reserveBtn.disabled = false;
        reserveBtn.innerHTML = '<i class="fas fa-calendar-check"></i> Reserve This Device';
        reserveBtn.onclick = () => reserveDevice(deviceId);
    } else if (device.status === 'available' && !currentUser) {
        reserveBtn.disabled = true;
        reserveBtn.innerHTML = '<i class="fas fa-sign-in-alt"></i> Login to Reserve';
        reserveBtn.onclick = () => showLoginModal('student');
    } else {
        reserveBtn.disabled = true;
        reserveBtn.innerHTML = '<i class="fas fa-clock"></i> Currently Unavailable';
    }
    
    notifyBtn.onclick = () => notifyWhenAvailable(deviceId);
    
    deviceModal.style.display = 'flex';
}

// Update statistics
function updateStatistics() {
    if (!devices) return;
    
    const totalDevices = devices.length;
    const availableDevices = devices.filter(d => d.status === 'available').length;
    const onLoanDevices = devices.filter(d => d.status === 'on_loan').length;
    
    // Update DOM if elements exist
    const totalEl = document.getElementById('totalDevices');
    const availableEl = document.getElementById('availableDevices');
    const myLoansEl = document.getElementById('myActiveLoans');
    
    if (totalEl) totalEl.textContent = totalDevices;
    if (availableEl) availableEl.textContent = availableDevices;
    if (myLoansEl) myLoansEl.textContent = myLoans ? myLoans.length : 0;
}

// Enhanced login handler
async function handleLogin(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    if (!email || !password) {
        alert('Please enter both email and password');
        return;
    }
    
    // Show loading state
    const submitBtn = e.target.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Authenticating...';
    submitBtn.disabled = true;
    
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Mock authentication
    currentUser = {
        email: email,
        role: currentRole,
        token: 'mock-jwt-token-' + Date.now(),
        name: email.split('@')[0]
    };
    
    // Store in localStorage
    localStorage.setItem('deviceLoanUser', JSON.stringify(currentUser));
    
    // Update UI
    updateAuthUI();
    
    // Close modal
    loginModal.style.display = 'none';
    
    // Reset button
    submitBtn.innerHTML = originalText;
    submitBtn.disabled = false;
    
    // Show welcome message
    showNotification(`Welcome, ${currentRole === 'student' ? 'Student' : 'Staff Member'}!`, 'success');
    
    // Load user-specific data
    if (currentRole === 'student') {
        loadMyLoans();
    } else {
        loadActiveLoansForStaff();
    }
}

// Notification system
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'info-circle'}"></i>
            <div>${message}</div>
        </div>
        <button onclick="this.parentElement.remove()" style="background: none; border: none; color: white; cursor: pointer;">
            <i class="fas fa-times"></i>
        </button>
    `;
    
    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: ${type === 'success' ? '#43e97b' : '#667eea'};
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: 0 5px 20px rgba(0,0,0,0.2);
        z-index: 9999;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 15px;
        min-width: 300px;
        max-width: 400px;
        animation: slideIn 0.3s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.style.animation = 'slideOut 0.3s ease-out';
            setTimeout(() => notification.remove(), 300);
        }
    }, 5000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOut {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
`;
document.head.appendChild(style);

// Enhanced updateAuthUI
function updateAuthUI() {
    if (currentUser) {
        authButtons.style.display = 'none';
        userInfo.style.display = 'flex';
        document.getElementById('userEmail').textContent = currentUser.email;
        document.getElementById('userRole').textContent = currentRole === 'student' ? 'Student' : 'Staff Member';
        
        // Show appropriate sections
        const myLoansSection = document.getElementById('myLoansSection');
        if (currentRole === 'student' && myLoansSection) {
            myLoansSection.style.display = 'block';
        }
        
        // Update welcome message
        const welcomeSection = document.getElementById('welcomeSection');
        if (welcomeSection) {
            welcomeSection.innerHTML = `
                <div class="welcome-content">
                    <h1 style="text-align: center; margin-bottom: 1rem;">
                        <i class="fas fa-${currentRole === 'student' ? 'user-graduate' : 'user-tie'}"></i> 
                        Welcome back, ${currentUser.name}!
                    </h1>
                    <p style="text-align: center; font-size: 1.2rem; color: #4a5568; max-width: 800px; margin: 0 auto 3rem;">
                        ${currentRole === 'student' 
                            ? 'Ready to reserve your next device for academic success?' 
                            : 'Manage devices and oversee campus equipment loans.'}
                    </p>
                </div>
            `;
        }
    } else {
        authButtons.style.display = 'flex';
        userInfo.style.display = 'none';
        
        // Reset welcome message
        const welcomeSection = document.getElementById('welcomeSection');
        if (welcomeSection) {
            welcomeSection.innerHTML = `
                <div class="welcome-content">
                    <h1 style="text-align: center; margin-bottom: 1rem;">
                        <i class="fas fa-graduation-cap"></i> Welcome to Campus Device Loan
                    </h1>
                    <p style="text-align: center; font-size: 1.2rem; color: #4a5568; max-width: 800px; margin: 0 auto 3rem;">
                        Borrow laptops, tablets, cameras, and more for your academic success. 
                        Simple, secure, and available 24/7 for all students and staff.
                    </p>
                </div>
            `;
        }
    }
}

// Make new functions available globally
window.notifyWhenAvailable = notifyWhenAvailable;
window.showNotification = showNotification;

// Initialize enhanced features
document.addEventListener('DOMContentLoaded', function() {
    // Add keyboard shortcuts
    document.addEventListener('keydown', function(e) {
        // Escape closes modals
        if (e.key === 'Escape') {
            deviceModal.style.display = 'none';
            loginModal.style.display = 'none';
        }
        // Ctrl/Cmd + / for help
        if ((e.ctrlKey || e.metaKey) && e.key === '/') {
            e.preventDefault();
            showHelp();
        }
    });
    
    // Update statistics when devices load
    if (devices && devices.length > 0) {
        updateStatistics();
    }
});
