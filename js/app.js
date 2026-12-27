/* ============================================================
   PawBridge — Main Application Controller
   Connects SPA navigation, multi-facet filtering, listing studio,
   2-step adoption wizard, live request tracker, and shelter desk.
   ============================================================ */
(function () {
  'use strict';

  const Store = window.PawStore;
  const Render = window.PawRender;
  const U = window.PawUtils;
  const Data = window.PawData;

  /* ---------- Application State ---------- */
  const appState = {
    view: 'adopt',
    filters: {
      search: '',
      species: 'All',
      location: 'All',
      ageGroup: 'All',
      gender: 'All',
      size: 'All',
      status: 'All',
      maxFee: 5000,
      vaccinated: false,
      neutered: false,
      goodWithKids: false,
      goodWithPets: false,
      houseTrained: false,
      savedOnly: false,
      sort: 'newest'
    },
    editingPetId: null,
    selectedPhoto: Data.SAMPLE_IMAGES[0].src,
    selectedRequestId: 'PAW-2026-1042',
    trackStatusFilter: 'All',
    deskTab: 'requests',
    adoptWizard: {
      petId: null,
      step: 1,
      draft: {}
    }
  };

  let confirmCallback = null;

  /* ---------- DOM Helpers ---------- */
  const $ = (id) => document.getElementById(id);
  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  /* ---------- Navigation ---------- */
  function navigate(viewName, { scroll = true } = {}) {
    if (!['adopt', 'publish', 'track', 'shelter'].includes(viewName)) {
      viewName = 'adopt';
    }
    appState.view = viewName;

    qsa('.view').forEach((v) => v.classList.toggle('is-active', v.id === `view-${viewName}`));
    qsa('[data-nav]').forEach((btn) => {
      if (btn.classList.contains('nav-btn') || btn.classList.contains('mobile-nav-btn')) {
        btn.classList.toggle('is-active', btn.dataset.nav === viewName);
      }
    });

    const mobileNav = $('mobileNav');
    if (mobileNav && !mobileNav.hidden) {
      mobileNav.hidden = true;
      $('mobileMenuBtn').setAttribute('aria-expanded', 'false');
    }

    if (viewName === 'adopt') renderAdoptView();
    if (viewName === 'publish') renderPublishExtras();
    if (viewName === 'track') renderTrackView();
    if (viewName === 'shelter') renderShelterView();

    updateHeaderBadges();
    if (scroll) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function updateHeaderBadges() {
    const favCount = Store.getFavorites().size;
    $('headerSavedCount').textContent = favCount;
    $('headerSavedBtn').classList.toggle('is-active', appState.filters.savedOnly);

    const stats = Store.getStats();
    const pendingBadge = $('navPendingBadge');
    const actionNeeded = Store.getRequests().filter((r) =>
      ['Submitted', 'Under Review'].includes(r.status)
    ).length;
    pendingBadge.textContent = actionNeeded;
    pendingBadge.hidden = actionNeeded === 0;

    $('statAvailable').textContent = stats.availablePets;
    $('statRequests').textContent = stats.activeRequests;
    $('statAdopted').textContent = stats.completedRequests;
  }

  /* ---------- Modals & Confirm ---------- */
  function openModal(id) {
    const el = $(id);
    if (!el) return;
    el.hidden = false;
    document.body.style.overflow = 'hidden';
  }

  function closeModal(id) {
    const el = $(id);
    if (!el) return;
    el.hidden = true;
    const anyOpen = qsa('.modal-backdrop').some((m) => !m.hidden);
    if (!anyOpen) document.body.style.overflow = '';
  }

  function openConfirm({ title, message, okText = 'Confirm', danger = false, onConfirm }) {
    $('confirmTitle').textContent = title;
    $('confirmMessage').textContent = message;
    const okBtn = $('confirmOkBtn');
    okBtn.textContent = okText;
    okBtn.className = danger ? 'btn btn-danger-outline' : 'btn btn-primary';
    confirmCallback = onConfirm;
    openModal('confirmModal');
  }

  /* ---------- View 1: Adopt & Filter ---------- */
  function populateLocationFilter() {
    const select = $('filterLocation');
    const current = appState.filters.location;
    const cities = Array.from(new Set(Store.getPets().map((p) => p.location).filter(Boolean))).sort();
    select.innerHTML =
      '<option value="All">All locations</option>' +
      cities.map((c) => `<option value="${U.escapeHtml(c)}">${U.escapeHtml(c)}</option>`).join('');
    select.value = cities.includes(current) ? current : 'All';
    appState.filters.location = select.value;
  }

  function getFilteredPets() {
    const f = appState.filters;
    const favs = Store.getFavorites();
    const q = f.search.trim().toLowerCase();

    let list = Store.getPets().filter((p) => {
      if (f.savedOnly && !favs.has(p.id)) return false;
      if (f.species !== 'All' && p.species !== f.species) return false;
      if (f.location !== 'All' && p.location !== f.location) return false;
      if (f.ageGroup !== 'All' && U.getAgeGroup(p) !== f.ageGroup) return false;
      if (f.gender !== 'All' && p.gender !== f.gender) return false;
      if (f.size !== 'All' && p.size !== f.size) return false;
      if (f.status !== 'All' && p.status !== f.status) return false;
      if (f.maxFee < 5000 && Number(p.fee || 0) > f.maxFee) return false;
      if (f.vaccinated && !p.vaccinated) return false;
      if (f.neutered && !p.neutered) return false;
      if (f.goodWithKids && !p.goodWithKids) return false;
      if (f.goodWithPets && !p.goodWithPets) return false;
      if (f.houseTrained && !p.houseTrained) return false;
      if (q) {
        const hay = [
          p.name,
          p.breed,
          p.species,
          p.location,
          p.color,
          p.shelterName,
          ...(p.traits || [])
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    list.sort((a, b) => {
      switch (f.sort) {
        case 'age-asc':
          return U.ageInMonths(a) - U.ageInMonths(b);
        case 'age-desc':
          return U.ageInMonths(b) - U.ageInMonths(a);
        case 'fee-asc':
          return (Number(a.fee) || 0) - (Number(b.fee) || 0);
        case 'fee-desc':
          return (Number(b.fee) || 0) - (Number(a.fee) || 0);
        case 'name-asc':
          return String(a.name).localeCompare(String(b.name));
        case 'newest':
        default:
          return new Date(b.createdAt) - new Date(a.createdAt);
      }
    });

    return list;
  }

  function renderActiveFilterChips() {
    const f = appState.filters;
    const chips = [];
    const add = (label, key) =>
      chips.push(
        `<span class="filter-chip">${U.escapeHtml(label)} <button type="button" data-clear-filter="${key}" aria-label="Remove ${U.escapeHtml(label)}">&times;</button></span>`
      );

    if (f.search) add(`"${f.search}"`, 'search');
    if (f.species !== 'All') add(f.species, 'species');
    if (f.location !== 'All') add(f.location, 'location');
    if (f.ageGroup !== 'All') add(`Age: ${f.ageGroup}`, 'ageGroup');
    if (f.gender !== 'All') add(f.gender, 'gender');
    if (f.size !== 'All') add(`Size: ${f.size}`, 'size');
    if (f.status !== 'All') add(f.status, 'status');
    if (f.maxFee < 5000) add(`Fee ≤ ₹${f.maxFee}`, 'maxFee');
    if (f.vaccinated) add('Vaccinated', 'vaccinated');
    if (f.neutered) add('Spayed/Neutered', 'neutered');
    if (f.goodWithKids) add('Good with Kids', 'goodWithKids');
    if (f.goodWithPets) add('Good with Pets', 'goodWithPets');
    if (f.houseTrained) add('House Trained', 'houseTrained');
    if (f.savedOnly) add('Saved Only', 'savedOnly');

    $('activeFilterChips').innerHTML = chips.join('');
  }

  function syncFilterControls() {
    const f = appState.filters;
    $('filterSearch').value = f.search;
    $('heroSearchInput').value = f.search;
    $('filterAge').value = f.ageGroup;
    $('filterGender').value = f.gender;
    $('filterSize').value = f.size;
    $('filterStatus').value = f.status;
    $('filterFee').value = f.maxFee;
    $('filterFeeValue').textContent = f.maxFee >= 5000 ? 'Any' : f.maxFee === 0 ? 'Free' : `≤ ₹${f.maxFee.toLocaleString('en-IN')}`;
    $('fltVaccinated').checked = f.vaccinated;
    $('fltNeutered').checked = f.neutered;
    $('fltKids').checked = f.goodWithKids;
    $('fltPets').checked = f.goodWithPets;
    $('fltHouseTrained').checked = f.houseTrained;
    $('sortSelect').value = f.sort;

    qsa('#speciesPills [data-species]').forEach((btn) => {
      btn.classList.toggle('is-active', !f.savedOnly && btn.dataset.species === f.species);
    });
    $('toolbarSavedPill').classList.toggle('is-active', f.savedOnly);
    $('headerSavedBtn').classList.toggle('is-active', f.savedOnly);
  }

  function resetAllFilters() {
    appState.filters = {
      search: '',
      species: 'All',
      location: 'All',
      ageGroup: 'All',
      gender: 'All',
      size: 'All',
      status: 'All',
      maxFee: 5000,
      vaccinated: false,
      neutered: false,
      goodWithKids: false,
      goodWithPets: false,
      houseTrained: false,
      savedOnly: false,
      sort: 'newest'
    };
    renderAdoptView();
  }

  function renderAdoptView() {
    populateLocationFilter();
    syncFilterControls();
    const pets = getFilteredPets();
    const favs = Store.getFavorites();

    $('resultsCount').innerHTML = `Showing <strong>${pets.length}</strong> ${pets.length === 1 ? 'pet' : 'pets'}${appState.filters.savedOnly ? ' in Saved' : ''}`;
    renderActiveFilterChips();

    const grid = $('petGrid');
    const empty = $('petEmptyState');
    if (pets.length === 0) {
      grid.innerHTML = '';
      empty.hidden = false;
    } else {
      empty.hidden = true;
      grid.innerHTML = pets.map((p) => Render.renderPetCard(p, { isSaved: favs.has(p.id) })).join('');
    }
    updateHeaderBadges();
  }

  function openPetDetail(petId) {
    const pet = Store.getPetById(petId);
    if (!pet) return;
    const all = Store.getPets();
    const similar = all
      .filter((p) => p.id !== pet.id)
      .sort((a, b) => Number(b.species === pet.species) - Number(a.species === pet.species))
      .slice(0, 3);
    $('petDetailContent').innerHTML = Render.renderPetDetailModal(
      pet,
      similar,
      Store.isFavorite(pet.id)
    );
    openModal('petDetailModal');
  }

  /* ---------- Adoption Request 2-Step Wizard ---------- */
  function openAdoptWizard(petId) {
    const pet = Store.getPetById(petId);
    if (!pet || pet.status === 'Adopted') return;
    closeModal('petDetailModal');
    appState.adoptWizard = {
      petId,
      step: 1,
      draft: {
        applicantName: '',
        email: '',
        phone: '',
        city: pet.location || '',
        housingType: 'Apartment (Own)',
        hasYard: false,
        householdSize: '2 adults',
        otherPets: 'None',
        experience: '',
        schedule: 'Hybrid / WFH',
        reason: ''
      }
    };
    renderAdoptWizard();
    openModal('adoptModal');
  }

  function renderAdoptWizard() {
    const w = appState.adoptWizard;
    const pet = Store.getPetById(w.petId);
    if (!pet) return;
    const d = w.draft;
    const wrap = $('adoptModalContent');

    if (w.step === 3 && w.submittedReq) {
      const r = w.submittedReq;
      wrap.innerHTML = `
        <div class="modal-pad">
          <div class="receipt-box">
            <div class="receipt-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>
            </div>
            <h2 id="adoptModalTitle" style="font-family:var(--font-display); font-size:28px;">Request Submitted!</h2>
            <p class="muted-text" style="max-width:420px; margin:8px auto 0; font-size:14.5px;">
              Your adoption application for <strong>${U.escapeHtml(pet.name)}</strong> has been sent to ${U.escapeHtml(pet.shelterName)}. Save your tracking code below to monitor live status updates.
            </p>
            <div class="receipt-code">
              <span>${U.escapeHtml(r.id)}</span>
              <button type="button" class="btn btn-outline btn-sm" data-action="copy-id" data-id="${U.escapeHtml(r.id)}">Copy</button>
            </div>
            <div class="receipt-actions">
              <button type="button" class="btn btn-primary" data-action="jump-track" data-id="${U.escapeHtml(r.id)}">Track Request Status</button>
              <button type="button" class="btn btn-outline" data-close-modal="adoptModal">Done</button>
            </div>
          </div>
        </div>
      `;
      return;
    }

    wrap.innerHTML = `
      <div class="modal-pad">
        <div class="modal-header-block">
          <span class="eyebrow" style="margin-bottom:6px;">Adoption Application</span>
          <h2 id="adoptModalTitle">Apply to Adopt ${U.escapeHtml(pet.name)}</h2>
          <p>${U.escapeHtml(pet.breed)} · ${U.escapeHtml(pet.location)} · Fee: ${U.formatFee(pet.fee)}</p>
        </div>

        <div class="wizard-steps">
          <div class="wiz-step ${w.step === 1 ? 'is-active' : 'is-done'}">1. Your Info &amp; Home</div>
          <div class="wiz-step ${w.step === 2 ? 'is-active' : ''}">2. Experience &amp; Story</div>
        </div>

        ${
          w.step === 1
            ? `
              <form id="adoptStep1Form" novalidate>
                <div class="form-grid-2">
                  <div class="field">
                    <label for="wizName">Full Name <span class="req">*</span></label>
                    <input id="wizName" class="input" value="${U.escapeHtml(d.applicantName)}" placeholder="e.g., Priya Nair" required />
                  </div>
                  <div class="field">
                    <label for="wizEmail">Email Address <span class="req">*</span></label>
                    <input id="wizEmail" type="email" class="input" value="${U.escapeHtml(d.email)}" placeholder="you@example.com" required />
                  </div>
                  <div class="field">
                    <label for="wizPhone">Phone Number <span class="req">*</span></label>
                    <input id="wizPhone" type="tel" class="input" value="${U.escapeHtml(d.phone)}" placeholder="+91 98765 43210" required />
                  </div>
                  <div class="field">
                    <label for="wizCity">City / Area <span class="req">*</span></label>
                    <input id="wizCity" class="input" value="${U.escapeHtml(d.city)}" placeholder="e.g., Bengaluru, KA" required />
                  </div>
                  <div class="field">
                    <label for="wizHousing">Living Situation</label>
                    <select id="wizHousing" class="input">
                      ${['Apartment (Own)', 'Apartment (Rent, Pet-Friendly)', 'Independent House', 'Duplex Villa']
                        .map((opt) => `<option value="${opt}" ${d.housingType === opt ? 'selected' : ''}>${opt}</option>`)
                        .join('')}
                    </select>
                  </div>
                  <div class="field">
                    <label for="wizHousehold">Household Members</label>
                    <input id="wizHousehold" class="input" value="${U.escapeHtml(d.householdSize)}" placeholder="e.g., 2 adults, 1 child" />
                  </div>
                </div>
                <label class="chip-check" style="margin-top:12px;">
                  <input type="checkbox" id="wizYard" ${d.hasYard ? 'checked' : ''} />
                  <span>We have a fenced yard / enclosed terrace</span>
                </label>
                <span class="field-error" id="wizError" style="margin-top:10px;"></span>
                <div style="display:flex; justify-content:flex-end; gap:10px; margin-top:16px;">
                  <button type="button" class="btn btn-outline" data-close-modal="adoptModal">Cancel</button>
                  <button type="submit" class="btn btn-primary">Continue to Step 2 →</button>
                </div>
              </form>`
            : `
              <form id="adoptStep2Form" novalidate>
                <div class="form-grid-2">
                  <div class="field">
                    <label for="wizOtherPets">Current Pets at Home</label>
                    <input id="wizOtherPets" class="input" value="${U.escapeHtml(d.otherPets)}" placeholder="None, or list species/age" />
                  </div>
                  <div class="field">
                    <label for="wizSchedule">Daily Schedule</label>
                    <input id="wizSchedule" class="input" value="${U.escapeHtml(d.schedule)}" placeholder="e.g., WFH 4 days/week" />
                  </div>
                </div>
                <div class="field" style="margin-top:14px;">
                  <label for="wizExperience">Prior Pet Experience</label>
                  <input id="wizExperience" class="input" value="${U.escapeHtml(d.experience)}" placeholder="First-time adopter, fostered before, etc." />
                </div>
                <div class="field" style="margin-top:14px;">
                  <label for="wizReason">Why would you be a great match for ${U.escapeHtml(pet.name)}? <span class="req">*</span></label>
                  <textarea id="wizReason" class="input textarea" rows="4" placeholder="Tell the foster team about your home, routine, and plans for caring for ${U.escapeHtml(pet.name)}..." required>${U.escapeHtml(d.reason)}</textarea>
                </div>
                <span class="field-error" id="wizError" style="margin-top:8px;"></span>
                <div style="display:flex; justify-content:space-between; gap:10px; margin-top:16px; flex-wrap:wrap;">
                  <button type="button" class="btn btn-outline" id="wizBackBtn">← Back</button>
                  <button type="submit" class="btn btn-primary">Submit Adoption Request</button>
                </div>
              </form>`
        }
      </div>
    `;

    if (w.step === 1) {
      $('adoptStep1Form').addEventListener('submit', (e) => {
        e.preventDefault();
        const name = $('wizName').value.trim();
        const email = $('wizEmail').value.trim();
        const phone = $('wizPhone').value.trim();
        const city = $('wizCity').value.trim();
        if (!name || !U.isValidEmail(email) || phone.length < 7 || !city) {
          $('wizError').textContent = 'Please provide your name, a valid email, phone number, and city.';
          return;
        }
        if (Store.hasDuplicateActiveRequest(w.petId, email)) {
          $('wizError').textContent = 'You already have an active adoption request for this pet with this email.';
          return;
        }
        Object.assign(d, {
          applicantName: name,
          email,
          phone,
          city,
          housingType: $('wizHousing').value,
          householdSize: $('wizHousehold').value.trim() || 'Not specified',
          hasYard: $('wizYard').checked
        });
        w.step = 2;
        renderAdoptWizard();
      });
    } else if (w.step === 2) {
      $('wizBackBtn').addEventListener('click', () => {
        d.otherPets = $('wizOtherPets').value;
        d.schedule = $('wizSchedule').value;
        d.experience = $('wizExperience').value;
        d.reason = $('wizReason').value;
        w.step = 1;
        renderAdoptWizard();
      });
      $('adoptStep2Form').addEventListener('submit', (e) => {
        e.preventDefault();
        const reason = $('wizReason').value.trim();
        if (reason.length < 20) {
          $('wizError').textContent = 'Please write at least 20 characters sharing why you are a great match.';
          return;
        }
        Object.assign(d, {
          otherPets: $('wizOtherPets').value.trim() || 'None',
          schedule: $('wizSchedule').value.trim() || 'Flexible',
          experience: $('wizExperience').value.trim() || 'First-time pet parent',
          reason
        });
        const created = Store.createRequest({ petId: w.petId, ...d });
        w.submittedReq = created;
        w.step = 3;
        appState.selectedRequestId = created.id;
        updateHeaderBadges();
        renderAdoptWizard();
        U.toast(`Application ${created.id} submitted!`, 'success');
      });
    }
  }

  /* ---------- View 2: Publish Pet Studio ---------- */
  function renderSampleThumbs() {
    $('sampleThumbs').innerHTML = Data.SAMPLE_IMAGES.map(
      (img) => `
      <button type="button" class="sample-thumb ${appState.selectedPhoto === img.src ? 'is-selected' : ''}" data-sample-src="${img.src}" title="${U.escapeHtml(img.label)}" aria-label="Choose ${U.escapeHtml(img.label)} photo">
        <img src="${img.src}" alt="${U.escapeHtml(img.label)}" />
      </button>`
    ).join('');
  }

  function readPublishDraft() {
    const rawTraits = $('pubTraits').value
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 5);
    const urlVal = $('pubPhotoUrl').value.trim();
    const photo = U.sanitizeImageUrl(urlVal) || appState.selectedPhoto || Data.SAMPLE_IMAGES[0].src;
    const gender = $('pubGender').value;
    return {
      name: $('pubName').value.trim(),
      species: $('pubSpecies').value,
      breed: $('pubBreed').value.trim(),
      ageValue: Math.max(1, Number($('pubAgeValue').value) || 1),
      ageUnit: $('pubAgeUnit').value,
      gender,
      isPair: gender === 'Pair',
      size: $('pubSize').value,
      color: $('pubColor').value.trim(),
      energy: $('pubEnergy').value,
      photo,
      location: $('pubLocation').value.trim(),
      fee: Math.max(0, Number($('pubFee').value) || 0),
      shelterName: $('pubShelter').value.trim(),
      shelterEmail: $('pubEmail').value.trim(),
      shelterPhone: $('pubPhone').value.trim(),
      status: $('pubStatus').value,
      vaccinated: $('pubVaccinated').checked,
      neutered: $('pubNeutered').checked,
      microchipped: $('pubMicrochipped').checked,
      goodWithKids: $('pubKids').checked,
      goodWithPets: $('pubPets').checked,
      houseTrained: $('pubHouseTrained').checked,
      urgent: $('pubUrgent').checked,
      traits: rawTraits,
      description: $('pubDescription').value.trim()
    };
  }

  function renderPublishExtras() {
    renderSampleThumbs();
    const draft = readPublishDraft();
    $('livePreviewCard').innerHTML = Render.renderPetCard(
      { ...draft, id: 'preview' },
      { isPreview: true }
    );
    $('pubDescCount').textContent = `${draft.description.length} / 800`;

    const checks = {
      name: draft.name.length >= 2 && draft.breed.length >= 2,
      photo: Boolean(draft.photo),
      contact: draft.location.length >= 2 && U.isValidEmail(draft.shelterEmail),
      story: draft.description.length >= 30
    };
    qsa('#pubChecklist li').forEach((li) => {
      li.classList.toggle('is-done', Boolean(checks[li.dataset.check]));
    });
  }

  function resetPublishForm() {
    appState.editingPetId = null;
    $('publishForm').reset();
    $('pubId').value = '';
    $('pubPhotoUrl').value = '';
    appState.selectedPhoto = Data.SAMPLE_IMAGES[0].src;
    $('editModeBanner').hidden = true;
    $('publishTitle').textContent = 'Publish a Pet Profile';
    $('publishSubmitBtn').textContent = 'Publish Pet Profile';
    clearPublishErrors();
    renderPublishExtras();
  }

  function clearPublishErrors() {
    ['errPubName', 'errPubBreed', 'errPubLocation', 'errPubShelter', 'errPubEmail', 'errPubDescription'].forEach(
      (id) => {
        $(id).textContent = '';
      }
    );
    qsa('#publishForm .is-invalid').forEach((el) => el.classList.remove('is-invalid'));
  }

  function startEditPet(petId) {
    const pet = Store.getPetById(petId);
    if (!pet) return;
    appState.editingPetId = pet.id;
    $('pubId').value = pet.id;
    $('pubName').value = pet.name;
    $('pubSpecies').value = pet.species;
    $('pubBreed').value = pet.breed;
    $('pubAgeValue').value = pet.ageValue;
    $('pubAgeUnit').value = pet.ageUnit;
    $('pubGender').value = pet.gender;
    $('pubSize').value = pet.size;
    $('pubColor').value = pet.color || '';
    $('pubEnergy').value = pet.energy || 'Moderate';
    $('pubLocation').value = pet.location;
    $('pubFee').value = pet.fee;
    $('pubShelter').value = pet.shelterName;
    $('pubEmail').value = pet.shelterEmail;
    $('pubPhone').value = pet.shelterPhone || '';
    $('pubStatus').value = pet.status;
    $('pubVaccinated').checked = Boolean(pet.vaccinated);
    $('pubNeutered').checked = Boolean(pet.neutered);
    $('pubMicrochipped').checked = Boolean(pet.microchipped);
    $('pubKids').checked = Boolean(pet.goodWithKids);
    $('pubPets').checked = Boolean(pet.goodWithPets);
    $('pubHouseTrained').checked = Boolean(pet.houseTrained);
    $('pubUrgent').checked = Boolean(pet.urgent);
    $('pubTraits').value = (pet.traits || []).join(', ');
    $('pubDescription').value = pet.description;

    if (Data.SAMPLE_IMAGES.some((s) => s.src === pet.photo)) {
      appState.selectedPhoto = pet.photo;
      $('pubPhotoUrl').value = '';
    } else {
      appState.selectedPhoto = pet.photo;
      $('pubPhotoUrl').value = pet.photo.startsWith('data:') ? '' : pet.photo;
    }

    $('editModeBanner').hidden = false;
    $('editBannerName').textContent = pet.name;
    $('publishTitle').textContent = `Edit ${pet.name}'s Profile`;
    $('publishSubmitBtn').textContent = 'Save Listing Changes';
    clearPublishErrors();
    navigate('publish');
  }

  function handlePublishSubmit(e) {
    e.preventDefault();
    clearPublishErrors();
    const d = readPublishDraft();
    let valid = true;

    const fail = (inputId, errId, msg) => {
      $(errId).textContent = msg;
      $(inputId).classList.add('is-invalid');
      valid = false;
    };

    if (d.name.length < 2) fail('pubName', 'errPubName', 'Enter the pet’s name.');
    if (d.breed.length < 2) fail('pubBreed', 'errPubBreed', 'Enter a breed or mix.');
    if (d.location.length < 2) fail('pubLocation', 'errPubLocation', 'Enter a city or area.');
    if (d.shelterName.length < 2) fail('pubShelter', 'errPubShelter', 'Enter a shelter or foster name.');
    if (!U.isValidEmail(d.shelterEmail)) fail('pubEmail', 'errPubEmail', 'Enter a valid contact email.');
    if (d.description.length < 30) fail('pubDescription', 'errPubDescription', 'Write at least 30 characters about this pet.');

    if (!valid) {
      U.toast('Please complete the highlighted required fields.', 'error');
      return;
    }

    if (appState.editingPetId) {
      Store.updatePet(appState.editingPetId, d);
      U.toast(`${d.name}'s listing was updated.`, 'success');
    } else {
      Store.addPet(d);
      U.toast(`${d.name} is now live on PawBridge!`, 'success');
    }
    resetPublishForm();
    appState.filters.species = 'All';
    appState.filters.savedOnly = false;
    navigate('adopt');
  }

  /* ---------- View 3: Request Tracker ---------- */
  function renderTrackView() {
    const reqs = Store.getRequests();
    const chipsWrap = $('demoTrackingChips');
    const featured = reqs.slice(0, 4);
    chipsWrap.innerHTML =
      '<span class="demo-label">Try sample requests:</span>' +
      featured
        .map(
          (r) =>
            `<button type="button" class="demo-chip" data-action="select-track" data-id="${U.escapeHtml(r.id)}">${U.escapeHtml(r.id)} · ${U.escapeHtml(r.status)}</button>`
        )
        .join('');

    let selected = Store.getRequestById(appState.selectedRequestId);
    if (!selected && reqs.length) {
      selected = reqs[0];
      appState.selectedRequestId = selected.id;
    }

    const resultArea = $('trackResultArea');
    if (selected) {
      const pet = Store.getPetById(selected.petId);
      resultArea.innerHTML = Render.renderTrackDetail(selected, pet);
      const noteForm = $('applicantNoteForm');
      if (noteForm) {
        noteForm.addEventListener('submit', (e) => {
          e.preventDefault();
          const txt = $('applicantNoteInput').value.trim();
          if (!txt) return;
          Store.addRequestNote(selected.id, txt, 'Applicant');
          U.toast('Your note was added to the request timeline.', 'success');
          renderTrackView();
        });
      }
    } else {
      resultArea.innerHTML = `
        <div class="empty-state" style="margin-bottom:24px;">
          <h3>No matching request found</h3>
          <p>Check your Tracking ID or email, or submit an adoption request from the listings page.</p>
        </div>`;
    }

    const filteredReqs =
      appState.trackStatusFilter === 'All'
        ? reqs
        : reqs.filter((r) => r.status === appState.trackStatusFilter);

    $('trackRequestsBody').innerHTML = filteredReqs.length
      ? filteredReqs
          .map((r) => {
            const pet = Store.getPetById(r.petId);
            const pName = pet ? pet.name : r.petNameSnapshot || 'Pet';
            const thumb = Render.safePhoto(pet ? pet.photo : '');
            return `
              <tr style="cursor:pointer;" data-action="select-track" data-id="${U.escapeHtml(r.id)}">
                <td><span class="mono-id">${U.escapeHtml(r.id)}</span></td>
                <td>
                  <div class="cell-pet">
                    <img class="cell-thumb" src="${U.escapeHtml(thumb)}" alt="${U.escapeHtml(pName)}" />
                    <div><strong>${U.escapeHtml(pName)}</strong><span class="cell-sub">${U.escapeHtml(pet ? pet.breed : 'Archived')}</span></div>
                  </div>
                </td>
                <td><strong>${U.escapeHtml(r.applicantName)}</strong><span class="cell-sub">${U.escapeHtml(r.email)}</span></td>
                <td>${U.escapeHtml(U.formatDate(r.submittedAt))}</td>
                <td><span class="status-badge ${U.statusClass(r.status)}">${U.escapeHtml(r.status)}</span></td>
                <td class="ta-right"><button type="button" class="btn btn-outline btn-sm" data-action="select-track" data-id="${U.escapeHtml(r.id)}">View</button></td>
              </tr>`;
          })
          .join('')
      : `<tr><td colspan="6" style="text-align:center; padding:28px; color:var(--ink-3);">No requests in this status yet.</td></tr>`;
  }

  /* ---------- View 4: Shelter Desk & Analytics ---------- */
  function renderShelterView() {
    const pets = Store.getPets();
    const reqs = Store.getRequests();
    const stats = Store.getStats();

    $('shelterKpis').innerHTML = Render.renderKpiCards(stats);
    $('chartStatusBars').innerHTML = Render.renderStatusBarsChart(reqs);
    $('chartSpeciesDonut').innerHTML = Render.renderSpeciesDonutChart(pets);
    $('deskReqCount').textContent = reqs.length;
    $('deskListCount').textContent = pets.length;

    renderDeskRequests();
    renderDeskListings();
  }

  function renderDeskRequests() {
    const q = $('deskReqSearch').value.trim().toLowerCase();
    const st = $('deskReqStatusFilter').value;
    const reqs = Store.getRequests().filter((r) => {
      if (st !== 'All' && r.status !== st) return false;
      if (q) {
        const pet = Store.getPetById(r.petId);
        const hay = `${r.id} ${r.applicantName} ${r.email} ${r.city} ${pet ? pet.name : r.petNameSnapshot || ''}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    $('deskRequestsBody').innerHTML = reqs.length
      ? reqs
          .map((r) => {
            const pet = Store.getPetById(r.petId);
            const pName = pet ? pet.name : r.petNameSnapshot || 'Archived Pet';
            const thumb = Render.safePhoto(pet ? pet.photo : '');
            return `
              <tr>
                <td><span class="mono-id">${U.escapeHtml(r.id)}</span></td>
                <td>
                  <div class="cell-pet">
                    <img class="cell-thumb" src="${U.escapeHtml(thumb)}" alt="${U.escapeHtml(pName)}" />
                    <div><strong>${U.escapeHtml(pName)}</strong><span class="cell-sub">${U.escapeHtml(pet ? pet.location : r.city)}</span></div>
                  </div>
                </td>
                <td>
                  <strong>${U.escapeHtml(r.applicantName)}</strong>
                  <span class="cell-sub">${U.escapeHtml(r.housingType)}${r.hasYard ? ' · Yard' : ''}</span>
                </td>
                <td>${U.escapeHtml(U.formatDate(r.updatedAt))}</td>
                <td><span class="status-badge ${U.statusClass(r.status)}">${U.escapeHtml(r.status)}</span></td>
                <td class="ta-right">
                  <div class="row-actions">
                    <button type="button" class="btn btn-primary btn-sm" data-action="review-req" data-id="${U.escapeHtml(r.id)}">Review</button>
                  </div>
                </td>
              </tr>`;
          })
          .join('')
      : `<tr><td colspan="6" style="text-align:center; padding:28px; color:var(--ink-3);">No matching adoption requests.</td></tr>`;
  }

  function renderDeskListings() {
    const q = $('deskListSearch').value.trim().toLowerCase();
    const st = $('deskListStatusFilter').value;
    const pets = Store.getPets().filter((p) => {
      if (st !== 'All' && p.status !== st) return false;
      if (q && !`${p.name} ${p.breed} ${p.location} ${p.species}`.toLowerCase().includes(q)) return false;
      return true;
    });

    $('deskListingsBody').innerHTML = pets.length
      ? pets
          .map((p) => {
            const count = Store.getRequestCountForPet(p.id);
            return `
              <tr>
                <td>
                  <div class="cell-pet">
                    <img class="cell-thumb" src="${U.escapeHtml(Render.safePhoto(p.photo))}" alt="${U.escapeHtml(p.name)}" />
                    <div><strong>${U.escapeHtml(p.name)}</strong><span class="cell-sub">${U.escapeHtml(p.species)} · ${U.escapeHtml(p.breed)}</span></div>
                  </div>
                </td>
                <td>${U.escapeHtml(p.location)}</td>
                <td><span class="mono-id">${U.formatFee(p.fee)}</span></td>
                <td>${count}</td>
                <td>
                  <select class="status-inline-select" data-action="change-pet-status" data-id="${U.escapeHtml(p.id)}" aria-label="Status for ${U.escapeHtml(p.name)}">
                    ${['Available', 'Pending', 'Adopted']
                      .map((opt) => `<option value="${opt}" ${p.status === opt ? 'selected' : ''}>${opt}</option>`)
                      .join('')}
                  </select>
                </td>
                <td class="ta-right">
                  <div class="row-actions">
                    <button type="button" class="btn btn-outline btn-sm" data-action="edit-pet" data-id="${U.escapeHtml(p.id)}">Edit</button>
                    <button type="button" class="btn btn-danger-outline btn-sm" data-action="delete-pet" data-id="${U.escapeHtml(p.id)}">Delete</button>
                  </div>
                </td>
              </tr>`;
          })
          .join('')
      : `<tr><td colspan="6" style="text-align:center; padding:28px; color:var(--ink-3);">No matching pet listings.</td></tr>`;
  }

  function openReviewModal(reqId) {
    const req = Store.getRequestById(reqId);
    if (!req) return;
    const pet = Store.getPetById(req.petId);
    const petName = pet ? pet.name : req.petNameSnapshot || 'Pet';

    $('reviewModalContent').innerHTML = `
      <div class="modal-pad">
        <div class="modal-header-block">
          <span class="mono-id">${U.escapeHtml(req.id)}</span>
          <h2 id="reviewModalTitle" style="margin-top:4px;">Review Request for ${U.escapeHtml(petName)}</h2>
          <p>Submitted ${U.escapeHtml(U.formatDateTime(req.submittedAt))} by ${U.escapeHtml(req.applicantName)}</p>
        </div>

        <div class="review-summary">
          <div><strong>Contact:</strong> ${U.escapeHtml(req.email)} · ${U.escapeHtml(req.phone)} · ${U.escapeHtml(req.city)}</div>
          <div><strong>Home:</strong> ${U.escapeHtml(req.housingType)}${req.hasYard ? ' (Has fenced yard/terrace)' : ''} · ${U.escapeHtml(req.householdSize)}</div>
          <div><strong>Other Pets:</strong> ${U.escapeHtml(req.otherPets)}</div>
          <div><strong>Experience:</strong> ${U.escapeHtml(req.experience)}</div>
          <div><strong>Schedule:</strong> ${U.escapeHtml(req.schedule)}</div>
          <div><strong>Statement:</strong> ${U.escapeHtml(req.reason)}</div>
        </div>

        <form id="reviewUpdateForm">
          <div class="form-grid-2">
            <div class="field">
              <label for="revStatus">Update Request Stage</label>
              <select id="revStatus" class="input">
                ${Data.ALL_REQUEST_STATUSES.map(
                  (s) => `<option value="${s}" ${req.status === s ? 'selected' : ''}>${s}</option>`
                ).join('')}
              </select>
            </div>
            <div class="field">
              <label for="revMeetDate">Meet &amp; Greet Date (optional)</label>
              <input id="revMeetDate" type="datetime-local" class="input" value="${U.escapeHtml(req.meetGreetDate || '')}" />
            </div>
          </div>
          <div class="field" style="margin-top:14px;">
            <label for="revNote">Coordinator Note (shown in live tracker)</label>
            <textarea id="revNote" class="input textarea" rows="3" placeholder="Explain the decision, next step, or visit instructions..."></textarea>
          </div>
          <p class="muted-text" style="margin-top:8px;">
            Tip: Moving to <strong>Meet &amp; Greet</strong> or <strong>Approved</strong> sets the pet to <em>Pending</em>. Marking <strong>Adopted</strong> marks the pet as <em>Adopted</em> automatically.
          </p>
          <div style="display:flex; justify-content:space-between; align-items:center; gap:10px; margin-top:18px; flex-wrap:wrap;">
            <button type="button" class="btn btn-outline btn-sm" data-action="jump-track" data-id="${U.escapeHtml(req.id)}">Open in Tracker</button>
            <div style="display:flex; gap:10px;">
              <button type="button" class="btn btn-outline" data-close-modal="reviewModal">Cancel</button>
              <button type="submit" class="btn btn-primary">Save Status Update</button>
            </div>
          </div>
        </form>
      </div>
    `;
    openModal('reviewModal');

    $('reviewUpdateForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const nextStatus = $('revStatus').value;
      const meetDate = $('revMeetDate').value;
      const note = $('revNote').value.trim();
      Store.transitionRequestStatus(req.id, nextStatus, note, 'Shelter Coordinator', meetDate);
      appState.selectedRequestId = req.id;
      closeModal('reviewModal');
      renderShelterView();
      updateHeaderBadges();
      U.toast(`Request ${req.id} moved to "${nextStatus}".`, 'success');
    });
  }

  /* ---------- Event Binding ---------- */
  function bindEvents() {
    // Global click delegation
    document.addEventListener('click', (e) => {
      const navBtn = e.target.closest('[data-nav]');
      if (navBtn) {
        if (navBtn.dataset.nav === 'publish' && appState.view !== 'publish' && !appState.editingPetId) {
          resetPublishForm();
        }
        navigate(navBtn.dataset.nav);
        return;
      }

      const closeBtn = e.target.closest('[data-close-modal]');
      if (closeBtn) {
        closeModal(closeBtn.dataset.closeModal);
        return;
      }

      if (e.target.classList.contains('modal-backdrop')) {
        closeModal(e.target.id);
        return;
      }

      const clearChip = e.target.closest('[data-clear-filter]');
      if (clearChip) {
        const key = clearChip.dataset.clearFilter;
        if (key === 'search') appState.filters.search = '';
        else if (key === 'maxFee') appState.filters.maxFee = 5000;
        else if (['vaccinated', 'neutered', 'goodWithKids', 'goodWithPets', 'houseTrained', 'savedOnly'].includes(key)) {
          appState.filters[key] = false;
        } else {
          appState.filters[key] = 'All';
        }
        renderAdoptView();
        return;
      }

      const sampleBtn = e.target.closest('[data-sample-src]');
      if (sampleBtn) {
        appState.selectedPhoto = sampleBtn.dataset.sampleSrc;
        $('pubPhotoUrl').value = '';
        renderPublishExtras();
        return;
      }

      const act = e.target.closest('[data-action]');
      if (!act) return;
      const action = act.dataset.action;
      const id = act.dataset.id;

      if (action === 'view-pet') {
        openPetDetail(id);
      } else if (action === 'open-adopt') {
        openAdoptWizard(id);
      } else if (action === 'toggle-fav') {
        const saved = Store.toggleFavorite(id);
        U.toast(saved ? 'Saved to your shortlist.' : 'Removed from saved pets.', 'info');
        updateHeaderBadges();
        if (appState.view === 'adopt') renderAdoptView();
        if (!$('petDetailModal').hidden) openPetDetail(id);
      } else if (action === 'share-pet') {
        const link = `${location.href.split('#')[0]}#pet=${encodeURIComponent(id)}`;
        U.copyText(link).then((ok) =>
          U.toast(ok ? 'Listing link copied to clipboard!' : 'Copy the URL from your address bar.', ok ? 'success' : 'info')
        );
      } else if (action === 'copy-id') {
        U.copyText(id).then((ok) =>
          U.toast(ok ? `Copied ${id} to clipboard.` : id, ok ? 'success' : 'info')
        );
      } else if (action === 'jump-track') {
        closeModal('adoptModal');
        closeModal('reviewModal');
        appState.selectedRequestId = id;
        $('trackLookupInput').value = id;
        navigate('track');
      } else if (action === 'select-track') {
        appState.selectedRequestId = id;
        $('trackLookupInput').value = id;
        renderTrackView();
        $('trackResultArea').scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else if (action === 'withdraw-req') {
        openConfirm({
          title: 'Withdraw Adoption Request?',
          message: `Are you sure you want to withdraw request ${id}? You can always apply again later.`,
          okText: 'Withdraw Request',
          danger: true,
          onConfirm: () => {
            Store.transitionRequestStatus(id, 'Withdrawn', 'Withdrawn by applicant from tracking page.', 'Applicant');
            renderTrackView();
            updateHeaderBadges();
            U.toast(`Request ${id} withdrawn.`, 'info');
          }
        });
      } else if (action === 'review-req') {
        openReviewModal(id);
      } else if (action === 'edit-pet') {
        startEditPet(id);
      } else if (action === 'delete-pet') {
        const pet = Store.getPetById(id);
        openConfirm({
          title: `Delete ${pet ? pet.name : 'Listing'}?`,
          message: 'This removes the listing permanently from PawBridge.',
          okText: 'Delete Listing',
          danger: true,
          onConfirm: () => {
            Store.deletePet(id);
            renderShelterView();
            updateHeaderBadges();
            U.toast('Listing deleted.', 'info');
          }
        });
      }
    });

    // Inline pet status change in Shelter Desk
    document.addEventListener('change', (e) => {
      const sel = e.target.closest('[data-action="change-pet-status"]');
      if (!sel) return;
      const pet = Store.updatePet(sel.dataset.id, { status: sel.value });
      if (pet) {
        U.toast(`${pet.name} marked as ${sel.value}.`, 'success');
        renderShelterView();
        updateHeaderBadges();
      }
    });

    // Confirm Modal buttons
    $('confirmCancelBtn').addEventListener('click', () => {
      confirmCallback = null;
      closeModal('confirmModal');
    });
    $('confirmOkBtn').addEventListener('click', () => {
      const cb = confirmCallback;
      confirmCallback = null;
      closeModal('confirmModal');
      if (cb) cb();
    });

    // Escape closes topmost modal
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      ['confirmModal', 'reviewModal', 'adoptModal', 'petDetailModal'].forEach((id) => {
        if (!$(id).hidden) closeModal(id);
      });
    });

    // Mobile Menu
    $('mobileMenuBtn').addEventListener('click', () => {
      const nav = $('mobileNav');
      const open = nav.hidden;
      nav.hidden = !open;
      $('mobileMenuBtn').setAttribute('aria-expanded', String(open));
    });

    // Header Saved shortcut
    $('headerSavedBtn').addEventListener('click', () => {
      appState.filters.savedOnly = !appState.filters.savedOnly;
      navigate('adopt', { scroll: false });
      $('browseSection').scrollIntoView({ behavior: 'smooth' });
    });

    // Hero Search
    $('heroSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      appState.filters.search = $('heroSearchInput').value.trim();
      renderAdoptView();
      $('browseSection').scrollIntoView({ behavior: 'smooth' });
    });

    // Species pills & saved pill
    $('speciesPills').addEventListener('click', (e) => {
      const savedBtn = e.target.closest('[data-saved-toggle]');
      if (savedBtn) {
        appState.filters.savedOnly = !appState.filters.savedOnly;
        renderAdoptView();
        return;
      }
      const spBtn = e.target.closest('[data-species]');
      if (spBtn) {
        appState.filters.savedOnly = false;
        appState.filters.species = spBtn.dataset.species;
        renderAdoptView();
      }
    });

    // Sidebar Filters
    const onFilterChange = () => {
      appState.filters.search = $('filterSearch').value;
      appState.filters.location = $('filterLocation').value;
      appState.filters.ageGroup = $('filterAge').value;
      appState.filters.gender = $('filterGender').value;
      appState.filters.size = $('filterSize').value;
      appState.filters.status = $('filterStatus').value;
      appState.filters.maxFee = Number($('filterFee').value);
      appState.filters.vaccinated = $('fltVaccinated').checked;
      appState.filters.neutered = $('fltNeutered').checked;
      appState.filters.goodWithKids = $('fltKids').checked;
      appState.filters.goodWithPets = $('fltPets').checked;
      appState.filters.houseTrained = $('fltHouseTrained').checked;
      appState.filters.sort = $('sortSelect').value;
      renderAdoptView();
    };

    [
      'filterLocation',
      'filterAge',
      'filterGender',
      'filterSize',
      'filterStatus',
      'fltVaccinated',
      'fltNeutered',
      'fltKids',
      'fltPets',
      'fltHouseTrained',
      'sortSelect'
    ].forEach((id) => $(id).addEventListener('change', onFilterChange));

    $('filterSearch').addEventListener('input', onFilterChange);
    $('filterFee').addEventListener('input', onFilterChange);
    $('clearAllFiltersBtn').addEventListener('click', resetAllFilters);
    $('emptyResetBtn').addEventListener('click', resetAllFilters);

    // Mobile filter panel toggle
    $('toggleFiltersBtn').addEventListener('click', () => {
      const panel = $('filterPanel');
      const open = panel.classList.toggle('is-open');
      $('toggleFiltersBtn').setAttribute('aria-expanded', String(open));
    });
    $('applyFiltersMobileBtn').addEventListener('click', () => {
      $('filterPanel').classList.remove('is-open');
      $('toggleFiltersBtn').setAttribute('aria-expanded', 'false');
    });

    // Publish Form live preview & validation
    $('publishForm').addEventListener('input', renderPublishExtras);
    $('publishForm').addEventListener('change', renderPublishExtras);
    $('publishForm').addEventListener('submit', handlePublishSubmit);
    $('publishResetBtn').addEventListener('click', resetPublishForm);
    $('cancelEditBtn').addEventListener('click', resetPublishForm);

    // Dropzone Image Upload
    const dz = $('photoDropzone');
    const fileInput = $('pubPhotoFile');
    dz.addEventListener('click', () => fileInput.click());
    dz.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        fileInput.click();
      }
    });
    dz.addEventListener('dragover', (e) => {
      e.preventDefault();
      dz.classList.add('is-drag');
    });
    dz.addEventListener('dragleave', () => dz.classList.remove('is-drag'));
    dz.addEventListener('drop', (e) => {
      e.preventDefault();
      dz.classList.remove('is-drag');
      const file = e.dataTransfer.files && e.dataTransfer.files[0];
      if (file) processUploadedPhoto(file);
    });
    fileInput.addEventListener('change', () => {
      if (fileInput.files && fileInput.files[0]) processUploadedPhoto(fileInput.files[0]);
    });

    // Tracker Lookup
    $('trackLookupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const q = $('trackLookupInput').value.trim();
      if (!q) return;
      const matches = Store.findRequestsByQuery(q);
      if (matches.length) {
        appState.selectedRequestId = matches[0].id;
        appState.trackStatusFilter = 'All';
        qsa('#trackStatusTabs .mini-tab').forEach((t) => t.classList.toggle('is-active', t.dataset.reqStatus === 'All'));
        renderTrackView();
        U.toast(`Showing status for ${matches[0].id}.`, 'success');
      } else {
        U.toast(`No adoption request found matching "${q}".`, 'error');
      }
    });

    $('trackStatusTabs').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-req-status]');
      if (!btn) return;
      appState.trackStatusFilter = btn.dataset.reqStatus;
      qsa('#trackStatusTabs .mini-tab').forEach((t) => t.classList.toggle('is-active', t === btn));
      renderTrackView();
    });

    // Shelter Desk sub-tabs
    qsa('[data-desk-tab]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const key = tab.dataset.deskTab;
        appState.deskTab = key;
        qsa('[data-desk-tab]').forEach((t) => {
          const active = t.dataset.deskTab === key;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', String(active));
        });
        ['requests', 'listings', 'data'].forEach((k) => {
          $(`desk-pane-${k}`).hidden = k !== key;
        });
      });
    });

    $('deskReqSearch').addEventListener('input', renderDeskRequests);
    $('deskReqStatusFilter').addEventListener('change', renderDeskRequests);
    $('deskListSearch').addEventListener('input', renderDeskListings);
    $('deskListStatusFilter').addEventListener('change', renderDeskListings);

    // Backup & Export Actions
    $('exportJsonBtn').addEventListener('click', () => {
      U.downloadFile(`pawbridge-backup-${new Date().toISOString().slice(0, 10)}.json`, Store.exportJson(), 'application/json');
      U.toast('JSON backup downloaded.', 'success');
    });

    $('exportCsvBtn').addEventListener('click', () => {
      const rows = [
        ['Tracking ID', 'Pet', 'Applicant', 'Email', 'Phone', 'City', 'Housing', 'Status', 'Submitted At', 'Updated At']
          .map(U.csvCell)
          .join(',')
      ];
      Store.getRequests().forEach((r) => {
        const pet = Store.getPetById(r.petId);
        rows.push(
          [
            r.id,
            pet ? pet.name : r.petNameSnapshot || '',
            r.applicantName,
            r.email,
            r.phone,
            r.city,
            r.housingType,
            r.status,
            r.submittedAt,
            r.updatedAt
          ]
            .map(U.csvCell)
            .join(',')
        );
      });
      U.downloadFile(`pawbridge-requests-${new Date().toISOString().slice(0, 10)}.csv`, rows.join('\n'), 'text/csv;charset=utf-8');
      U.toast('CSV report downloaded.', 'success');
    });

    $('importJsonInput').addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          Store.importJson(String(reader.result));
          renderShelterView();
          renderAdoptView();
          updateHeaderBadges();
          U.toast('Backup restored successfully!', 'success');
        } catch (err) {
          U.toast(err.message || 'Invalid backup JSON file.', 'error');
        }
      };
      reader.readAsText(file);
      e.target.value = '';
    });

    $('resetDemoBtn').addEventListener('click', () => {
      openConfirm({
        title: 'Reset Demo Data?',
        message: 'This restores the original 6 pet listings and 5 sample adoption requests.',
        okText: 'Reset Portal',
        danger: true,
        onConfirm: () => {
          Store.resetToSeed();
          appState.selectedRequestId = 'PAW-2026-1042';
          resetAllFilters();
          renderShelterView();
          updateHeaderBadges();
          U.toast('Demo seed data restored.', 'success');
        }
      });
    });
  }

  function processUploadedPhoto(file) {
    U.compressImageFile(file)
      .then((dataUrl) => {
        appState.selectedPhoto = dataUrl;
        $('pubPhotoUrl').value = '';
        renderPublishExtras();
        U.toast('Photo uploaded and optimized!', 'success');
      })
      .catch((err) => {
        U.toast(err.message || 'Could not process image.', 'error');
      });
  }

  /* ---------- Init ---------- */
  function init() {
    bindEvents();
    renderAdoptView();
    renderPublishExtras();
    updateHeaderBadges();

    // Support direct share links like #pet=pet-daisy
    if (location.hash.startsWith('#pet=')) {
      const petId = decodeURIComponent(location.hash.slice(5));
      if (Store.getPetById(petId)) {
        setTimeout(() => openPetDetail(petId), 150);
      }
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})();
