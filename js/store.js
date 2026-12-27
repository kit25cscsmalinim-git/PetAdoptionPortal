/* ============================================================
   PawBridge — Client-Side Repository / Data Store
   Persists pets, adoption requests, timelines, and favorites in localStorage
   ============================================================ */
(function (global) {
  'use strict';

  const STORAGE_KEY = 'pawbridge_portal_v1';

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function defaultState() {
    return {
      pets: clone(global.PawData.SEED_PETS),
      requests: clone(global.PawData.SEED_REQUESTS),
      favorites: ['pet-daisy', 'pet-milo'],
      lastSeq: 1044
    };
  }

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        const seed = defaultState();
        saveState(seed);
        return seed;
      }
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed.pets) || !Array.isArray(parsed.requests)) {
        throw new Error('Invalid state shape');
      }
      if (!Array.isArray(parsed.favorites)) parsed.favorites = [];
      if (typeof parsed.lastSeq !== 'number') parsed.lastSeq = 1050;
      return parsed;
    } catch (_) {
      const seed = defaultState();
      saveState(seed);
      return seed;
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      return true;
    } catch (err) {
      global.PawUtils.toast(
        'Browser storage is full — try using a smaller photo.',
        'error'
      );
      return false;
    }
  }

  let state = loadState();

  function getPets() {
    return state.pets.slice();
  }

  function getPetById(id) {
    return state.pets.find((p) => p.id === id) || null;
  }

  function addPet(petData) {
    const id = 'pet-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
    const pet = {
      ...petData,
      id,
      createdAt: new Date().toISOString()
    };
    state.pets.unshift(pet);
    saveState(state);
    return pet;
  }

  function updatePet(id, patch) {
    const idx = state.pets.findIndex((p) => p.id === id);
    if (idx === -1) return null;
    state.pets[idx] = { ...state.pets[idx], ...patch, id };
    saveState(state);
    return state.pets[idx];
  }

  function deletePet(id) {
    const before = state.pets.length;
    state.pets = state.pets.filter((p) => p.id !== id);
    state.favorites = state.favorites.filter((fid) => fid !== id);
    // Keep historical request records readable by flagging petSnapshot if needed
    saveState(state);
    return state.pets.length < before;
  }

  function getFavorites() {
    return new Set(state.favorites);
  }

  function isFavorite(petId) {
    return state.favorites.includes(petId);
  }

  function toggleFavorite(petId) {
    const idx = state.favorites.indexOf(petId);
    let saved;
    if (idx === -1) {
      state.favorites.push(petId);
      saved = true;
    } else {
      state.favorites.splice(idx, 1);
      saved = false;
    }
    saveState(state);
    return saved;
  }

  function getRequests() {
    return state.requests.slice().sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
  }

  function getRequestById(id) {
    const target = String(id || '').trim().toUpperCase();
    return state.requests.find((r) => r.id.toUpperCase() === target) || null;
  }

  function findRequestsByQuery(query) {
    const q = String(query || '').trim().toLowerCase();
    if (!q) return [];
    return getRequests().filter(
      (r) =>
        r.id.toLowerCase() === q ||
        r.id.toLowerCase().includes(q) ||
        r.email.toLowerCase() === q ||
        r.email.toLowerCase().includes(q) ||
        r.applicantName.toLowerCase().includes(q)
    );
  }

  function getRequestCountForPet(petId) {
    return state.requests.filter((r) => r.petId === petId).length;
  }

  function hasDuplicateActiveRequest(petId, email) {
    const em = String(email || '').trim().toLowerCase();
    return state.requests.some(
      (r) =>
        r.petId === petId &&
        r.email.trim().toLowerCase() === em &&
        r.status !== 'Rejected' &&
        r.status !== 'Withdrawn'
    );
  }

  function createRequest(payload) {
    state.lastSeq = (state.lastSeq || 1044) + 1;
    const year = new Date().getFullYear();
    const id = `PAW-${year}-${state.lastSeq}`;
    const now = new Date().toISOString();
    const pet = getPetById(payload.petId);
    const req = {
      id,
      petId: payload.petId,
      petNameSnapshot: pet ? pet.name : 'Pet',
      applicantName: payload.applicantName.trim(),
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      city: payload.city.trim(),
      housingType: payload.housingType,
      hasYard: Boolean(payload.hasYard),
      householdSize: payload.householdSize.trim(),
      otherPets: payload.otherPets.trim() || 'None',
      experience: payload.experience.trim(),
      schedule: payload.schedule.trim(),
      reason: payload.reason.trim(),
      status: 'Submitted',
      meetGreetDate: '',
      submittedAt: now,
      updatedAt: now,
      history: [
        {
          status: 'Submitted',
          timestamp: now,
          actor: 'Applicant',
          note: 'Adoption request submitted successfully. Waiting for coordinator review.'
        }
      ]
    };
    state.requests.unshift(req);
    saveState(state);
    return req;
  }

  function transitionRequestStatus(requestId, newStatus, note, actor = 'Shelter Coordinator', meetGreetDate) {
    const req = getRequestById(requestId);
    if (!req) return null;
    const now = new Date().toISOString();
    req.status = newStatus;
    req.updatedAt = now;
    if (meetGreetDate !== undefined) {
      req.meetGreetDate = meetGreetDate;
    }
    const defaultNotes = {
      Submitted: 'Request received.',
      'Under Review': 'Application is now being reviewed by a shelter coordinator.',
      'Meet & Greet': meetGreetDate
        ? `Meet & Greet scheduled for ${global.PawUtils.formatDateTime(meetGreetDate)}.`
        : 'Shortlisted for a Meet & Greet session.',
      Approved: 'Application approved! Shelter team will coordinate handover.',
      Adopted: 'Adoption completed! Welcome home.',
      Rejected: 'Application was declined after review.',
      Withdrawn: 'Application withdrawn by the applicant.'
    };
    req.history.push({
      status: newStatus,
      timestamp: now,
      actor,
      note: String(note || '').trim() || defaultNotes[newStatus] || `Status updated to ${newStatus}.`
    });

    // Automatically synchronize pet listing availability for smooth UX
    const pet = getPetById(req.petId);
    if (pet) {
      if (newStatus === 'Adopted') {
        pet.status = 'Adopted';
      } else if (newStatus === 'Approved' || newStatus === 'Meet & Greet') {
        if (pet.status !== 'Adopted') pet.status = 'Pending';
      } else if (newStatus === 'Rejected' || newStatus === 'Withdrawn') {
        const hasOtherActive = state.requests.some(
          (r) =>
            r.id !== req.id &&
            r.petId === pet.id &&
            (r.status === 'Approved' || r.status === 'Meet & Greet')
        );
        if (!hasOtherActive && pet.status === 'Pending') {
          pet.status = 'Available';
        }
      }
    }

    saveState(state);
    return req;
  }

  function addRequestNote(requestId, note, actor = 'Applicant') {
    const req = getRequestById(requestId);
    if (!req || !String(note || '').trim()) return null;
    const now = new Date().toISOString();
    req.updatedAt = now;
    req.history.push({
      status: req.status,
      timestamp: now,
      actor,
      note: note.trim()
    });
    saveState(state);
    return req;
  }

  function getStats() {
    const pets = state.pets;
    const reqs = state.requests;
    const available = pets.filter((p) => p.status === 'Available').length;
    const adoptedPets = pets.filter((p) => p.status === 'Adopted').length;
    const pendingReqs = reqs.filter((r) =>
      ['Submitted', 'Under Review', 'Meet & Greet', 'Approved'].includes(r.status)
    ).length;
    const completedReqs = reqs.filter((r) => r.status === 'Adopted').length;
    const totalDecided = reqs.filter((r) =>
      ['Approved', 'Adopted', 'Rejected'].includes(r.status)
    ).length;
    const approvalRate = totalDecided
      ? Math.round(
          (reqs.filter((r) => ['Approved', 'Adopted'].includes(r.status)).length / totalDecided) * 100
        )
      : 0;
    return {
      totalPets: pets.length,
      availablePets: available,
      pendingPets: pets.filter((p) => p.status === 'Pending').length,
      adoptedPets,
      totalRequests: reqs.length,
      activeRequests: pendingReqs,
      completedRequests: completedReqs,
      approvalRate
    };
  }

  function exportJson() {
    return JSON.stringify(
      {
        app: 'PawBridge',
        version: 1,
        exportedAt: new Date().toISOString(),
        data: state
      },
      null,
      2
    );
  }

  function importJson(rawText) {
    const parsed = JSON.parse(rawText);
    const next = parsed.data && Array.isArray(parsed.data.pets) ? parsed.data : parsed;
    if (!Array.isArray(next.pets) || !Array.isArray(next.requests)) {
      throw new Error('Backup file must include pets and requests arrays.');
    }
    state = {
      pets: next.pets,
      requests: next.requests,
      favorites: Array.isArray(next.favorites) ? next.favorites : [],
      lastSeq: typeof next.lastSeq === 'number' ? next.lastSeq : 1050
    };
    saveState(state);
    return state;
  }

  function resetToSeed() {
    state = defaultState();
    saveState(state);
    return state;
  }

  global.PawStore = {
    getPets,
    getPetById,
    addPet,
    updatePet,
    deletePet,
    getFavorites,
    isFavorite,
    toggleFavorite,
    getRequests,
    getRequestById,
    findRequestsByQuery,
    getRequestCountForPet,
    hasDuplicateActiveRequest,
    createRequest,
    transitionRequestStatus,
    addRequestNote,
    getStats,
    exportJson,
    importJson,
    resetToSeed
  };
})(window);
