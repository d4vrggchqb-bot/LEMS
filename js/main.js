// Main entry point
let cameraStream = null;
let capturedPhoto = null;

// College → Program data
const collegePrograms = {
  'CABE': [
    { value: 'BSBA', label: 'BSBA - Business Administration' },
    { value: 'BSA', label: 'BSA - Accountancy' },
    { value: 'BSMA', label: 'BSMA - Management Accounting' },
    { value: 'BSE', label: 'BSE - Economics' },
    { value: 'BSENTREP', label: 'BS Entrep - Entrepreneurship' },
    { value: 'BSFM', label: 'BSFM - Financial Management' },
    { value: 'BSHRM', label: 'BSHRM - Human Resource Management' },
    { value: 'BSM', label: 'BSM - Marketing' }
  ],
  'CCIS': [
    { value: 'BSIT', label: 'BSIT - Information Technology' },
    { value: 'BSCS', label: 'BSCS - Computer Science' },
    { value: 'BSIS', label: 'BSIS - Information Systems' },
    { value: 'BSCPE', label: 'BSCpE - Computer Engineering' },
    { value: 'BSDS', label: 'BSDS - Data Science' },
    { value: 'BSEMC', label: 'BSEMC - Entertainment and Multimedia Computing' }
  ],
  'CEDAS': [
    { value: 'BSEd', label: 'BSEd - Secondary Education' },
    { value: 'BEEd', label: 'BEEd - Elementary Education' },
    { value: 'BSPsych', label: 'BSPsych - Psychology' },
    { value: 'BSPolSci', label: 'BSPolSci - Political Science' },
    { value: 'BSSW', label: 'BSSW - Social Work' },
    { value: 'BSEng', label: 'BSEng - English' },
    { value: 'BSMath', label: 'BSMath - Mathematics' },
    { value: 'BSPE', label: 'BSPE - Physical Education' },
    { value: 'BAC', label: 'BAC - Communication Arts' }
  ],
  'CHS': [
    { value: 'BSN', label: 'BSN - Nursing' },
    { value: 'BSPharma', label: 'BSPharma - Pharmacy' },
    { value: 'BSMT', label: 'BSMT - Medical Technology' },
    { value: 'BSPT', label: 'BSPT - Physical Therapy' },
    { value: 'BSOT', label: 'BSOT - Occupational Therapy' },
    { value: 'BSRT', label: 'BSRT - Respiratory Therapy' },
    { value: 'BSND', label: 'BSND - Nutrition and Dietetics' },
    { value: 'BSMid', label: 'BSMid - Midwifery' }
  ],
  'COE': [
    { value: 'BSCE', label: 'BSCE - Civil Engineering' },
    { value: 'BSME', label: 'BSME - Mechanical Engineering' },
    { value: 'BSEE', label: 'BSEE - Electrical Engineering' },
    { value: 'BSECE', label: 'BSECE - Electronics Engineering' },
    { value: 'BSChE', label: 'BSChE - Chemical Engineering' },
    { value: 'BSIE', label: 'BSIE - Industrial Engineering' },
    { value: 'BSARE', label: 'BSARE - Agricultural Engineering' }
  ],
  'CSP': [
    { value: 'BPEd', label: 'BPEd - Physical Education' },
    { value: 'BSSp', label: 'BSSp - Sports Science' },
    { value: 'BSESS', label: 'BSESS - Exercise and Sports Science' },
    { value: 'BSPM', label: 'BSPM - Sports Management' }
  ]
};

// Update program dropdown based on selected college
function updateProgramDropdown(selectedCollege) {
  const programSelect = document.getElementById('program');
  if (!programSelect) return;

  programSelect.innerHTML = '';

  const defaultOption = document.createElement('option');
  defaultOption.value = '';
  defaultOption.disabled = true;
  defaultOption.selected = true;
  defaultOption.textContent = selectedCollege ? 'Select your program' : 'First select your college';
  programSelect.appendChild(defaultOption);

  if (!selectedCollege) return;

  const programs = collegePrograms[selectedCollege] || [];
  programs.forEach(program => {
    const option = document.createElement('option');
    option.value = program.value;
    option.textContent = program.label;
    programSelect.appendChild(option);
  });

  if (programs.length === 0) {
    const noOption = document.createElement('option');
    noOption.value = '';
    noOption.disabled = true;
    noOption.textContent = 'No programs available';
    programSelect.appendChild(noOption);
  }
}

