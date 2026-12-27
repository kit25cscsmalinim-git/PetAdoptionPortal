/* ============================================================
   PawBridge — Utility Helpers
   XSS-safe escaping, formatting, image compression, CSV/toast helpers
   ============================================================ */
(function (global) {
  'use strict';

  function escapeHtml(str) {
    if (str === null || str === undefined) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatFee(fee) {
    const n = Number(fee) || 0;
    if (n <= 0) return 'Free';
    return '₹' + n.toLocaleString('en-IN');
  }

  function formatAge(value, unit) {
    const v = Number(value) || 0;
    const u = unit === 'months' ? 'mo' : 'yr';
    if (unit === 'months') {
      return v === 1 ? '1 month' : `${v} months`;
    }
    return v === 1 ? '1 year' : `${v} years`;
  }

  function ageInMonths(pet) {
    const v = Number(pet.ageValue) || 0;
    return pet.ageUnit === 'months' ? v : v * 12;
  }

  function getAgeGroup(pet) {
    const months = ageInMonths(pet);
    if (months < 12) return 'baby';
    if (months <= 24) return 'young';
    if (months <= 72) return 'adult';
    return 'senior';
  }

  function formatDate(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  }

  function formatDateTime(isoStr) {
    if (!isoStr) return '—';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return isoStr;
    return d.toLocaleString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  function statusClass(status) {
    const key = String(status || '').toLowerCase().replace(/[^a-z0-9]+/g, '-');
    if (key === 'meet-greet') return 'status-meet-greet';
    return 'status-' + key;
  }

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
  }

  function sanitizeImageUrl(url) {
    const trimmed = String(url || '').trim();
    if (!trimmed) return '';
    if (/^(assets\/|data:image\/|https?:\/\/)/i.test(trimmed)) return trimmed;
    return '';
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(() => true).catch(() => fallbackCopy(text));
    }
    return Promise.resolve(fallbackCopy(text));
  }

  function fallbackCopy(text) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (_) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }

  function toast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translateY(8px)';
      el.style.transition = 'all 200ms ease';
      setTimeout(() => el.remove(), 220);
    }, 3400);
  }

  /**
   * Compresses an uploaded image file to a compact JPEG data URL
   * so user-uploaded pet photos persist cleanly inside localStorage.
   */
  function compressImageFile(file, maxWidth = 900, quality = 0.8) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        reject(new Error('Please choose a valid image file (PNG, JPG, or WebP).'));
        return;
      }
      const reader = new FileReader();
      reader.onerror = () => reject(new Error('Could not read the selected image.'));
      reader.onload = () => {
        const img = new Image();
        img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
        img.onload = () => {
          let w = img.width;
          let h = img.height;
          if (w > maxWidth) {
            h = Math.round((h * maxWidth) / w);
            w = maxWidth;
          }
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, w, h);
          try {
            const dataUrl = canvas.toDataURL('image/jpeg', quality);
            resolve(dataUrl);
          } catch (err) {
            reject(err);
          }
        };
        img.src = reader.result;
      };
      reader.readAsDataURL(file);
    });
  }

  function downloadFile(filename, content, mimeType) {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 500);
  }

  function csvCell(val) {
    const s = String(val ?? '').replace(/"/g, '""');
    return `"${s}"`;
  }

  global.PawUtils = {
    escapeHtml,
    formatFee,
    formatAge,
    ageInMonths,
    getAgeGroup,
    formatDate,
    formatDateTime,
    statusClass,
    isValidEmail,
    sanitizeImageUrl,
    copyText,
    toast,
    compressImageFile,
    downloadFile,
    csvCell
  };
})(window);
