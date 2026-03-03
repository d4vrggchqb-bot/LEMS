// USB Scanner Detection Test
const USBScannerTest = (() => {
  async function testScannerConnection() {
    if (!navigator.usb) {
      console.log('WebUSB API not supported');
      return false;
    }

    try {
      // Request permission to access USB devices
      const devices = await navigator.usb.getDevices();

      // Common barcode scanner vendor IDs (simplified list)
      const scannerVendors = [
        0x05f9, // Honeywell
        0x0c2e, // Zebra
        0x067b, // Prolific (some scanners)
        0x1a86, // QinHeng (some Chinese scanners)
        0x08ff, // AuthenTec (some fingerprint scanners)
        0x03f0, // HP
        0x04b3, // IBM
        0x05e0, // Symbol Technologies
        0x06da, // Phoenix Gold
        0x0764  // CyberNet
      ];

      for (const device of devices) {
        if (scannerVendors.includes(device.vendorId)) {
          console.log('Potential scanner found:', device);
          return true;
        }

        // Check product name if available
        if (device.productName) {
          const name = device.productName.toLowerCase();
          if (name.includes('scanner') ||
            name.includes('barcode') ||
            name.includes('honeywell') ||
            name.includes('zebra')) {
            return true;
          }
        }
      }

      return false;
    } catch (error) {
      console.log('USB test failed:', error);
      return false;
    }
  }

  return {
    testScannerConnection
  };
})();