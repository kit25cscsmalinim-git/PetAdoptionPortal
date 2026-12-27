/* ============================================================
   PawBridge — Pure UI Renderers
   XSS-safe template builders for cards, modals, stepper & charts
   ============================================================ */
(function (global) {
  'use strict';

  const { escapeHtml, formatFee, formatAge, formatDate, formatDateTime, statusClass, sanitizeImageUrl } = global.PawUtils;

  const FALLBACK_SVG =
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 400 300'%3E%3Crect width='400' height='300' fill='%23F2ECE2'/%3E%3Ccircle cx='170' cy='125' r='16' fill='%23C9BEB0'/%3E%3Ccircle cx='200' cy='108' r='17' fill='%23C9BEB0'/%3E%3Ccircle cx='230' cy='125' r='16' fill='%23C9BEB0'/%3E%3Cpath d='M200 198c-28-16-46-32-46-50 0-12 9-20 20-20 8 0 15 4 20 10l6 7 6-7c5-6 12-10 20-10 11 0 20 8 20 20 0 18-18 34-46 50Z' fill='%23CC5A30' opacity='0.65'/%3E%3C/svg%3E";

  function safePhoto(src) {
    return sanitizeImageUrl(src) || FALLBACK_SVG;
  }

  function renderPetCard(pet, { isSaved = false, isPreview = false } = {}) {
    const imgSrc = safePhoto(pet.photo);
    const statusLabel = escapeHtml(pet.status || 'Available');
    const stClass = statusClass(pet.status || 'Available');
    const tags = [];
    if (pet.vaccinated) tags.push('<span class="trait-tag trait-tag-health">✓ Vaccinated</span>');
    if (pet.goodWithKids) tags.push('<span class="trait-tag">Kid-friendly</span>');
    const customTraits = Array.isArray(pet.traits) ? pet.traits : [];
    for (const t of customTraits) {
      if (tags.length >= 3) break;
      if (t) tags.push(`<span class="trait-tag">${escapeHtml(t)}</span>`);
    }

    const canAdopt = pet.status !== 'Adopted';
    const adoptLabel = pet.status === 'Adopted' ? 'Adopted' : pet.status === 'Pending' ? 'Request Info' : 'Adopt';

    return `
      <article class="pet-card" ${isPreview ? '' : `data-pet-id="${escapeHtml(pet.id)}"`}>
        <div class="pet-card-media" ${isPreview ? '' : `data-action="view-pet" data-id="${escapeHtml(pet.id)}"`}>
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(pet.name || 'Pet')} — ${escapeHtml(pet.breed || pet.species)}" loading="lazy" />
          <div class="pet-card-badges">
            <span class="status-badge ${stClass}">${statusLabel}</span>
            ${pet.urgent ? '<span class="badge-urgent">Urgent Foster</span>' : ''}
            ${pet.isPair || pet.gender === 'Pair' ? '<span class="badge-pair">Bonded Pair</span>' : ''}
          </div>
          ${
            isPreview
              ? ''
              : `<button type="button" class="fav-btn ${isSaved ? 'is-saved' : ''}" data-action="toggle-fav" data-id="${escapeHtml(pet.id)}" aria-label="${isSaved ? 'Remove from saved' : 'Save pet'}">
                  <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M10 17s-6.5-3.9-6.5-8.4A3.6 3.6 0 0 1 10 6.1a3.6 3.6 0 0 1 6.5 2.5C16.5 13.1 10 17 10 17Z"/></svg>
                </button>`
          }
        </div>
        <div class="pet-card-body">
          <div class="pet-card-top">
            <h3 class="pet-name" ${isPreview ? '' : `data-action="view-pet" data-id="${escapeHtml(pet.id)}"`}>${escapeHtml(pet.name || 'Unnamed Pet')}</h3>
            <span class="pet-fee">${formatFee(pet.fee)}</span>
          </div>
          <p class="pet-breed">${escapeHtml(pet.breed || pet.species || 'Mixed Breed')}</p>
          <div class="pet-meta-line">
            <span>${escapeHtml(formatAge(pet.ageValue, pet.ageUnit))}</span>
            <span class="meta-sep">•</span>
            <span>${escapeHtml(pet.gender === 'Pair' ? 'Pair' : pet.gender || 'Unknown')}</span>
            <span class="meta-sep">•</span>
            <span>${escapeHtml(pet.location || 'City TBD')}</span>
          </div>
          <div class="pet-tags">${tags.join('')}</div>
          ${
            isPreview
              ? `<div class="pet-card-footer">
                  <span class="btn btn-outline btn-sm" style="pointer-events:none;">View Profile</span>
                  <span class="btn btn-primary btn-sm" style="pointer-events:none;">Adopt</span>
                </div>`
              : `<div class="pet-card-footer">
                  <button type="button" class="btn btn-outline btn-sm" data-action="view-pet" data-id="${escapeHtml(pet.id)}">View Profile</button>
                  <button type="button" class="btn ${canAdopt ? 'btn-primary' : 'btn-outline'} btn-sm" data-action="open-adopt" data-id="${escapeHtml(pet.id)}" ${canAdopt ? '' : 'disabled'}>${adoptLabel}</button>
                </div>`
          }
        </div>
      </article>
    `;
  }

  function renderPetDetailModal(pet, similarPets, isSaved) {
    const imgSrc = safePhoto(pet.photo);
    const stClass = statusClass(pet.status);
    const canAdopt = pet.status !== 'Adopted';

    const checkItem = (flag, label) =>
      `<span class="check-pill ${flag ? '' : 'is-off'}">${flag ? '✓' : '—'} ${escapeHtml(label)}</span>`;

    const traitPills = (pet.traits || [])
      .map((t) => `<span class="trait-tag">${escapeHtml(t)}</span>`)
      .join('');

    const similarHtml = similarPets.length
      ? `
        <div class="similar-section">
          <h3>You might also like</h3>
          <div class="similar-row">
            ${similarPets
              .map(
                (sp) => `
              <button type="button" class="similar-item" data-action="view-pet" data-id="${escapeHtml(sp.id)}">
                <img src="${escapeHtml(safePhoto(sp.photo))}" alt="${escapeHtml(sp.name)}" />
                <div>
                  <strong>${escapeHtml(sp.name)}</strong>
                  <span>${escapeHtml(sp.breed)} · ${escapeHtml(sp.location.split(',')[0])}</span>
                </div>
              </button>`
              )
              .join('')}
          </div>
        </div>`
      : '';

    return `
      <div class="detail-grid">
        <div class="detail-photo-wrap">
          <img src="${escapeHtml(imgSrc)}" alt="${escapeHtml(pet.name)}" />
        </div>
        <div class="detail-body">
          <div class="detail-head">
            <div style="display:flex; gap:8px; align-items:center; flex-wrap:wrap;">
              <span class="status-badge ${stClass}">${escapeHtml(pet.status)}</span>
              ${pet.urgent ? '<span class="badge-urgent">Urgent Foster</span>' : ''}
              ${pet.isPair || pet.gender === 'Pair' ? '<span class="badge-pair">Bonded Pair</span>' : ''}
            </div>
            <h2 id="detailModalTitle">${escapeHtml(pet.name)}</h2>
            <p class="detail-sub">${escapeHtml(pet.breed)} · ${escapeHtml(pet.location)}</p>
          </div>

          <div class="detail-specs">
            <div class="spec-box"><span>Age</span><strong>${escapeHtml(formatAge(pet.ageValue, pet.ageUnit))}</strong></div>
            <div class="spec-box"><span>Gender</span><strong>${escapeHtml(pet.gender === 'Pair' ? 'Bonded Pair' : pet.gender)}</strong></div>
            <div class="spec-box"><span>Size</span><strong>${escapeHtml(pet.size)}</strong></div>
            <div class="spec-box"><span>Energy</span><strong>${escapeHtml(pet.energy || 'Moderate')}</strong></div>
            <div class="spec-box"><span>Adoption Fee</span><strong>${formatFee(pet.fee)}</strong></div>
            <div class="spec-box"><span>Species</span><strong>${escapeHtml(pet.species)}</strong></div>
          </div>

          <div class="detail-checks">
            ${checkItem(pet.vaccinated, 'Vaccinated')}
            ${checkItem(pet.neutered, 'Spayed / Neutered')}
            ${checkItem(pet.microchipped, 'Microchipped')}
            ${checkItem(pet.goodWithKids, 'Good with Kids')}
            ${checkItem(pet.goodWithPets, 'Good with Pets')}
            ${checkItem(pet.houseTrained, 'House Trained')}
          </div>

          <p class="detail-story">${escapeHtml(pet.description)}</p>

          ${traitPills ? `<div class="pet-tags" style="margin-top:0;">${traitPills}</div>` : ''}

          <div class="shelter-contact-card">
            <div>
              <strong>${escapeHtml(pet.shelterName)}</strong>
              <span>${escapeHtml(pet.shelterEmail)}${pet.shelterPhone ? ' · ' + escapeHtml(pet.shelterPhone) : ''}</span>
            </div>
            <span class="muted-text">Listed ${formatDate(pet.createdAt)}</span>
          </div>

          <div class="detail-actions">
            <button type="button" class="btn btn-primary btn-lg" data-action="open-adopt" data-id="${escapeHtml(pet.id)}" ${canAdopt ? '' : 'disabled'}>
              ${canAdopt ? `Apply to Adopt ${escapeHtml(pet.name)}` : 'Already Adopted'}
            </button>
            <button type="button" class="btn btn-outline" data-action="toggle-fav" data-id="${escapeHtml(pet.id)}">
              ${isSaved ? '♥ Saved' : '♡ Save'}
            </button>
            <button type="button" class="btn btn-outline" data-action="share-pet" data-id="${escapeHtml(pet.id)}">Share</button>
          </div>
        </div>
      </div>
      ${similarHtml}
    `;
  }

  function renderTrackDetail(req, pet) {
    const stages = global.PawData.WORKFLOW_STAGES;
    const isClosedNegative = req.status === 'Rejected' || req.status === 'Withdrawn';
    const currentIdx = stages.indexOf(req.status);
    const petName = pet ? pet.name : req.petNameSnapshot || 'Pet Listing';
    const petBreed = pet ? `${pet.breed} · ${pet.location}` : 'Listing archived';
    const petThumb = pet ? safePhoto(pet.photo) : FALLBACK_SVG;

    const stepperHtml = isClosedNegative
      ? `<div class="closed-banner">This request is closed with status <strong>${escapeHtml(req.status)}</strong>. Check the timeline below for details.</div>`
      : `
        <div class="stepper" role="list" aria-label="Adoption progress">
          ${stages
            .map((stage, i) => {
              const cls =
                i < currentIdx || (req.status === 'Adopted' && i === stages.length - 1)
                  ? 'is-done'
                  : i === currentIdx
                    ? 'is-current'
                    : '';
              const mark = cls === 'is-done' ? '✓' : i + 1;
              return `
                <div class="step-node ${cls}" role="listitem">
                  <span class="step-circle">${mark}</span>
                  <span class="step-title">${escapeHtml(stage)}</span>
                </div>`;
            })
            .join('')}
        </div>`;

    const meetBanner =
      req.meetGreetDate && req.status === 'Meet & Greet'
        ? `<div class="meet-banner"><strong>Scheduled Meet &amp; Greet:</strong> ${escapeHtml(formatDateTime(req.meetGreetDate))}</div>`
        : '';

    const timelineHtml = req.history
      .slice()
      .reverse()
      .map(
        (h) => `
        <li class="timeline-item">
          <span class="timeline-dot" aria-hidden="true"></span>
          <div class="timeline-head">
            <strong>${escapeHtml(h.status)}</strong>
            <span class="timeline-time">${escapeHtml(formatDateTime(h.timestamp))}</span>
          </div>
          <p class="timeline-note">${escapeHtml(h.note)}</p>
          <span class="timeline-actor">${escapeHtml(h.actor || 'System')}</span>
        </li>`
      )
      .join('');

    const canModify = !['Adopted', 'Rejected', 'Withdrawn'].includes(req.status);

    return `
      <div class="track-detail-card">
        <div class="track-top">
          <div class="track-pet-info">
            <img class="track-pet-thumb" src="${escapeHtml(petThumb)}" alt="${escapeHtml(petName)}" />
            <div>
              <span class="track-id-pill">
                ${escapeHtml(req.id)}
                <button type="button" class="track-id-copy" data-action="copy-id" data-id="${escapeHtml(req.id)}">Copy</button>
              </span>
              <h2>${escapeHtml(petName)}</h2>
              <p>${escapeHtml(petBreed)}</p>
            </div>
          </div>
          <div class="track-top-right">
            <span class="status-badge ${statusClass(req.status)}">${escapeHtml(req.status)}</span>
            <span class="muted-text">Last updated ${escapeHtml(formatDateTime(req.updatedAt))}</span>
          </div>
        </div>

        ${stepperHtml}
        ${meetBanner}

        <div class="track-grid-2">
          <div>
            <h3>Activity Timeline</h3>
            <ul class="timeline">${timelineHtml}</ul>
          </div>

          <aside class="track-side-card">
            <h3>Application Summary</h3>
            <div class="info-kv">
              <div><span>Applicant</span>${escapeHtml(req.applicantName)}</div>
              <div><span>Email</span>${escapeHtml(req.email)}</div>
              <div><span>Home Setup</span>${escapeHtml(req.housingType)}${req.hasYard ? ' · With Yard' : ''}</div>
              <div><span>Household</span>${escapeHtml(req.householdSize)} · Other pets: ${escapeHtml(req.otherPets)}</div>
              <div><span>Submitted</span>${escapeHtml(formatDate(req.submittedAt))}</div>
            </div>

            ${
              canModify
                ? `
                  <form class="note-form" id="applicantNoteForm" data-req-id="${escapeHtml(req.id)}">
                    <label class="filter-label" for="applicantNoteInput">Send Follow-up Note</label>
                    <textarea id="applicantNoteInput" class="input" rows="2" placeholder="Share an update or preferred visit time..."></textarea>
                    <button type="submit" class="btn btn-dark btn-sm">Post Update</button>
                  </form>`
                : ''
            }

            <div class="track-side-actions">
              ${
                pet
                  ? `<button type="button" class="btn btn-outline btn-sm" data-action="view-pet" data-id="${escapeHtml(pet.id)}">View Pet Profile</button>`
                  : ''
              }
              ${
                canModify
                  ? `<button type="button" class="btn btn-danger-outline btn-sm" data-action="withdraw-req" data-id="${escapeHtml(req.id)}">Withdraw Request</button>`
                  : ''
              }
            </div>
          </aside>
        </div>
      </div>
    `;
  }

  function renderKpiCards(stats) {
    return `
      <div class="kpi-card">
        <div class="kpi-label">Total Listings</div>
        <div class="kpi-val">${stats.totalPets}</div>
        <div class="kpi-sub">${stats.availablePets} currently available</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Active Requests</div>
        <div class="kpi-val">${stats.activeRequests}</div>
        <div class="kpi-sub">${stats.totalRequests} total received</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Happy Adoptions</div>
        <div class="kpi-val">${stats.completedRequests}</div>
        <div class="kpi-sub">${stats.adoptedPets} profiles marked adopted</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label">Approval Rate</div>
        <div class="kpi-val">${stats.approvalRate}%</div>
        <div class="kpi-sub">Based on decided requests</div>
      </div>
    `;
  }

  function renderStatusBarsChart(requests) {
    const order = [
      { key: 'Submitted', color: '#2F509E' },
      { key: 'Under Review', color: '#B87A14' },
      { key: 'Meet & Greet', color: '#4B6BC4' },
      { key: 'Approved', color: '#246652' },
      { key: 'Adopted', color: '#6E4A85' },
      { key: 'Rejected', color: '#A62F2F' },
      { key: 'Withdrawn', color: '#8A9490' }
    ];
    const counts = {};
    for (const r of requests) counts[r.status] = (counts[r.status] || 0) + 1;
    const max = Math.max(1, ...order.map((o) => counts[o.key] || 0));

    return order
      .map((o) => {
        const val = counts[o.key] || 0;
        const pct = Math.round((val / max) * 100);
        return `
          <div class="bar-row">
            <span class="bar-label">${escapeHtml(o.key)}</span>
            <div class="bar-track">
              <div class="bar-fill" style="width:${val ? Math.max(pct, 6) : 0}%; background:${o.color};"></div>
            </div>
            <span class="bar-val">${val}</span>
          </div>`;
      })
      .join('');
  }

  function renderSpeciesDonutChart(pets) {
    const palette = {
      Dog: '#CC5A30',
      Cat: '#246652',
      Rabbit: '#3E65B0',
      Bird: '#C48A1E'
    };
    const counts = {};
    for (const p of pets) counts[p.species] = (counts[p.species] || 0) + 1;
    const entries = Object.entries(counts);
    const total = pets.length || 1;
    const radius = 54;
    const circ = 2 * Math.PI * radius;
    let offset = 0;

    const segments = entries
      .map(([species, count]) => {
        const len = (count / total) * circ;
        const seg = `<circle cx="70" cy="70" r="${radius}" fill="none" stroke="${palette[species] || '#6C7B75'}" stroke-width="20" stroke-dasharray="${len} ${circ - len}" stroke-dashoffset="${-offset}" transform="rotate(-90 70 70)" />`;
        offset += len;
        return seg;
      })
      .join('');

    const legend = entries
      .map(
        ([species, count]) => `
        <div class="legend-item">
          <span class="legend-swatch" style="background:${palette[species] || '#6C7B75'};"></span>
          <strong>${escapeHtml(species)}</strong>
          <span class="muted-text">(${count} · ${Math.round((count / total) * 100)}%)</span>
        </div>`
      )
      .join('');

    return `
      <svg viewBox="0 0 140 140" width="144" height="144" role="img" aria-label="Listings by species donut chart">
        <circle cx="70" cy="70" r="${radius}" fill="none" stroke="#EFEAE0" stroke-width="20" />
        ${segments}
        <text x="70" y="67" text-anchor="middle" font-family="Fraunces, Georgia, serif" font-size="24" font-weight="700" fill="#162621">${pets.length}</text>
        <text x="70" y="84" text-anchor="middle" font-size="11" font-weight="600" fill="#6C7B75">LISTINGS</text>
      </svg>
      <div class="donut-legend">${legend || '<span class="muted-text">No listings yet</span>'}</div>
    `;
  }

  global.PawRender = {
    FALLBACK_SVG,
    safePhoto,
    renderPetCard,
    renderPetDetailModal,
    renderTrackDetail,
    renderKpiCards,
    renderStatusBarsChart,
    renderSpeciesDonutChart
  };
})(window);
