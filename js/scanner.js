// Scanner module for barcode scanner detection and handling
const Scanner = (() => {
  let scannerInputBuffer = '';
  let scannerTimeout = null;
  let isScannerConnected = false;
  let listenersAttached = false;
  let manualOverride = false; // For testing purposes
  let lastScanTime = 0;

  const SCANNER_TIMEOUT = 50; // Time to wait between keystrokes (ms)
  const MIN_SCAN_LENGTH = 4; // Minimum barcode length
  const SCAN_COOLDOWN = 2000; // Minimum time between scans (ms)

  // Track keypress statistics to distinguish scanner from keyboard
  let keypressTimestamps = [];
  let potentialScannerBuffer = '';
  let confirmationCount = 0;
  const REQUIRED_CONFIRMATIONS = 3; // Number of scanner-like inputs to confirm

  // Initialize scanner detection
  function init(onScanDetected) {
    if (listenersAttached) return;

    // Reset state
    keypressTimestamps = [];
    potentialScannerBuffer = '';
    confirmationCount = 0;
    isScannerConnected = false;
    manualOverride = false;

    // Listen for keypress events globally
    document.addEventListener('keypress', handleKeyPress);

    // Listen for Enter key which often signifies end of scan
    document.addEventListener('keydown', handleKeyDown);

    listenersAttached = true;

    // Don't auto-detect on init - wait for actual scanner input
    console.log('Scanner listener initialized - waiting for scanner input');
  }

  function handleKeyPress(event) {
    // Ignore if typing in any input field
    if (event.target.tagName === 'INPUT' ||
      event.target.tagName === 'TEXTAREA' ||
      event.target.tagName === 'SELECT') {
      return;
    }

    const currentTime = performance.now();

    // Store timestamp for analysis
    keypressTimestamps.push(currentTime);

    // Keep only last 10 timestamps
    if (keypressTimestamps.length > 10) {
      keypressTimestamps.shift();
    }

    // Add to potential scanner buffer
    potentialScannerBuffer += event.key;

    // Analyze typing pattern
    analyzeTypingPattern(currentTime);

    // If we've confirmed it's a scanner, process the input
    if (isScannerConnected) {
      processScannerInput(event.key, currentTime);
    }
  }

  function analyzeTypingPattern(currentTime) {
    // Need at least 3 keypresses to analyze pattern
    if (keypressTimestamps.length < 3) return;

    // Calculate average time between keystrokes
    let totalInterval = 0;
    for (let i = 1; i < keypressTimestamps.length; i++) {
      totalInterval += keypressTimestamps[i] - keypressTimestamps[i - 1];
    }
    const avgInterval = totalInterval / (keypressTimestamps.length - 1);

    // Barcode scanners typically have very consistent, fast intervals (< 30ms)
    const isScannerLike = avgInterval < 30 &&
      keypressTimestamps.length >= 3 &&
      potentialScannerBuffer.length >= 3;

    if (isScannerLike) {
      confirmationCount++;

      // Require multiple confirmations before declaring it's a scanner
      if (confirmationCount >= REQUIRED_CONFIRMATIONS && !isScannerConnected) {
        console.log('Barcode scanner detected!');
        isScannerConnected = true;
        manualOverride = false;

        // Clear the buffer and start fresh
        scannerInputBuffer = potentialScannerBuffer;
        potentialScannerBuffer = '';

        // Dispatch event for UI update
        dispatchScannerEvent('connected');
      }
    } else {
      // Reset if pattern is human-like (slow typing)
      if (avgInterval > 100) {
        confirmationCount = 0;
        potentialScannerBuffer = '';
        keypressTimestamps = [];
      }
    }
  }

  function processScannerInput(key, timestamp) {
    // Clear previous timeout
    if (scannerTimeout) {
      clearTimeout(scannerTimeout);
    }

    // Add to main buffer
    scannerInputBuffer += key;

    // Set timeout to process the complete scan
    scannerTimeout = setTimeout(() => {
      if (scannerInputBuffer.length >= MIN_SCAN_LENGTH) {
        // Check cooldown to prevent duplicate scans
        const now = Date.now();
        if (now - lastScanTime > SCAN_COOLDOWN) {
          lastScanTime = now;

          // This is a confirmed barcode scan
          console.log('Scan detected:', scannerInputBuffer);

          // Trigger callback
          if (window.onScanDetected) {
            window.onScanDetected(scannerInputBuffer);
          }

          // Play success sound
          playScanSound();
        }
      }

      // Clear buffer after processing
      scannerInputBuffer = '';
    }, SCANNER_TIMEOUT);
  }

  function handleKeyDown(event) {
    // Check if it's the Enter key and we have a scanner connected
    if (event.key === 'Enter' && isScannerConnected && scannerInputBuffer.length > 0) {
      event.preventDefault(); // Prevent form submission

      if (scannerTimeout) {
        clearTimeout(scannerTimeout);
      }

      // Process the scan immediately
      const now = Date.now();
      if (now - lastScanTime > SCAN_COOLDOWN) {
        lastScanTime = now;

        console.log('Scan detected (Enter key):', scannerInputBuffer);

        if (window.onScanDetected) {
          window.onScanDetected(scannerInputBuffer);
        }

        playScanSound();
      }

      scannerInputBuffer = '';
    }

    // Ignore modifier keys
    if (event.key === 'Shift' || event.key === 'Control' || event.key === 'Alt' || event.key === 'Meta') {
      return;
    }
  }

  // Dispatch custom event for UI updates
  function dispatchScannerEvent(status) {
    const event = new CustomEvent('scannerStatusChange', {
      detail: { connected: status === 'connected' }
    });
    document.dispatchEvent(event);
  }

  // Play a subtle sound when scan is detected
  function playScanSound() {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();

      // Only play if user has interacted with the page
      if (audioContext.state === 'suspended') {
        audioContext.resume();
        return;
      }

      const oscillator = audioContext.createOscillator();
      const gainNode = audioContext.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(audioContext.destination);

      // Short beep
      oscillator.frequency.value = 880;
      gainNode.gain.value = 0.1;

      oscillator.start();
      oscillator.stop(audioContext.currentTime + 0.05);
    } catch (e) {
      // Silently fail if audio not supported
    }
  }

  // Get scanner connection status
  function getConnectionStatus() {
    return {
      connected: isScannerConnected,
      message: isScannerConnected ?
        'Scanner connected and ready' :
        'No barcode scanner detected',
      manualOverride: manualOverride
    };
  }

  // Manually set scanner connection (for testing)
  function setScannerConnected(status) {
    isScannerConnected = status;
    manualOverride = status;

    if (status) {
      confirmationCount = REQUIRED_CONFIRMATIONS;
      console.log('Scanner manually enabled');
    } else {
      confirmationCount = 0;
      potentialScannerBuffer = '';
      keypressTimestamps = [];
      console.log('Scanner manually disabled');
    }

    dispatchScannerEvent(status ? 'connected' : 'disconnected');
  }

  // Reset scanner detection
  function reset() {
    scannerInputBuffer = '';
    potentialScannerBuffer = '';
    keypressTimestamps = [];
    confirmationCount = 0;
    lastScanTime = 0;

    if (scannerTimeout) {
      clearTimeout(scannerTimeout);
    }

    // Don't reset connection status if manually overridden
    if (!manualOverride) {
      isScannerConnected = false;
    }
  }

  // Clean up event listeners
  function destroy() {
    document.removeEventListener('keypress', handleKeyPress);
    document.removeEventListener('keydown', handleKeyDown);
    listenersAttached = false;
    reset();
  }

  return {
    init,
    getConnectionStatus,
    setScannerConnected,
    reset,
    destroy
  };
})();