// Scanner UI update
function updateScannerUI(isConnected) {
  const scanArea = document.getElementById('scanArea');
  const scanTitle = document.getElementById('scanTitle');
  const scanSubtitle = document.getElementById('scanSubtitle');
  const statusIndicator = document.querySelector('.status-indicator');
  const statusText = document.querySelector('.status-text');
  const scannerInstructions = document.getElementById('scannerInstructions');

  if (isConnected) {
    scanArea.className = 'scan-area scanner-ready';
    scanTitle.textContent = 'Ready to Scan';
    scanSubtitle.textContent = 'Scanner connected';
    statusIndicator.className = 'status-indicator connected';
    statusText.textContent = 'Scanner Connected';
    scannerInstructions.innerHTML = `
      <div class="instruction-message success"><strong>✓ Scanner Ready</strong></div>
      <p class="instruction-detail">
        Please point your ID at the barcode scanner.<br>
        Make sure the barcode is facing the scanner and well-lit.
      </p>
      <div class="scan-tip">
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-2h2v2zm0-4h-2V7h2v6z" fill="currentColor"/>
        </svg>
        <span>Position the barcode clearly in front of the scanner</span>
      </div>`;
  } else {
    scanArea.className = 'scan-area scanner-error';
    scanTitle.textContent = 'Not Ready to Scan';
    scanSubtitle.textContent = 'No scanner detected';
    statusIndicator.className = 'status-indicator disconnected';
    statusText.textContent = 'Scanner Disconnected';
    scannerInstructions.innerHTML = `
      <div class="instruction-message error"><strong>⚠ No Barcode Scanner Detected</strong></div>
      <p class="instruction-detail">
        <strong>Please connect a barcode scanner to start scanning:</strong><br>
        • Check if the scanner is properly connected via USB<br>
        • Ensure the scanner is powered on (check LED indicators)<br>
        • Try unplugging and reconnecting the scanner<br>
        • Verify the scanner is compatible with this kiosk<br>
        • Contact IT support if the issue persists
      </p>
      <div class="scan-tip">
        <svg viewBox="0 0 24 24" width="16" height="16">
          <path d="M1 21h22L12 2 1 21zm12-3h-2v-2h2v2zm0-4h-2v-4h2v4z" fill="currentColor"/>
        </svg>
        <span>A barcode scanner must be connected via USB</span>
      </div>`;
  }
}

function handleSuccessfulScan(barcode) {
  console.log('Scanned:', barcode);
  document.querySelector('.info-block .info-value').textContent = `ID: ${barcode}`;
  document.querySelector('.status-badge').textContent = 'Processing...';
  document.querySelector('.status-badge').style.background = 'rgba(255, 255, 255, 0.2)';

  setTimeout(() => {
    document.querySelector('.status-badge').textContent = 'Checked In';
    document.querySelector('.status-badge').style.background = 'rgba(46, 204, 113, 0.3)';

    LocalDB.saveScan({
      barcode,
      type: 'CHECK_IN',
      timestamp: new Date().toISOString()
    });

    setTimeout(resetScannerUI, 5000);
  }, 1000);
}

function resetScannerUI() {
  document.querySelectorAll('.info-block .info-value').forEach(el => el.textContent = '---');
  document.querySelector('.status-badge').textContent = 'Awaiting Scan...';
  document.querySelector('.status-badge').style.background = 'transparent';
  document.querySelector('.status-badge').style.color = '';
  const sidebarAvatar = document.getElementById('sidebarAvatar');
  if (sidebarAvatar) {
    sidebarAvatar.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='%23ffffff44'%3E%3Ccircle cx='12' cy='8' r='4'/%3E%3Cpath d='M12 14c-4 0-6 2-6 4h12c0-2-2-4-6-4z'/%3E%3C/svg%3E";
    sidebarAvatar.style.objectFit = '';
  }
}

