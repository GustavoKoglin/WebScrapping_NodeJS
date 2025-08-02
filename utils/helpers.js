const delay = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

const isValidUrl = (string) => {
  if (typeof string !== 'string' || string.length === 0) {
    return false;
  }
  
  try {
    new URL(string);
    return true;
  } catch (error) {
    // Log the error for debugging purposes while still returning false
    if (error instanceof TypeError) {
      // Expected TypeError for invalid URLs - this is normal behavior
      return false;
    }
    // Re-throw unexpected errors
    throw error;
  }
};

const sanitizeFilename = (filename) => {
  return filename.replace(/[^a-z0-9]/gi, '_').toLowerCase();
};

const generateApiKey = () => {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let result = '';
  for (let i = 0; i < 32; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
};

const formatBytes = (bytes, decimals = 2) => {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];
  
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
};

const parseUserAgent = (userAgent) => {
  const browser = userAgent.match(/(chrome|firefox|safari|edge|opera)/i)?.[1] || 'unknown';
  const version = userAgent.match(/version\/[\d.]+/i)?.[0] || '';
  const os = userAgent.match(/(windows|mac|linux|android|ios)/i)?.[1] || 'unknown';
  
  return { browser, version, os };
};

const asyncHandler = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = {
  delay,
  isValidUrl,
  sanitizeFilename,
  generateApiKey,
  formatBytes,
  parseUserAgent,
  asyncHandler
};