function playReadySound() {
  try {
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.frequency.value = 880;
    gainNode.gain.value = 0.1;
    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.1);
  } catch (e) {
    console.log('Audio not supported');
  }
}

function stopCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }
  const container = document.querySelector('.profile-picture-container');
  if (container) container.classList.remove('camera-active');
}

function resetSignupForm() {
  const form = document.getElementById('signupForm');
  if (form) form.reset();
  window.setDefaultProfile();
  capturedPhoto = null;
}

function resetCameraAndForm() {
  stopCamera();
  window.setDefaultProfile();
}

// ─── Modal Functions (globally available) ───────────────────────────────────

window.openAdminModal = function () {
  document.getElementById('adminModal').style.display = 'flex';
};

window.closeAdminModal = function () {
  document.getElementById('adminModal').style.display = 'none';
};

window.openSignupModal = function () {
  const modal = document.getElementById('signupModal');
  if (modal) {
    modal.style.display = 'flex';
    resetCameraAndForm();

    // Re-attach college → program listener each time modal opens
    const collegeSelect = document.getElementById('college');
    if (collegeSelect) {
      // Remove old listener to avoid duplicates, then re-add
      collegeSelect.removeEventListener('change', handleCollegeChange);
      collegeSelect.addEventListener('change', handleCollegeChange);

      // If a college is already selected, populate programs immediately
      if (collegeSelect.value) {
        updateProgramDropdown(collegeSelect.value);
      } else {
        updateProgramDropdown('');
      }
    }
  }
};

function handleCollegeChange() {
  updateProgramDropdown(this.value);
}

window.closeSignupModal = function () {
  const modal = document.getElementById('signupModal');
  if (modal) {
    modal.style.display = 'none';
    stopCamera();
    resetSignupForm();

    const collegeSelect = document.getElementById('college');
    if (collegeSelect) collegeSelect.value = '';
    updateProgramDropdown('');
  }
};

// Camera Functions
window.startCamera = async function () {
  try {
    cameraStream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
    });
    const videoElement = document.getElementById('cameraFeed');
    if (videoElement) videoElement.srcObject = cameraStream;

    const container = document.querySelector('.profile-picture-container');
    if (container) container.classList.add('camera-active');

    const status = document.getElementById('cameraStatus');
    if (status) status.textContent = 'Camera active - photo will be taken in 3 seconds';

    setTimeout(() => { if (cameraStream) window.capturePhoto(); }, 3000);
  } catch (err) {
    console.error('Camera error:', err);
    const status = document.getElementById('cameraStatus');
    if (status) status.textContent = 'Failed to access camera: ' + err.message;
  }
};

window.capturePhoto = function () {
  const video = document.getElementById('cameraFeed');
  const canvas = document.getElementById('photoCanvas');
  if (!video || !canvas) return;

  const context = canvas.getContext('2d');
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  capturedPhoto = canvas.toDataURL('image/jpeg');
  const preview = document.getElementById('profilePreview');
  if (preview) preview.src = capturedPhoto;

  stopCamera();
  const container = document.querySelector('.profile-picture-container');
  if (container) container.classList.remove('camera-active');

  const status = document.getElementById('cameraStatus');
  if (status) status.textContent = 'Photo captured successfully!';
};

window.setDefaultProfile = function () {
  stopCamera();
  const preview = document.getElementById('profilePreview');
  if (preview) {
    preview.src = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='120' height='120' viewBox='0 0 24 24' fill='%23e0e0e0'%3E%3Ccircle cx='12' cy='8' r='4'/%3E%3Cpath d='M12 14c-4 0-6 2-6 4h12c0-2-2-4-6-4z'/%3E%3C/svg%3E";
  }
  capturedPhoto = null;
  const status = document.getElementById('cameraStatus');
  if (status) status.textContent = 'Using default profile picture';
};

// Close modals when clicking outside
window.onclick = function (event) {
  const adminModal = document.getElementById('adminModal');
  const signupModal = document.getElementById('signupModal');
  if (event.target === adminModal) window.closeAdminModal();
  if (event.target === signupModal) window.closeSignupModal();
};

// ─── DOMContentLoaded ────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded', async () => {
  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js');
  }

  // Initialize IndexedDB
  await LocalDB.open();

  // Initialize scanner detection
  Scanner.init();

  // Set up global scan handler
  window.onScanDetected = (barcode) => handleSuccessfulScan(barcode);

  // Listen for scanner status changes
  document.addEventListener('scannerStatusChange', (event) => {
    updateScannerUI(event.detail.connected);
  });

  // Initial scanner UI state
  updateScannerUI(false);

  // Scan area click
  const scanArea = document.getElementById('scanArea');
  if (scanArea) {
    scanArea.addEventListener('click', () => {
      const status = Scanner.getConnectionStatus();
      if (status.connected) {
        playReadySound();
      }
    });
  }

  // ── College → Program dropdown ──────────────────────────────────────────
  const collegeSelect = document.getElementById('college');
  if (collegeSelect) {
    collegeSelect.addEventListener('change', handleCollegeChange);
  }

  // ── Signup form submission ───────────────────────────────────────────────
  const signupForm = document.getElementById('signupForm');
  if (signupForm) {
    signupForm.addEventListener('submit', async function (e) {
      e.preventDefault();

      if (!document.getElementById('terms').checked) {
        alert('Please agree to the Terms and Conditions');
        return;
      }

      const programSelect = document.getElementById('program');
      if (!programSelect.value) {
        alert('Please select your program');
        return;
      }

      const selectedProgram = programSelect.options[programSelect.selectedIndex];
      const programLabel = selectedProgram ? selectedProgram.text : programSelect.value;

      const formData = {
        studentId: document.getElementById('student-id').value,
        firstName: document.getElementById('first-name').value,
        middleName: document.getElementById('middle-name').value,
        lastName: document.getElementById('last-name').value,
        suffix: document.getElementById('suffix').value,
        college: document.getElementById('college').value,
        program: programLabel,
        programCode: programSelect.value,
        yearLevel: document.getElementById('year-level').value,
        profilePhoto: capturedPhoto || 'default',
        timestamp: new Date().toISOString()
      };

      try {
        await LocalDB.saveStudent(formData);
        console.log('Student registered:', formData);

        document.querySelector('.info-block .info-value').textContent =
          `${formData.lastName}, ${formData.firstName} ${formData.middleName || ''}`;
        document.querySelectorAll('.info-block .info-value')[1].textContent =
          `${formData.college} - ${formData.program} (Year ${formData.yearLevel || 'N/A'})`;
        document.querySelector('.status-badge').textContent = 'Registered';
        document.querySelector('.status-badge').style.background = 'rgba(46, 204, 113, 0.3)';
        document.querySelector('.status-badge').style.color = 'white';

        // Show the captured photo in the sidebar avatar
        const sidebarAvatar = document.getElementById('sidebarAvatar');
        if (sidebarAvatar && capturedPhoto) {
          sidebarAvatar.src = capturedPhoto;
          sidebarAvatar.style.objectFit = 'cover';
        }

        alert('Student registered successfully!');
        window.closeSignupModal();
      } catch (error) {
        console.error('Registration error:', error);
        alert('Failed to register student. Please try again.');
      }
    });
  }

  // ── Admin form submission ────────────────────────────────────────────────
  const adminForm = document.getElementById('adminForm');
  if (adminForm) {
    adminForm.addEventListener('submit', (e) => {
      e.preventDefault();
      alert('Admin login functionality to be implemented');
      window.closeAdminModal();
    });
  }

  // Handle sign out
  window.handleSignOut = () => {
    resetScannerUI();
  };
});