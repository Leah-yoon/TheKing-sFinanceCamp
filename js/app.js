(function () {
  const seed = window.CampSeed;
  const storage = window.CampStorage;

  const state = {
    db: null,
    selectedYear: '',
    selectedCampId: '',
    language: 'ko',
    view: 'schedule',
    editMode: false,
    editAuthorizedCampId: '',
    formCountryCode: 'BR',
    campFormDraft: null,
    formLanguages: [],
    scheduleDrag: null,
    scheduleUndo: [],
    scheduleSidebarCollapsed: false,
    reportDrag: null,
    reportResize: null,
    seatingUndo: [],
    seating: {
      selectedIds: [],
      dragging: null,
      transforming: null,
      marquee: null,
      fillSession: null,
      fillDrag: null,
      contextPoint: { x: 120, y: 120 },
    },
    jordan: {
      selected: 'box',
      dragging: null,
    },
  };

  const els = {};
  let scheduleCanvasObserver = null;
  let sharedSyncTimer = null;
  let sharedSyncInFlight = false;
  let lastSharedSyncNoticeAt = 0;
  const SHARED_SYNC_INTERVAL_MS = 5000;
  const JORDAN_PAGE_WIDTH = 640;
  const JORDAN_PAGE_HEIGHT = 880;
  const JORDAN_FONTS = ['Arial', 'Georgia', 'Times New Roman', 'Trebuchet MS', 'Malgun Gothic'];

  document.addEventListener('DOMContentLoaded', init);

  function init() {
    cacheElements();
    populateDatalists();
    const hadLocalData = storage.hasLocal ? storage.hasLocal() : false;
    state.db = loadDatabase();
    state.selectedCampId = state.db.activeCampId || state.db.camps[0]?.id || '';
    state.selectedYear = getCampYear(currentCamp()) || String(new Date().getFullYear());
    state.language = currentCamp()?.languages?.[0] || 'ko';
    state.view = normalizeView(location.hash.replace('#', '')) || state.view;
    bindEvents();
    renderAll();
    refreshFromSharedStorage(hadLocalData);
    startSharedStorageSync();
  }

  function cacheElements() {
    Object.assign(els, {
      app: document.getElementById('app'),
      yearSelect: document.getElementById('yearSelect'),
      campSelect: document.getElementById('campSelect'),
      languageSelect: document.getElementById('languageSelect'),
      addCampButton: document.getElementById('addCampButton'),
      sharedUploadButton: document.getElementById('sharedUploadButton'),
      editButton: document.getElementById('editButton'),
      campEditor: document.getElementById('campEditor'),
      translationEditor: document.getElementById('translationEditor'),
      scheduleView: document.getElementById('scheduleView'),
      reportView: document.getElementById('reportView'),
      seatingView: document.getElementById('seatingView'),
      jordanView: document.getElementById('jordanView'),
      modalLayer: document.getElementById('modalLayer'),
      contextMenu: document.getElementById('contextMenu'),
      printArea: document.getElementById('printArea'),
      countryDatalist: document.getElementById('countryDatalist'),
      languageDatalist: document.getElementById('languageDatalist'),
    });
  }

  function bindEvents() {
    els.yearSelect.addEventListener('change', () => {
      state.selectedYear = els.yearSelect.value;
      const firstCamp = sortedCamps().find((camp) => getCampYear(camp) === state.selectedYear);
      if (firstCamp) {
        selectCamp(firstCamp.id);
      }
      renderAll();
    });

    els.campSelect.addEventListener('change', () => {
      selectCamp(els.campSelect.value);
      hideCampEditor();
      renderAll();
    });

    els.languageSelect.addEventListener('change', () => {
      state.language = els.languageSelect.value;
      renderViews();
    });

    els.addCampButton.addEventListener('click', () => {
      state.editMode = true;
      state.editAuthorizedCampId = '';
      renderTopbar();
      showCampEditor('add');
      renderViews();
    });

    els.sharedUploadButton.addEventListener('click', publishCurrentDatabaseToShared);

    els.editButton.addEventListener('click', () => {
      if (state.editMode) {
        revokeEditMode();
        hideCampEditor();
        hideTranslationEditor();
        renderAll();
      } else {
        requestEditAuthorization();
      }
    });

    document.querySelectorAll('.menu-tab').forEach((button) => {
      button.addEventListener('click', () => {
        state.view = button.dataset.view;
        history.replaceState(null, '', `#${state.view}`);
        hideContextMenu();
        renderAll();
      });
    });

    els.campEditor.addEventListener('click', onCampEditorClick);
    els.campEditor.addEventListener('change', onCampEditorChange);
    els.campEditor.addEventListener('input', onCampEditorInput);
    els.translationEditor.addEventListener('click', onTranslationEditorClick);

    els.scheduleView.addEventListener('dragstart', onScheduleDragStart);
    els.scheduleView.addEventListener('dragover', onScheduleDragOver);
    els.scheduleView.addEventListener('dragleave', onScheduleDragLeave);
    els.scheduleView.addEventListener('drop', onScheduleDrop);
    els.scheduleView.addEventListener('dblclick', onScheduleDoubleClick);
    els.scheduleView.addEventListener('contextmenu', onScheduleContextMenu);
    els.scheduleView.addEventListener('click', onScheduleClick);
    els.scheduleView.addEventListener('change', onScheduleChange);
    els.scheduleView.addEventListener('input', onScheduleInput);

    els.reportView.addEventListener('change', onReportChange);
    els.reportView.addEventListener('click', onReportClick);
    els.reportView.addEventListener('dragstart', onReportDragStart);
    els.reportView.addEventListener('dragover', onReportDragOver);
    els.reportView.addEventListener('dragleave', onReportDragLeave);
    els.reportView.addEventListener('drop', onReportDrop);
    els.reportView.addEventListener('mousedown', onReportMouseDown);
    els.reportView.addEventListener('contextmenu', onReportContextMenu);

    els.seatingView.addEventListener('click', onSeatingClick);
    els.seatingView.addEventListener('change', onSeatingChange);
    els.seatingView.addEventListener('mousedown', onSeatingMouseDown);
    els.seatingView.addEventListener('mousemove', onSeatingMouseMove);
    els.seatingView.addEventListener('mouseup', onSeatingMouseUp);
    els.seatingView.addEventListener('mouseover', onSeatingMouseOver);
    els.seatingView.addEventListener('dblclick', onSeatingDoubleClick);
    els.seatingView.addEventListener('contextmenu', onSeatingContextMenu);

    els.jordanView.addEventListener('click', onJordanClick);
    els.jordanView.addEventListener('change', onJordanChange);
    els.jordanView.addEventListener('input', onJordanInput);
    els.jordanView.addEventListener('contextmenu', onJordanContextMenu);
    els.jordanView.addEventListener('mousedown', onJordanMouseDown);

    document.addEventListener('click', (event) => {
      if (!event.target.closest('.context-menu')) hideContextMenu();
    });

    document.addEventListener('keydown', (event) => {
      if (event.ctrlKey && event.key.toLowerCase() === 'z') {
        event.preventDefault();
        undoCurrentView();
      }
      if (event.key === 'Delete' && state.view === 'seating' && state.editMode) {
        deleteSelectedElements();
      }
    }, true);

    document.addEventListener('keyup', (event) => {
      if (event.key === 'Shift') {
        state.seating.fillSession = null;
        state.seating.fillDrag = null;
      }
    });
    document.addEventListener('mousemove', onJordanDocumentMouseMove);
    document.addEventListener('mouseup', onJordanDocumentMouseUp);

    window.addEventListener('afterprint', () => {
      document.body.classList.remove('is-printing');
      els.printArea.innerHTML = '';
    });

    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) pullSharedStorageUpdates({ silent: true });
    });
  }

  function populateDatalists() {
    els.countryDatalist.innerHTML = seed.COUNTRIES
      .map((country) => `<option value="${escapeHtml(country.ko)} / ${escapeHtml(country.en)}"></option>`)
      .join('');
    els.languageDatalist.innerHTML = seed.LANGUAGES
      .map((language) => `<option value="${escapeHtml(language.native)} (${escapeHtml(language.ko)})"></option>`)
      .join('');
  }

  function loadDatabase() {
    const saved = storage.load();
    if (saved && Array.isArray(saved.camps) && saved.camps.length) {
      saved.camps.forEach(migrateCamp);
      return saved;
    }
    return {
      version: 1,
      activeCampId: '',
      camps: seed.SAMPLE_CAMPS.map(createCampFromSeed),
    };
  }

  function saveDatabase() {
    state.db.activeCampId = state.selectedCampId;
    state.db.updatedAt = new Date().toISOString();
    storage.save(state.db);
  }

  async function publishCurrentDatabaseToShared() {
    if (!storage.isSharedEnabled || !storage.isSharedEnabled()) {
      notify('공유 저장소 URL이 설정되어 있지 않습니다.', 'error');
      return;
    }
    if (!window.confirm('현재 이 화면의 전체 데이터를 공유저장소에 올릴까요? 다른 컴퓨터는 이 데이터를 받아오게 됩니다.')) {
      return;
    }
    state.db.activeCampId = state.selectedCampId;
    state.db.updatedAt = new Date().toISOString();
    const expectedUpdatedAt = state.db.updatedAt;
    els.sharedUploadButton.disabled = true;
    els.sharedUploadButton.textContent = '저장중';
    try {
      if (storage.publishNow) {
        await storage.publishNow(state.db);
      } else {
        if (storage.saveLocal) storage.saveLocal(state.db);
        else storage.save(state.db);
      }
      const verified = await verifySharedUpload(expectedUpdatedAt);
      if (verified) {
        notify('공유저장소에 현재 데이터를 올렸습니다.');
      } else {
        notify('업로드 요청은 보냈지만 확인되지 않았습니다. 잠시 뒤 다시 눌러주세요.', 'error');
      }
    } catch (error) {
      console.warn(error);
      notify('공유저장소 업로드에 실패했습니다.', 'error');
    } finally {
      els.sharedUploadButton.disabled = false;
      els.sharedUploadButton.textContent = '공유저장';
    }
  }

  async function verifySharedUpload(expectedUpdatedAt) {
    if (!storage.syncFromRemote) return false;
    for (let attempt = 0; attempt < 5; attempt += 1) {
      await delay(1400);
      const remoteDb = await storage.syncFromRemote();
      if (remoteDb?.updatedAt && remoteDb.updatedAt === expectedUpdatedAt) return true;
    }
    return false;
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function startSharedStorageSync() {
    if (!storage.syncFromRemote || !storage.isSharedEnabled || !storage.isSharedEnabled()) return;
    clearInterval(sharedSyncTimer);
    sharedSyncTimer = setInterval(() => {
      pullSharedStorageUpdates({ silent: true });
    }, SHARED_SYNC_INTERVAL_MS);
  }

  async function pullSharedStorageUpdates({ silent = true } = {}) {
    if (sharedSyncInFlight || document.hidden) return;
    sharedSyncInFlight = true;
    try {
      const localStamp = Date.parse(state.db.updatedAt || '') || 0;
      if (storage.getRemoteMeta) {
        const meta = await storage.getRemoteMeta();
        const metaStamp = Date.parse(meta?.dataUpdatedAt || meta?.updatedAt || '') || 0;
        if (!metaStamp || metaStamp <= localStamp) return;
      }
      const remoteDb = await storage.syncFromRemote();
      if (!remoteDb || !Array.isArray(remoteDb.camps) || !remoteDb.camps.length) return;
      const remoteStamp = Date.parse(remoteDb.updatedAt || '') || 0;
      if (!remoteStamp || remoteStamp <= localStamp) return;
      applySharedDatabase(remoteDb, { preserveSelection: true, silent });
    } catch (error) {
      console.warn(error);
      if (!silent) notify('공유 저장소 동기화에 실패했습니다.', 'error');
    } finally {
      sharedSyncInFlight = false;
    }
  }

  function applySharedDatabase(remoteDb, { preserveSelection = true, silent = true } = {}) {
    const previousCampId = state.selectedCampId;
    const previousYear = state.selectedYear;
    const previousLanguage = state.language;
    const previousEditMode = state.editMode;
    const previousAuthorizedCampId = state.editAuthorizedCampId;
    remoteDb.camps.forEach(migrateCamp);
    state.db = remoteDb;
    const stillHasCamp = state.db.camps.some((camp) => camp.id === previousCampId);
    if (preserveSelection && stillHasCamp) {
      state.selectedCampId = previousCampId;
      state.selectedYear = previousYear || getCampYear(currentCamp());
      state.language = currentCamp()?.languages?.includes(previousLanguage)
        ? previousLanguage
        : currentCamp()?.languages?.[0] || 'ko';
      state.editMode = previousEditMode;
      state.editAuthorizedCampId = previousAuthorizedCampId;
    } else {
      revokeEditMode();
      state.selectedCampId = remoteDb.activeCampId || remoteDb.camps[0]?.id || '';
      state.selectedYear = getCampYear(currentCamp()) || state.selectedYear;
      state.language = currentCamp()?.languages?.includes(previousLanguage)
        ? previousLanguage
        : currentCamp()?.languages?.[0] || 'ko';
    }
    if (storage.saveLocal) storage.saveLocal(state.db);
    else storage.save(state.db);
    renderAll();
    maybeNotifySharedSync(silent);
  }

  function maybeNotifySharedSync(silent) {
    if (silent) return;
    notify('공유 저장소 최신 데이터를 반영했습니다.');
  }

  function refreshFromSharedStorage(hadLocalData) {
    if (!storage.syncFromRemote || !storage.isSharedEnabled || !storage.isSharedEnabled()) return;
    storage.syncFromRemote()
      .then((remoteDb) => {
        if (!remoteDb || !Array.isArray(remoteDb.camps) || !remoteDb.camps.length) {
          publishLocalDatabaseToSharedIfNeeded(hadLocalData);
          return;
        }
        const localStamp = Date.parse(state.db.updatedAt || '') || 0;
        const remoteStamp = Date.parse(remoteDb.updatedAt || '') || 0;
        if (hadLocalData && localStamp && remoteStamp && remoteStamp <= localStamp) return;
        remoteDb.camps.forEach(migrateCamp);
        state.db = remoteDb;
        revokeEditMode();
        state.selectedCampId = remoteDb.activeCampId || remoteDb.camps[0]?.id || '';
        state.selectedYear = getCampYear(currentCamp()) || state.selectedYear;
        state.language = currentCamp()?.languages?.includes(state.language) ? state.language : currentCamp()?.languages?.[0] || 'ko';
        storage.save(state.db);
        renderAll();
        notify('공유 저장소 데이터를 불러왔습니다.');
      })
      .catch((error) => {
        console.warn(error);
        notify('공유 저장소를 불러오지 못해 로컬 저장으로 계속합니다.', 'error');
      });
  }

  function publishLocalDatabaseToSharedIfNeeded(hadLocalData) {
    if (!hadLocalData || !state.db?.camps?.length || !storage.save) return;
    state.db.activeCampId = state.selectedCampId;
    state.db.updatedAt = new Date().toISOString();
    storage.save(state.db);
    notify('공유 저장소가 비어 있어 이 컴퓨터의 데이터를 등록했습니다.');
  }

  function notify(message, type = 'info') {
    let region = document.getElementById('toastRegion');
    if (!region) {
      region = document.createElement('div');
      region.id = 'toastRegion';
      region.className = 'toast-region';
      region.setAttribute('aria-live', 'polite');
      document.body.appendChild(region);
    }
    const toast = document.createElement('div');
    toast.className = `toast-message ${type === 'error' ? 'is-error' : ''}`;
    toast.textContent = message;
    region.appendChild(toast);
    setTimeout(() => {
      toast.classList.add('is-hiding');
      setTimeout(() => toast.remove(), 220);
    }, 2600);
  }

  function migrateCamp(camp) {
    camp.languages = orderLanguages(camp.languages || defaultLanguagesForCountry(camp.countryCode));
    camp.customTranslations = camp.customTranslations || {};
    camp.schedule = camp.schedule || createDefaultSchedule(camp.campDays || 4);
    camp.schedule.contentItems = normalizeScheduleItems(camp.schedule.contentItems);
    camp.schedule.colorMode = camp.schedule.colorMode || 'mode1';
    camp.schedule.typography = mergeScheduleTypography(camp.schedule.typography);
    camp.report = camp.report || createDefaultReport();
    migrateReport(camp.report);
    camp.seating = camp.seating || createDefaultSeating();
    migrateSeating(camp.seating);
    camp.jordanDeclaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
  }

  function createCampFromSeed(seedCamp) {
    const country = getCountry(seedCamp.countryCode) || seed.COUNTRIES[0];
    return {
      id: uid('camp'),
      generation: seedCamp.generation,
      countryCode: country.code,
      missionStartDate: seedCamp.missionStartDate,
      missionEndDate: seedCamp.missionEndDate,
      campStartDate: seedCamp.campStartDate,
      campDays: seedCamp.campDays,
      actingStaffName: seedCamp.actingStaffName,
      actingStaffBirth: seedCamp.actingStaffBirth,
      languages: defaultLanguagesForCountry(country.code),
      customTranslations: {},
      schedule: createDefaultSchedule(seedCamp.campDays),
      report: createDefaultReport(),
      seating: createDefaultSeating(),
      jordanDeclaration: createDefaultJordanDeclaration(),
    };
  }

  function createDefaultSchedule(daysCount) {
    const templates = [
      [
        [20, 'breakfast'],
        [30, 'staffWorship'],
        [20, 'teamPreparation'],
        [80, 'welcomeRegistration'],
        [20, 'worship'],
        [80, 'lecture'],
        [15, 'break'],
        [15, 'flowingTime'],
        [80, 'lecture'],
        [50, 'lunch'],
        [40, 'worship'],
        [10, 'orientation'],
        [10, 'break'],
        [15, 'flowingTime'],
        [80, 'lecture'],
        [15, 'break'],
        [15, 'flowingTime'],
        [80, 'lecture'],
        [50, 'groupMeeting'],
        [5, 'dispatch'],
        [20, 'staffDebriefing'],
        [40, 'dinner'],
      ],
      [
        [20, 'breakfast'],
        [30, 'staffWorship'],
        [40, 'teamPreparation'],
        [20, 'worship'],
        [80, 'lecture'],
        [20, 'break'],
        [20, 'flowingTime'],
        [80, 'lecture'],
        [50, 'lunch'],
        [40, 'worship'],
        [20, 'break'],
        [20, 'flowingTime'],
        [80, 'lecture'],
        [15, 'break'],
        [20, 'flowingTime'],
        [80, 'lecture'],
        [50, 'groupMeeting'],
        [5, 'dispatch'],
        [20, 'staffDebriefing'],
        [40, 'dinner'],
      ],
      [
        [20, 'breakfast'],
        [30, 'staffWorship'],
        [40, 'teamPreparation'],
        [20, 'worship'],
        [80, 'lecture'],
        [20, 'break'],
        [20, 'flowingTime'],
        [80, 'lecture'],
        [50, 'lunch'],
        [25, 'redHeart'],
        [20, 'fiveKOrientation'],
        [30, 'my5K'],
        [150, 'fiveKOutreach'],
        [30, 'worship'],
        [30, 'fiveKFlag'],
        [20, 'testimony'],
        [50, 'groupMeeting'],
        [5, 'dispatch'],
        [20, 'staffDebriefing'],
        [40, 'dinner'],
      ],
      [
        [20, 'breakfast'],
        [25, 'staffWorship'],
        [30, 'teamPreparation'],
        [20, 'worship'],
        [80, 'lecture'],
        [20, 'break'],
        [15, 'flowingTime'],
        [80, 'lecture'],
        [50, 'jordanDeclaration'],
        [30, 'completionCeremony'],
        [15, 'worship'],
        [5, 'dispatch'],
        [20, 'staffDebriefing'],
      ],
    ];
    const days = [];
    const count = Number(daysCount) || 4;
    for (let index = 0; index < count; index += 1) {
      const template = templates[index] || templates[templates.length - 1];
      days.push({
        start: '07:00',
        items: template.map(([min, contentId]) => ({ id: uid('ev'), min, contentId })),
      });
    }
    return {
      contentItems: normalizeScheduleItems(seed.DEFAULT_SCHEDULE_ITEMS),
      colorMode: 'mode1',
      typography: defaultScheduleTypography(),
      days,
    };
  }

  function defaultScheduleTypography() {
    return {
      title: { size: 24, family: 'Malgun Gothic', bold: true, italic: false },
      day: { size: 23, family: 'Malgun Gothic', bold: true, italic: false },
      date: { size: 20, family: 'Malgun Gothic', bold: true, italic: false },
      event: { size: 16, family: 'Malgun Gothic', bold: true, italic: false },
    };
  }

  function mergeScheduleTypography(value) {
    const base = defaultScheduleTypography();
    return Object.fromEntries(Object.entries(base).map(([key, defaults]) => [key, { ...defaults, ...(value?.[key] || {}) }]));
  }

  function createDefaultReport() {
    return {
      included: reportItemKeys().reduce((map, key) => {
        map[key] = true;
        return map;
      }, {}),
      fontSizes: {
        title: 18,
        item: 13,
        campName: 16,
      },
      printMargin: 16,
      zoom: 72,
      layout: {
        rowOrder: defaultReportRowOrder(),
        rowHeights: {},
      },
    };
  }

  function migrateReport(report) {
    const defaults = createDefaultReport();
    report.included = { ...defaults.included, ...(report.included || {}) };
    if (report.included.date == null && report.included.dayLabel != null) {
      report.included.date = report.included.dayLabel;
    }
    report.fontSizes = { ...defaults.fontSizes, ...(report.fontSizes || {}) };
    report.printMargin = Number.isFinite(Number(report.printMargin)) ? Number(report.printMargin) : defaults.printMargin;
    report.zoom = Number.isFinite(Number(report.zoom)) ? Number(report.zoom) : defaults.zoom;
    report.layout = report.layout || {};
    report.layout.rowOrder = Array.isArray(report.layout.rowOrder) ? report.layout.rowOrder : defaultReportRowOrder();
    report.layout.rowHeights = report.layout.rowHeights || {};
    return report;
  }

  function createDefaultSeating() {
    const firstLayout = {
      id: uid('layout'),
      name: '1일차',
      orientation: 'landscape',
      orientations: {
        landscape: createDefaultSeatingCanvas('landscape'),
        portrait: createDefaultSeatingCanvas('portrait'),
      },
    };
    return {
      activeLayoutId: firstLayout.id,
      layouts: [firstLayout],
    };
  }

  function createDefaultSeatingCanvas(orientation) {
    const landscape = orientation === 'landscape';
    const width = landscape ? 1123 : 794;
    const height = landscape ? 794 : 1123;
    return {
      chairSize: 22,
      arrowSize: 1,
      printMargin: 20,
      mode: 'student',
      groupCount: 3,
      defaultMembers: 8,
      studentCounts: [8, 8, 8],
      staffCounts: seed.STAFF_ROLES.map((role) => ({ ...role, count: 4 })),
      customRoles: [],
      elements: [
        {
          id: uid('el'),
          type: 'stage',
          x: Math.round(width / 2 - 160),
          y: 62,
          width: 320,
          height: 52,
          rotation: 0,
          textKey: 'stage',
        },
        {
          id: uid('el'),
          type: 'chairGroup',
          x: Math.round(width / 2 - 235),
          y: 170,
          cols: 8,
          rows: 10,
          seats: {},
        },
        {
          id: uid('el'),
          type: 'chairGroup',
          x: Math.round(width / 2 + 45),
          y: 170,
          cols: 8,
          rows: 10,
          seats: {},
        },
        {
          id: uid('el'),
          type: 'box',
          x: Math.round(width / 2 - 180),
          y: height - 118,
          width: 110,
          height: 36,
          rotation: 0,
          fontSize: 18,
          textKey: 'administration',
        },
        {
          id: uid('el'),
          type: 'box',
          x: Math.round(width / 2 + 70),
          y: height - 118,
          width: 110,
          height: 36,
          rotation: 0,
          fontSize: 18,
          textKey: 'progress',
        },
        {
          id: uid('el'),
          type: 'door',
          x: Math.round(width / 2 - 45),
          y: height - 58,
          width: 90,
          height: 28,
          rotation: 0,
          textKey: 'door',
        },
      ],
    };
  }

  function createDefaultJordanDeclaration() {
    return {
      title: '요단강선포문',
      mainTitle: "The King's\nFinance Camp",
      subtitleMode: 'auto',
      subtitleText: '',
      subtitleOverrides: {},
      body: '',
      logoSize: 120,
      pdfPerPage: 1,
      backgroundPresetVersion: 2,
      background: {
        saturation: 140,
        brightness: 105,
        contrast: 90,
        opacity: 50,
      },
      items: {
        title: { x: 70, y: 36, width: 500, height: 132, fontSize: 50, fontWeight: 500, fontFamily: 'Arial' },
        subtitle: { x: 205, y: 180, width: 230, height: 42, fontSize: 27, fontWeight: 600, fontFamily: 'Arial' },
        box: { x: 52, y: 242, width: 536, height: 536, opacity: 84, radius: 24 },
        logo: { x: 260, y: 805, width: 120, height: 43 },
      },
    };
  }

  function normalizeJordanDeclaration(declaration) {
    const defaults = createDefaultJordanDeclaration();
    const next = declaration || {};
    next.title = next.title || defaults.title;
    next.mainTitle = next.mainTitle || defaults.mainTitle;
    next.subtitleMode = ['auto', 'custom'].includes(next.subtitleMode) ? next.subtitleMode : defaults.subtitleMode;
    next.subtitleText = next.subtitleText || '';
    next.subtitleOverrides = next.subtitleOverrides || {};
    next.body = next.body || '';
    next.logoSize = clamp(Number(next.logoSize) || defaults.logoSize, 70, 240);
    next.pdfPerPage = [1, 2, 4].includes(Number(next.pdfPerPage)) ? Number(next.pdfPerPage) : defaults.pdfPerPage;
    next.background = next.backgroundPresetVersion === defaults.backgroundPresetVersion
      ? { ...defaults.background, ...(next.background || {}) }
      : { ...defaults.background };
    next.backgroundPresetVersion = defaults.backgroundPresetVersion;
    next.background.saturation = clamp(Number(next.background.saturation) || defaults.background.saturation, 0, 220);
    next.background.brightness = clamp(Number(next.background.brightness) || defaults.background.brightness, 40, 170);
    next.background.contrast = clamp(Number(next.background.contrast) || defaults.background.contrast, 40, 190);
    next.background.opacity = clamp(Number(next.background.opacity) || defaults.background.opacity, 20, 100);
    next.items = { ...defaults.items, ...(next.items || {}) };
    Object.keys(defaults.items).forEach((key) => {
      next.items[key] = { ...defaults.items[key], ...(next.items[key] || {}) };
    });
    next.items.logo.width = clamp(Number(next.items.logo.width) || next.logoSize, 70, 240);
    next.items.logo.height = Math.round(next.items.logo.width * 0.358);
    next.logoSize = next.items.logo.width;
    return next;
  }

  function migrateSeating(seating) {
    seating.activeLayoutId = seating.activeLayoutId || seating.layouts?.[0]?.id || '';
    seating.layouts = Array.isArray(seating.layouts) && seating.layouts.length ? seating.layouts : createDefaultSeating().layouts;
    seating.layouts.forEach((layout) => {
      layout.orientation = layout.orientation || 'landscape';
      layout.orientations = layout.orientations || {};
      ['landscape', 'portrait'].forEach((orientation) => {
        layout.orientations[orientation] = layout.orientations[orientation] || createDefaultSeatingCanvas(orientation);
        const canvas = layout.orientations[orientation];
        canvas.chairSize = clamp(Number(canvas.chairSize) || 22, 12, 42);
        canvas.arrowSize = clamp(Number(canvas.arrowSize) || 1, 0.6, 2.4);
        canvas.printMargin = clamp(Number(canvas.printMargin) || 20, 0, 80);
        canvas.elements = Array.isArray(canvas.elements) ? canvas.elements : [];
        canvas.elements.forEach((element) => {
          if (['stage', 'door', 'box', 'text'].includes(element.type)) {
            element.fontSize = clamp(Number(element.fontSize) || (element.type === 'stage' ? 24 : 18), 8, 72);
          }
          if (element.type === 'box') {
            element.color = element.color || '#ffffff';
          }
        });
      });
    });
  }

  function renderAll() {
    renderTopbar();
    renderViews();
  }

  function renderViews() {
    document.querySelectorAll('.menu-tab').forEach((button) => {
      button.classList.toggle('is-active', button.dataset.view === state.view);
    });
    [els.scheduleView, els.reportView, els.seatingView, els.jordanView].forEach((view) => view.classList.remove('is-active'));
    if (state.view === 'schedule') {
      els.scheduleView.classList.add('is-active');
      renderSchedule();
    }
    if (state.view === 'report') {
      els.reportView.classList.add('is-active');
      renderReport();
    }
    if (state.view === 'seating') {
      els.seatingView.classList.add('is-active');
      renderSeating();
    }
    if (state.view === 'jordan') {
      els.jordanView.classList.add('is-active');
      renderJordanDeclaration();
    }
  }

  function renderTopbar() {
    const years = Array.from(new Set(sortedCamps().map(getCampYear))).filter(Boolean);
    if (!years.includes(state.selectedYear)) state.selectedYear = years[0] || '';
    els.yearSelect.innerHTML = years.map((year) => optionHtml(year, year, year === state.selectedYear)).join('');

    const camps = sortedCamps().filter((camp) => getCampYear(camp) === state.selectedYear);
    if (!camps.some((camp) => camp.id === state.selectedCampId) && camps[0]) {
      selectCamp(camps[0].id, false);
    }
    els.campSelect.innerHTML = camps.map((camp) => optionHtml(camp.id, campListLabel(camp), camp.id === state.selectedCampId)).join('');

    const camp = currentCamp();
    const languages = orderLanguages(camp?.languages || ['ko', 'en']);
    if (!languages.includes(state.language)) state.language = languages[0] || 'ko';
    els.languageSelect.innerHTML = languages
      .map((code) => optionHtml(code, languageLabel(code), code === state.language))
      .join('');

    els.addCampButton.textContent = '신규캠프추가';
    els.sharedUploadButton.textContent = '공유저장';
    els.sharedUploadButton.hidden = !(storage.isSharedEnabled && storage.isSharedEnabled());
    els.editButton.classList.toggle('is-active', state.editMode);
    els.editButton.textContent = state.editMode ? '수정중' : '수정';
  }

  function selectCamp(id, shouldSave = true) {
    const previousCampId = state.selectedCampId;
    const isChangingCamp = Boolean(previousCampId && id && previousCampId !== id);
    state.selectedCampId = id;
    state.db.activeCampId = id;
    const camp = currentCamp();
    state.selectedYear = getCampYear(camp);
    state.language = orderLanguages(camp?.languages || ['ko', 'en'])[0] || 'ko';
    state.seating.selectedIds = [];
    if (isChangingCamp && state.editAuthorizedCampId !== id) {
      revokeEditMode();
      state.scheduleUndo = [];
      state.seatingUndo = [];
      hideCampEditor();
      hideTranslationEditor();
      closeModal();
      hideContextMenu();
    }
    if (shouldSave) saveDatabase();
  }

  function revokeEditMode() {
    state.editMode = false;
    state.editAuthorizedCampId = '';
  }

  function currentCamp() {
    return state.db?.camps.find((camp) => camp.id === state.selectedCampId) || state.db?.camps[0] || null;
  }

  function sortedCamps() {
    return [...(state.db?.camps || [])].sort((a, b) => new Date(a.campStartDate) - new Date(b.campStartDate));
  }

  function showCampEditor(mode) {
    const camp = currentCamp();
    state.formCountryCode = mode === 'edit' && camp ? camp.countryCode : 'BR';
    state.campFormDraft = null;
    state.formLanguages = mode === 'edit' && camp ? [...camp.languages] : defaultLanguagesForCountry(state.formCountryCode);
    renderCampEditor(mode);
    els.campEditor.hidden = false;
  }

  function hideCampEditor() {
    state.campFormDraft = null;
    els.campEditor.hidden = true;
    els.campEditor.innerHTML = '';
  }

  function requestEditAuthorization() {
    const camp = currentCamp();
    if (!camp) return;
    els.modalLayer.hidden = false;
    els.modalLayer.innerHTML = `
      <div class="modal auth-modal">
        <div class="modal-header">
          <strong>수정 확인</strong>
          <button type="button" class="small-button" data-modal-action="close">X</button>
        </div>
        <div class="modal-body">
          <label>액팅간사님 성함
            <input class="compact-input" type="text" data-edit-password placeholder="성명 3자">
          </label>
        </div>
        <div class="modal-footer">
          <button type="button" class="blue-button" data-modal-action="confirm-edit">확인</button>
        </div>
      </div>
    `;

    const input = els.modalLayer.querySelector('[data-edit-password]');
    const confirm = () => {
      const value = String(input.value || '').replace(/\s/g, '');
      const required = String(camp.actingStaffName || '').replace(/\s/g, '').slice(0, 3);
      if (value !== required) {
        notify('액팅간사님 성함이 맞지 않습니다.', 'error');
        input.focus();
        input.select();
        return;
      }
      closeModal();
      state.editMode = true;
      state.editAuthorizedCampId = camp.id;
      renderTopbar();
      showCampEditor('edit');
      renderViews();
    };

    els.modalLayer.onclick = (event) => {
      const action = event.target.dataset.modalAction;
      if (action === 'close') closeModal();
      if (action === 'confirm-edit') confirm();
    };
    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        confirm();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        closeModal();
      }
    });
    setTimeout(() => input.focus(), 0);
  }

  function renderCampEditor(mode) {
    const camp = mode === 'edit' ? currentCamp() : null;
    const isEdit = mode === 'edit';
    const draft = state.campFormDraft || {};
    const country = getCountry(draft.countryCode || state.formCountryCode || camp?.countryCode || 'BR') || seed.COUNTRIES[0];
    const languageChips = orderLanguages(state.formLanguages)
      .map((code) => `
        <span class="language-chip" data-code="${escapeHtml(code)}">
          ${escapeHtml(languageLabel(code))}
          ${code === 'ko' || code === 'en' ? '' : '<button type="button" data-action="remove-language">X</button>'}
        </span>
      `)
      .join('');
    const staffFields = isEdit ? '' : `
      <label class="acting-name-field">액팅간사님 성함
        <input name="actingStaffName" type="text" maxlength="3" placeholder="성명 3자" value="${escapeAttr(draft.actingStaffName ?? '')}">
      </label>
      <label class="acting-birth-field">생년월일
        <input name="actingStaffBirth" type="text" maxlength="6" inputmode="numeric" placeholder="000000" value="${escapeAttr(draft.actingStaffBirth ?? '')}">
      </label>
    `;

    els.campEditor.innerHTML = `
      <form class="camp-form" data-mode="${mode}">
        <label>기수
          <input name="generation" type="number" min="1" value="${escapeAttr(draft.generation ?? camp?.generation ?? nextGeneration())}">
        </label>
        <label>국가
          <input name="country" list="countryDatalist" value="${escapeAttr(country.ko)} / ${escapeAttr(country.en)}">
        </label>
        <label>선교 시작일
          <input name="missionStartDate" type="date" value="${escapeAttr(draft.missionStartDate ?? camp?.missionStartDate ?? '')}">
        </label>
        <label>선교 종료일
          <input name="missionEndDate" type="date" value="${escapeAttr(draft.missionEndDate ?? camp?.missionEndDate ?? '')}">
        </label>
        <label>캠프 시작일
          <input name="campStartDate" type="date" value="${escapeAttr(draft.campStartDate ?? camp?.campStartDate ?? todayIso())}">
        </label>
        <label>캠프 일수
          <input name="campDays" type="number" min="1" max="12" value="${escapeAttr(draft.campDays ?? camp?.campDays ?? 4)}">
        </label>
        ${staffFields}
        <label class="language-field">언어
          <span class="language-control-row">
            <details class="language-picker">
              <summary>추가 언어 ${orderLanguages(state.formLanguages).length}개</summary>
              <span class="language-chip-row">${languageChips}</span>
            </details>
            <button type="button" class="small-button" data-action="add-language">언어추가</button>
          </span>
        </label>
        <div class="inline-row camp-form-actions">
          <button type="submit" class="blue-button">${mode === 'add' ? '추가' : '반영'}</button>
          <button type="button" class="ghost-button" data-action="close-camp-editor">닫기</button>
          ${mode === 'edit' ? '<button type="button" class="danger-button" data-action="delete-camp">삭제</button>' : ''}
        </div>
      </form>
    `;

    els.campEditor.querySelector('form').addEventListener('submit', onCampFormSubmit);
  }

  function onCampEditorClick(event) {
    const action = event.target.dataset.action;
    if (!action) return;

    if (action === 'close-camp-editor') {
      hideCampEditor();
      return;
    }

    if (action === 'remove-language') {
      state.campFormDraft = readCampFormDraft(event.target.closest('form'));
      const chip = event.target.closest('.language-chip');
      state.formLanguages = orderLanguages(state.formLanguages.filter((code) => code !== chip.dataset.code));
      renderCampEditor(els.campEditor.querySelector('form').dataset.mode);
      return;
    }

    if (action === 'add-language') {
      state.campFormDraft = readCampFormDraft(event.target.closest('form'));
      openLanguagePickerModal(els.campEditor.querySelector('form').dataset.mode);
      return;
    }

    if (action === 'add-recommended-language') {
      state.campFormDraft = readCampFormDraft(event.target.closest('form'));
      state.formLanguages = orderLanguages([...state.formLanguages, event.target.dataset.code]);
      renderCampEditor(els.campEditor.querySelector('form').dataset.mode);
      return;
    }

    if (action === 'delete-camp') {
      deleteCurrentCamp();
    }
  }

  function onCampEditorChange(event) {
    if (event.target.name === 'country') {
      updateCampEditorCountry(event.target);
    }
  }

  function onCampEditorInput(event) {
    if (event.target.name === 'country') {
      updateCampEditorCountry(event.target);
    }
  }

  function updateCampEditorCountry(input) {
    const country = parseCountryInput(input.value);
    if (!country || country.code === state.formCountryCode) return;
    const form = input.closest('form');
    state.campFormDraft = {
      ...readCampFormDraft(form),
      countryCode: country.code,
    };
    state.formCountryCode = country.code;
    state.formLanguages = orderLanguages(['ko', ...country.languages, 'en']);
    renderCampEditor(form.dataset.mode);
  }

  function readCampFormDraft(form) {
    if (!form) return {};
    const formData = new FormData(form);
    const country = parseCountryInput(formData.get('country')) || getCountry(state.formCountryCode) || seed.COUNTRIES[0];
    return {
      generation: String(formData.get('generation') || ''),
      countryCode: country.code,
      missionStartDate: String(formData.get('missionStartDate') || ''),
      missionEndDate: String(formData.get('missionEndDate') || ''),
      campStartDate: String(formData.get('campStartDate') || ''),
      campDays: String(formData.get('campDays') || ''),
      actingStaffName: String(formData.get('actingStaffName') || ''),
      actingStaffBirth: String(formData.get('actingStaffBirth') || ''),
    };
  }

  function openLanguagePickerModal(mode) {
    const selected = new Set(orderLanguages(state.formLanguages.length ? state.formLanguages : ['ko', 'en']));
    selected.add('ko');
    selected.add('en');
    const options = seed.LANGUAGES.map((language) => {
      const fixed = language.code === 'ko' || language.code === 'en';
      const label = languageLabel(language.code);
      return `
        <label class="check-pill language-option" data-language-label="${escapeAttr(label.toLowerCase())}">
          <input type="checkbox" data-language-option value="${escapeAttr(language.code)}" ${selected.has(language.code) ? 'checked' : ''} ${fixed ? 'disabled' : ''}>
          <span>${escapeHtml(label)}</span>
        </label>
      `;
    }).join('');

    els.modalLayer.hidden = false;
    els.modalLayer.innerHTML = `
      <div class="modal language-modal">
        <div class="modal-header">
          <strong>언어추가</strong>
          <button type="button" class="small-button" data-modal-action="close">X</button>
        </div>
        <div class="modal-body">
          <div class="language-modal-tools">
            <input class="compact-input" data-language-filter placeholder="팝업 안에서 언어 찾기">
          </div>
          <div class="language-modal-list">${options}</div>
        </div>
        <div class="modal-footer">
          <button type="button" class="ghost-button" data-modal-action="select-all-languages">전체선택</button>
          <button type="button" class="blue-button" data-modal-action="apply-languages">추가 반영</button>
        </div>
      </div>
    `;

    els.modalLayer.onclick = (event) => {
      const action = event.target.dataset.modalAction;
      if (action === 'close') closeModal();
      if (action === 'select-all-languages') {
        els.modalLayer.querySelectorAll('[data-language-option]').forEach((input) => {
          input.checked = true;
        });
      }
      if (action === 'apply-languages') {
        const checked = Array.from(els.modalLayer.querySelectorAll('[data-language-option]'))
          .filter((input) => input.checked)
          .map((input) => input.value);
        state.formLanguages = orderLanguages(['ko', ...checked, 'en']);
        closeModal();
        renderCampEditor(mode);
      }
    };

    els.modalLayer.oninput = (event) => {
      if (!event.target.matches('[data-language-filter]')) return;
      const keyword = event.target.value.trim().toLowerCase();
      els.modalLayer.querySelectorAll('[data-language-label]').forEach((label) => {
        label.hidden = keyword && !label.dataset.languageLabel.includes(keyword);
      });
    };

    setTimeout(() => els.modalLayer.querySelector('[data-language-filter]')?.focus(), 0);
  }

  function onCampFormSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const mode = form.dataset.mode;
    const formData = new FormData(form);
    const country = parseCountryInput(formData.get('country')) || getCountry(state.formCountryCode) || seed.COUNTRIES[0];
    const rawActingName = String(formData.get('actingStaffName') || '').trim();
    const rawActingBirth = String(formData.get('actingStaffBirth') || '').replace(/\D/g, '').slice(0, 6);
    let actingName = rawActingName;
    let actingBirth = rawActingBirth;

    if (mode === 'edit') {
      const camp = currentCamp();
      actingName = rawActingName || camp.actingStaffName || '';
      actingBirth = rawActingBirth || camp.actingStaffBirth || '';
      if (rawActingBirth && rawActingBirth.length !== 6) {
        alert('액팅간사님 생년월일 6자리를 입력해주세요.');
        return;
      }
      Object.assign(camp, buildCampFields(formData, country, actingName, actingBirth));
      adjustCampDayDocuments(camp);
      selectCamp(camp.id, false);
    } else {
      if (!actingName) {
        alert('액팅간사님 성함을 입력해주세요.');
        return;
      }
      if (actingBirth.length !== 6) {
        alert('액팅간사님 생년월일 6자리를 입력해주세요.');
        return;
      }
      const camp = {
        id: uid('camp'),
        ...buildCampFields(formData, country, actingName, actingBirth),
        customTranslations: {},
        schedule: createDefaultSchedule(Number(formData.get('campDays')) || 4),
        report: createDefaultReport(),
        seating: createDefaultSeating(),
        jordanDeclaration: createDefaultJordanDeclaration(),
      };
      state.db.camps.push(camp);
      selectCamp(camp.id, false);
    }

    saveDatabase();
    if (mode === 'edit') {
      notify('반영되었습니다.');
      renderTopbar();
      showCampEditor('edit');
      renderViews();
      return;
    }
    hideCampEditor();
    renderAll();
  }

  function buildCampFields(formData, country, actingName, actingBirth) {
    const days = Math.max(1, Number(formData.get('campDays')) || 4);
    return {
      generation: Math.max(1, Number(formData.get('generation')) || 1),
      countryCode: country.code,
      missionStartDate: String(formData.get('missionStartDate') || ''),
      missionEndDate: String(formData.get('missionEndDate') || ''),
      campStartDate: String(formData.get('campStartDate') || todayIso()),
      campDays: days,
      actingStaffName: actingName,
      actingStaffBirth: actingBirth,
      languages: orderLanguages(state.formLanguages.length ? state.formLanguages : defaultLanguagesForCountry(country.code)),
    };
  }

  function adjustCampDayDocuments(camp) {
    while (camp.schedule.days.length < camp.campDays) {
      camp.schedule.days.push({
        start: '07:00',
        items: [
          { id: uid('ev'), min: 20, contentId: 'breakfast' },
          { id: uid('ev'), min: 30, contentId: 'worship' },
          { id: uid('ev'), min: 80, contentId: 'lecture' },
          { id: uid('ev'), min: 50, contentId: 'groupMeeting' },
        ],
      });
    }
    camp.schedule.days = camp.schedule.days.slice(0, camp.campDays);
  }

  function deleteCurrentCamp() {
    const camp = currentCamp();
    if (!camp) return;
    if (!confirm('정말 삭제할까요?')) return;
    const birth = prompt('액팅간사님 생년월일 6자리를 입력해주세요.');
    if (birth !== camp.actingStaffBirth) {
      alert('생년월일이 맞지 않습니다.');
      return;
    }
    state.db.camps = state.db.camps.filter((item) => item.id !== camp.id);
    if (!state.db.camps.length) {
      state.db.camps.push(createCampFromSeed(seed.SAMPLE_CAMPS[0]));
    }
    selectCamp(sortedCamps()[0].id, false);
    saveDatabase();
    hideCampEditor();
    renderAll();
  }

  function renderSchedule() {
    const camp = currentCamp();
    if (!camp) return;
    const exportTargets = scheduleTargetCheckboxes(camp);
    const languages = languageCheckboxes(camp, 'schedule-export-lang');
    const sidebar = state.editMode ? scheduleEditSidebarHtml(camp) : '';
    const pageSize = scheduleLandscapeSize();
    const collapsedClass = state.editMode && state.scheduleSidebarCollapsed ? 'is-sidebar-collapsed' : '';
    const shellStyle = `--schedule-page-width:${pageSize.width}px;--schedule-page-height:${pageSize.height}px`;
    els.scheduleView.innerHTML = `
      <div class="schedule-shell ${state.editMode ? 'has-sidebar' : ''} ${collapsedClass}" style="${shellStyle}">
        <div class="schedule-main">
          <div class="document-toolbar">
            <div class="toolbar-left">
              <span class="muted">${state.editMode ? '수정 모드' : '보기 모드'}</span>
            </div>
            <div class="toolbar-right">
              <span class="muted">Ctrl+드래그 복제 · Ctrl+Z 실행취소</span>
            </div>
          </div>
          <div class="schedule-canvas" data-schedule-canvas data-page-width="${pageSize.width}" data-page-height="${pageSize.height}">
            <div class="schedule-wrap ${scheduleColorMode(camp)}" id="scheduleDocument" style="--schedule-page-width:${pageSize.width}px;--schedule-page-height:${pageSize.height}px;${scheduleTypographyVars(camp)}">
              <div class="schedule-title">${escapeHtml(scheduleTitle(camp))}<small>${escapeHtml(scheduleLanguageSuffix())}</small></div>
              ${scheduleTableHtml(camp)}
            </div>
          </div>
        </div>
        ${sidebar}
      </div>
      <div class="export-panel schedule-export-panel">
        <div class="export-group">
          <strong>내보내기 대상</strong>
          <button type="button" class="small-button" data-action="select-all-schedule-targets">전체선택</button>
          <span class="check-list">${exportTargets}</span>
        </div>
        <div class="export-group">
          <strong>언어</strong>
          <button type="button" class="small-button" data-action="select-all-schedule-languages">전체선택</button>
          <span class="check-list">${languages}</span>
        </div>
        <div class="export-group">
          <button type="button" class="blue-button" data-action="copy-schedule">클립보드 복사</button>
          <button type="button" class="blue-button" data-action="png-schedule">PNG 저장</button>
          <button type="button" class="blue-button" data-action="excel-schedule">엑셀 내보내기</button>
          <button type="button" class="blue-button" data-action="pdf-schedule">PDF 저장</button>
        </div>
      </div>
    `;
    observeScheduleCanvas();
  }

  function scheduleEditSidebarHtml(camp) {
    const collapsed = state.scheduleSidebarCollapsed;
    return `
      <aside class="schedule-sidebar ${collapsed ? 'is-collapsed' : ''}">
        <div class="schedule-sidebar-header">
          <button type="button" class="small-button schedule-sidebar-toggle" data-action="toggle-schedule-sidebar" title="${collapsed ? '사이드바 펼치기' : '사이드바 접기'}">${collapsed ? '<' : '>'}</button>
        </div>
        <div class="schedule-sidebar-body">
          <section class="side-section">
            <strong>색상모드</strong>
            ${scheduleColorModeControl(camp)}
          </section>
          <section class="side-section">
            <strong>글자 설정</strong>
            ${scheduleTypographyControls(camp)}
          </section>
          <section class="side-section">
            <strong>리스트 관리</strong>
            <button type="button" class="blue-button full-button" data-action="open-list-manager">리스트 관리 열기</button>
          </section>
        </div>
      </aside>
    `;
  }

  function observeScheduleCanvas() {
    if (scheduleCanvasObserver) {
      scheduleCanvasObserver.disconnect();
      scheduleCanvasObserver = null;
    }

    const canvas = els.scheduleView.querySelector('[data-schedule-canvas]');
    const documentEl = els.scheduleView.querySelector('#scheduleDocument');
    if (!canvas || !documentEl) return;

    const applyScale = () => {
      const pageWidth = Number(canvas.dataset.pageWidth) || scheduleLandscapeSize().width;
      const visibleWidth = canvas.getBoundingClientRect().width || pageWidth;
      const scale = Math.min(1, visibleWidth / pageWidth);
      canvas.style.setProperty('--schedule-scale', String(scale));
    };

    applyScale();
    if (window.ResizeObserver) {
      scheduleCanvasObserver = new ResizeObserver(applyScale);
      scheduleCanvasObserver.observe(canvas);
    }
    requestAnimationFrame(applyScale);
  }

  function scheduleColorModeControl(camp) {
    const mode = scheduleColorMode(camp);
    return `
      <span class="segmented compact-segmented" aria-label="시간표 색상 모드">
        <button type="button" class="${mode === 'mode1' ? 'is-active' : ''}" data-action="set-schedule-color-mode" data-mode="mode1">색상 모드 1</button>
        <button type="button" class="${mode === 'mode2' ? 'is-active' : ''}" data-action="set-schedule-color-mode" data-mode="mode2">색상 모드 2</button>
      </span>
    `;
  }

  function scheduleTypographyControls(camp) {
    const labels = {
      title: '캠프명',
      day: 'N일차',
      date: '날짜',
      event: '시간표',
    };
    const typography = mergeScheduleTypography(camp.schedule.typography);
    const rows = Object.entries(labels).map(([key, label]) => {
      const item = typography[key];
      return `
        <div class="schedule-style-row">
          <strong>${escapeHtml(label)}</strong>
          <label>크기
            <input type="number" min="9" max="48" data-schedule-style="${key}" data-style-field="size" value="${escapeAttr(item.size)}">
          </label>
          <label>글꼴
            <select data-schedule-style="${key}" data-style-field="family">
              ${scheduleFontOptions(item.family)}
            </select>
          </label>
          <label class="check-line"><input type="checkbox" data-schedule-style="${key}" data-style-field="bold" ${item.bold ? 'checked' : ''}> Bold</label>
          <label class="check-line"><input type="checkbox" data-schedule-style="${key}" data-style-field="italic" ${item.italic ? 'checked' : ''}> 기울임</label>
        </div>
      `;
    }).join('');
    return `<div class="schedule-style-panel">${rows}</div>`;
  }

  function scheduleFontOptions(selected) {
    return [
      ['Malgun Gothic', '맑은 고딕'],
      ['Arial', 'Arial'],
      ['Georgia', 'Georgia'],
      ['Times New Roman', 'Times New Roman'],
      ['Courier New', 'Courier New'],
    ].map(([value, label]) => optionHtml(value, label, value === selected)).join('');
  }

  function scheduleInlineListManagerHtml(camp) {
    const mode = scheduleColorMode(camp);
    const palette = schedulePalette(mode);
    const rows = camp.schedule.contentItems.map((item, index) => {
      const visual = scheduleItemVisual(camp, { contentId: item.id }, 0);
      const removable = isCustomScheduleItem(item);
      return `
        <div class="schedule-list-row">
          <input class="compact-input" data-schedule-list-index="${index}" data-list-field="text" value="${escapeAttr(scheduleBaseLabelFromItem(item))}">
          <div class="color-palette compact-palette">
            ${palette.map((color) => `
              <button type="button" class="color-chip ${visual.background.toLowerCase() === color.toLowerCase() ? 'is-selected' : ''}" style="background:${color}" data-action="set-schedule-list-color" data-list-index="${index}" data-color="${color}" aria-label="색상"></button>
            `).join('')}
          </div>
          ${removable ? `<button type="button" class="list-delete-button" data-action="delete-schedule-list-item" data-list-index="${index}" aria-label="항목 삭제">X</button>` : '<span></span>'}
        </div>
      `;
    }).join('');
    return `
      <div class="schedule-list-panel">
        ${rows}
        <div class="inline-row">
          <button type="button" class="small-button" data-action="add-schedule-list-item">내용추가</button>
          <button type="button" class="small-button" data-action="restore-schedule-list-items">기존 리스트 복구</button>
        </div>
      </div>
    `;
  }

  function schedulePalette(mode = scheduleColorMode()) {
    if (mode === 'mode2') {
      return ['#ffffff', '#f5ded2', '#4b9bd7', '#fff200', '#9800d8', '#93c47d', '#f09a25', '#d83a24', '#d7a5bf', '#ffc000'];
    }
    return seed.SCHEDULE_COLORS;
  }

  function normalizeScheduleItems(items = seed.DEFAULT_SCHEDULE_ITEMS) {
    return (items.length ? items : seed.DEFAULT_SCHEDULE_ITEMS).map((item) => {
      const defaults = seed.DEFAULT_SCHEDULE_ITEMS.find((defaultItem) => defaultItem.id === item.id) || {};
      const color = item.color || defaults.color || '#ffffff';
      return {
        ...defaults,
        ...item,
        color,
        mode2Color: item.mode2Color || defaultScheduleMode2Color(item.id) || color,
        labels: item.labels || {},
      };
    });
  }

  function scheduleTypographyVars(camp) {
    const typography = mergeScheduleTypography(camp.schedule.typography);
    return Object.entries(typography).map(([key, item]) => {
      const cssKey = key === 'title' ? 'title' : key === 'event' ? 'event' : key;
      return [
        `--schedule-${cssKey}-size:${Number(item.size) || 16}px`,
        `--schedule-${cssKey}-font:'${cssString(item.family || 'Malgun Gothic')}'`,
        `--schedule-${cssKey}-weight:${item.bold ? 900 : 500}`,
        `--schedule-${cssKey}-style:${item.italic ? 'italic' : 'normal'}`,
      ].join(';');
    }).join(';');
  }

  function scheduleTableHtml(camp, options = {}) {
    const lang = options.lang || state.language;
    const dayIndexes = options.dayIndexes || camp.schedule.days.map((day, index) => index);
    const days = dayIndexes
      .map((index) => ({ day: camp.schedule.days[index], index }))
      .filter((entry) => entry.day);
    const mode = scheduleColorMode(camp);
    const lectureNumbers = getLectureNumbers(camp);
    const typography = mergeScheduleTypography(camp.schedule.typography);
    const minutePx = scheduleMinutePixel(days, camp, lang, lectureNumbers);
    const pageStyle = `--schedule-day-count:${days.length || 1};--schedule-page-width:${schedulePageWidth(days.length)}px`;
    const columns = days.map(({ day, index: dayIndex }) => {
      const dayColor = scheduleDayColor(dayIndex, mode);
      const dayTextColor = textColorForBackground(dayColor);
      const rows = day.items.map((item, itemIndex) => {
        const range = timeRange(day, itemIndex);
        const label = scheduleContentLabel(camp, item, lectureNumbers[item.id], lang);
        const visual = scheduleItemVisual(camp, item, dayIndex);
        const height = scheduleEventHeight(item.min, minutePx, label, typography.event);
        const isDraggable = !options.staticExport && state.editMode;
        const common = `data-day="${dayIndex}" data-index="${itemIndex}" data-event-id="${escapeAttr(item.id)}" draggable="${isDraggable ? 'true' : 'false'}" style="background:${escapeAttr(visual.background)};color:${escapeAttr(visual.color)}"`;
        return `
          <div class="schedule-event-row" style="min-height:${height}px">
            <div class="schedule-event-cell schedule-time-cell" ${common} data-field="time">${escapeHtml(range)}</div>
            <div class="schedule-event-cell schedule-min-cell" ${common} data-field="min">${escapeHtml(String(item.min))}</div>
            <div class="schedule-event-cell schedule-content-cell" ${common} data-field="content" data-term="${escapeAttr(item.contentId)}">${escapeHtml(label)}</div>
          </div>
        `;
      }).join('');
      return `
        <section class="schedule-day-column" data-day="${dayIndex}" data-index="${day.items.length}">
          <div class="schedule-day-head" style="background:${escapeAttr(dayColor)};color:${escapeAttr(dayTextColor)}">${escapeHtml(dayLabel(dayIndex + 1, lang))}</div>
          <div class="schedule-date-head" style="background:${escapeAttr(dayColor)};color:${escapeAttr(dayTextColor)}">${escapeHtml(scheduleDayDateLabel(camp, dayIndex, lang))}</div>
          <div class="schedule-subheads">
            <div>${escapeHtml(t('time', lang))}</div>
            <div>${escapeHtml(t('min', lang))}</div>
            <div>${escapeHtml(t('content', lang))}</div>
          </div>
          <div class="schedule-day-body" data-day="${dayIndex}" data-index="${day.items.length}">
            ${rows}
          </div>
        </section>
      `;
    }).join('');
    return `<div class="schedule-grid ${mode}" style="${pageStyle}">${columns}</div>`;
  }

  function onScheduleClick(event) {
    const action = event.target.dataset.action;
    if (!action) return;
    if (action === 'toggle-schedule-sidebar') {
      state.scheduleSidebarCollapsed = !state.scheduleSidebarCollapsed;
      renderSchedule();
      return;
    }
    if (action === 'open-list-manager') openListManager();
    if (action === 'select-all-schedule-targets') toggleAll('.schedule-export-target', els.scheduleView);
    if (action === 'select-all-schedule-languages') toggleAll('.schedule-export-lang', els.scheduleView);
    if (action === 'set-schedule-color-mode') {
      pushScheduleUndo();
      currentCamp().schedule.colorMode = event.target.dataset.mode || 'mode1';
      saveDatabase();
      renderSchedule();
    }
    if (action === 'set-schedule-list-color') {
      setScheduleListColor(Number(event.target.dataset.listIndex), event.target.dataset.color);
    }
    if (action === 'add-schedule-list-item') {
      const camp = currentCamp();
      pushScheduleUndo();
      camp.schedule.contentItems.push({
        id: uid('custom'),
        custom: true,
        color: '#ffffff',
        mode2Color: '#ffffff',
        labels: { ko: '새 내용' },
      });
      saveDatabase();
      renderSchedule();
    }
    if (action === 'restore-schedule-list-items') {
      pushScheduleUndo();
      currentCamp().schedule.contentItems = normalizeScheduleItems(seed.DEFAULT_SCHEDULE_ITEMS);
      saveDatabase();
      renderSchedule();
    }
    if (action === 'delete-schedule-list-item') {
      const camp = currentCamp();
      const index = Number(event.target.dataset.listIndex);
      const item = camp.schedule.contentItems[index];
      if (item && isCustomScheduleItem(item)) {
        pushScheduleUndo();
        camp.schedule.contentItems.splice(index, 1);
        saveDatabase();
        renderSchedule();
      }
    }
    if (action === 'copy-schedule') exportScheduleClipboard();
    if (action === 'png-schedule') exportSchedulePng();
    if (action === 'pdf-schedule') exportSchedulePdf();
    if (action === 'excel-schedule') exportScheduleExcel();
  }

  function onScheduleChange(event) {
    const input = event.target.closest('[data-schedule-style]');
    if (input) {
      updateScheduleTypographyInput(input);
      return;
    }
    const listInput = event.target.closest('[data-schedule-list-index][data-list-field]');
    if (listInput) updateScheduleListText(listInput);
  }

  function onScheduleInput(event) {
    const styleInput = event.target.closest('[data-schedule-style]');
    if (styleInput?.dataset.styleField === 'size') {
      updateScheduleTypographyInput(styleInput, false);
      return;
    }
    const listInput = event.target.closest('[data-schedule-list-index][data-list-field]');
    if (listInput) updateScheduleListText(listInput, false);
  }

  function updateScheduleTypographyInput(input, shouldRender = true) {
    const camp = currentCamp();
    const key = input.dataset.scheduleStyle;
    const field = input.dataset.styleField;
    camp.schedule.typography = mergeScheduleTypography(camp.schedule.typography);
    const target = camp.schedule.typography[key];
    if (!target) return;
    if (shouldRender) pushScheduleUndo();
    if (field === 'size') {
      target.size = clamp(Number(input.value) || target.size, 9, 48);
    } else if (field === 'family') {
      target.family = input.value;
    } else if (field === 'bold') {
      target.bold = input.checked;
    } else if (field === 'italic') {
      target.italic = input.checked;
    }
    saveDatabase();
    if (shouldRender) renderSchedule();
    else applyScheduleTypographyToDocument(camp);
  }

  function updateScheduleListText(input, shouldRender = false) {
    const camp = currentCamp();
    const item = camp.schedule.contentItems[Number(input.dataset.scheduleListIndex)];
    if (!item) return;
    item.labels = item.labels || {};
    item.labels[state.language] = input.value.trim() || scheduleBaseLabel(camp, item);
    saveDatabase();
    if (shouldRender) renderSchedule();
  }

  function setScheduleListColor(index, color) {
    const camp = currentCamp();
    const item = camp.schedule.contentItems[index];
    if (!item) return;
    pushScheduleUndo();
    if (scheduleColorMode(camp) === 'mode2') item.mode2Color = color;
    else item.color = color;
    saveDatabase();
    renderSchedule();
  }

  function applyScheduleTypographyToDocument(camp) {
    const doc = document.getElementById('scheduleDocument');
    if (doc) {
      scheduleTypographyVars(camp).split(';').filter(Boolean).forEach((part) => {
        const [name, ...valueParts] = part.split(':');
        doc.style.setProperty(name, valueParts.join(':'));
      });
    }
  }

  function onScheduleDragStart(event) {
    const cell = event.target.closest('[data-event-id]');
    if (!state.editMode || !cell) {
      event.preventDefault();
      return;
    }
    state.scheduleDrag = {
      day: Number(cell.dataset.day),
      index: Number(cell.dataset.index),
      copy: event.ctrlKey,
    };
    event.dataTransfer.effectAllowed = 'copyMove';
  }

  function onScheduleDragOver(event) {
    const cell = event.target.closest('[data-day]');
    if (!state.editMode || !state.scheduleDrag || !cell) return;
    event.preventDefault();
    cell.classList.add('is-drop-target');
  }

  function onScheduleDragLeave(event) {
    const cell = event.target.closest('[data-day]');
    if (cell) cell.classList.remove('is-drop-target');
  }

  function onScheduleDrop(event) {
    const cell = event.target.closest('[data-day]');
    if (!state.editMode || !state.scheduleDrag || !cell) return;
    event.preventDefault();
    document.querySelectorAll('.is-drop-target').forEach((node) => node.classList.remove('is-drop-target'));
    const camp = currentCamp();
    const source = state.scheduleDrag;
    const targetDayIndex = Number(cell.dataset.day);
    let targetIndex = Number(cell.dataset.index);
    const sourceDay = camp.schedule.days[source.day];
    const targetDay = camp.schedule.days[targetDayIndex];
    const item = sourceDay.items[source.index];
    if (!item) return;
    pushScheduleUndo();
    const nextItem = source.copy ? { ...clone(item), id: uid('ev') } : sourceDay.items.splice(source.index, 1)[0];
    if (!source.copy && source.day === targetDayIndex && targetIndex > source.index) {
      targetIndex -= 1;
    }
    targetDay.items.splice(Math.max(0, targetIndex), 0, nextItem);
    state.scheduleDrag = null;
    saveDatabase();
    renderSchedule();
  }

  function onScheduleDoubleClick(event) {
    if (!state.editMode) return;
    const cell = event.target.closest('[data-event-id]');
    if (!cell) return;
    const camp = currentCamp();
    const day = camp.schedule.days[Number(cell.dataset.day)];
    const item = day.items[Number(cell.dataset.index)];
    if (!day || !item) return;
    const field = cell.dataset.field;
    if (field === 'min') {
      openInlineScheduleNumberInput(cell, item, 'min');
      return;
    }
    if (field === 'time' && Number(cell.dataset.index) === 0) {
      openInlineScheduleNumberInput(cell, day, 'start');
      return;
    }
    if (field === 'content') {
      openContentSelect(cell, item);
    }
  }

  function openInlineScheduleNumberInput(cell, target, field) {
    const original = field === 'min' ? target.min : target.start;
    const input = document.createElement('input');
    input.className = 'inline-cell-input';
    input.value = original;
    input.inputMode = field === 'min' ? 'numeric' : 'text';
    input.setAttribute('aria-label', field === 'min' ? '분수' : '시작 시간');
    cell.innerHTML = '';
    cell.appendChild(input);
    input.focus();
    input.select();

    const commit = () => {
      const value = input.value.trim();
      if (field === 'min') {
        const min = Number(value);
        if (Number.isFinite(min) && min > 0) {
          pushScheduleUndo();
          target.min = Math.round(min);
          saveDatabase();
        }
      } else if (/^\d{1,2}:\d{2}$/.test(value)) {
        pushScheduleUndo();
        target.start = value.padStart(5, '0');
        saveDatabase();
      }
      renderSchedule();
    };

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commit();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        renderSchedule();
      }
    });
    input.addEventListener('blur', commit, { once: true });
  }

  function openContentSelect(cell, item) {
    const camp = currentCamp();
    const select = document.createElement('select');
    select.className = 'compact-input';
    const items = [...camp.schedule.contentItems].sort((a, b) =>
      scheduleBaseLabel(camp, a).localeCompare(scheduleBaseLabel(camp, b), 'ko')
    );
    select.innerHTML = items
      .map((scheduleItem) => optionHtml(scheduleItem.id, scheduleBaseLabel(camp, scheduleItem), scheduleItem.id === item.contentId))
      .join('');
    cell.innerHTML = '';
    cell.appendChild(select);
    select.focus();
    select.addEventListener('change', () => {
      pushScheduleUndo();
      item.contentId = select.value;
      saveDatabase();
      renderSchedule();
    });
    select.addEventListener('blur', () => renderSchedule(), { once: true });
  }

  function onScheduleContextMenu(event) {
    const cell = event.target.closest('[data-event-id]');
    if (!state.editMode || !cell) return;
    event.preventDefault();
    const day = Number(cell.dataset.day);
    const index = Number(cell.dataset.index);
    showContextMenu(event.clientX, event.clientY, [
      { label: '복사', action: () => copyScheduleItem(day, index) },
      { label: '신규일정추가', action: () => addScheduleItem(day, index + 1) },
      { label: '번역변경', action: () => openTranslationEditor(cell.dataset.term) },
      { label: '삭제', danger: true, action: () => deleteScheduleItem(day, index) },
    ]);
  }

  function copyScheduleItem(dayIndex, index) {
    const camp = currentCamp();
    const day = camp.schedule.days[dayIndex];
    const item = day.items[index];
    if (!item) return;
    pushScheduleUndo();
    day.items.splice(index + 1, 0, { ...clone(item), id: uid('ev') });
    saveDatabase();
    renderSchedule();
  }

  function addScheduleItem(dayIndex, index) {
    const camp = currentCamp();
    const day = camp.schedule.days[dayIndex];
    pushScheduleUndo();
    day.items.splice(index, 0, { id: uid('ev'), min: 20, contentId: 'break' });
    saveDatabase();
    renderSchedule();
  }

  function deleteScheduleItem(dayIndex, index) {
    const camp = currentCamp();
    pushScheduleUndo();
    camp.schedule.days[dayIndex].items.splice(index, 1);
    saveDatabase();
    renderSchedule();
  }

  function pushScheduleUndo() {
    state.scheduleUndo.push(clone(currentCamp().schedule));
    state.scheduleUndo = state.scheduleUndo.slice(-30);
  }

  function openListManager() {
    const camp = currentCamp();
    const pending = normalizeScheduleItems(clone(camp.schedule.contentItems));
    renderListManager(pending);
  }

  function renderListManager(pending) {
    els.modalLayer.hidden = false;
    const mode = scheduleColorMode();
    const palette = schedulePalette(mode);
    const rows = pending.map((item, index) => {
      const removable = isCustomScheduleItem(item);
      const selectedColor = mode === 'mode2' ? item.mode2Color : item.color;
      return `
        <tr>
          <td><input class="compact-input" data-list-index="${index}" data-field="text" value="${escapeAttr(scheduleBaseLabelFromItem(item))}"></td>
          <td>
            <span class="color-palette">
              ${palette.map((color) => `
                <button type="button" class="color-chip ${selectedColor?.toLowerCase() === color.toLowerCase() ? 'is-selected' : ''}" style="background:${color}" data-list-index="${index}" data-color="${color}" aria-label="색상"></button>
              `).join('')}
            </span>
          </td>
          <td class="list-delete-cell">${removable ? `<button type="button" class="list-delete-button" data-delete-list-index="${index}" aria-label="항목 삭제">X</button>` : ''}</td>
        </tr>
      `;
    }).join('');
    els.modalLayer.innerHTML = `
      <div class="modal list-manager-modal">
        <div class="modal-header">
          <strong>리스트 관리 · 색상 모드 ${mode === 'mode2' ? '2' : '1'}</strong>
          <button type="button" class="small-button" data-modal-action="close">X</button>
        </div>
        <div class="modal-body">
          <table class="list-table">
            <thead><tr><th>내용 텍스트</th><th>색상</th><th>삭제</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
        <div class="modal-footer">
          <div class="inline-row">
            <button type="button" class="ghost-button" data-modal-action="add-item">내용추가</button>
            <button type="button" class="ghost-button" data-modal-action="restore">기존 리스트 복구</button>
          </div>
          <div class="inline-row">
            <input class="compact-input admin-code-input" data-admin-code placeholder="관리자번호">
            <button type="button" class="blue-button" data-modal-action="apply">반영</button>
          </div>
        </div>
      </div>
    `;

    els.modalLayer.onclick = (event) => {
      const action = event.target.dataset.modalAction;
      if (event.target.matches('[data-field="text"]')) return;
      if (event.target.matches('[data-color]')) {
        const item = pending[Number(event.target.dataset.listIndex)];
        if (mode === 'mode2') item.mode2Color = event.target.dataset.color;
        else item.color = event.target.dataset.color;
        collectListManagerText(pending);
        renderListManager(pending);
        return;
      }
      if (event.target.matches('[data-delete-list-index]')) {
        collectListManagerText(pending);
        pending.splice(Number(event.target.dataset.deleteListIndex), 1);
        renderListManager(pending);
        return;
      }
      if (!action) return;
      if (action === 'close') {
        closeModal();
      }
      if (action === 'add-item') {
        collectListManagerText(pending);
        pending.push({ id: uid('custom'), custom: true, color: '#ffffff', mode2Color: '#ffffff', labels: { ko: '새 내용' } });
        renderListManager(pending);
      }
      if (action === 'restore') {
        renderListManager(normalizeScheduleItems(seed.DEFAULT_SCHEDULE_ITEMS));
      }
      if (action === 'apply') {
        collectListManagerText(pending);
        const code = els.modalLayer.querySelector('[data-admin-code]').value.trim();
        if (code !== seed.ADMIN_CODE) {
          alert('관리자 번호가 맞지 않습니다.');
          return;
        }
        pushScheduleUndo();
        currentCamp().schedule.contentItems = normalizeScheduleItems(pending);
        saveDatabase();
        closeModal();
        renderSchedule();
      }
    };
  }

  function isCustomScheduleItem(item) {
    return Boolean(item?.custom) || String(item?.id || '').startsWith('custom');
  }

  function collectListManagerText(pending) {
    els.modalLayer.querySelectorAll('[data-field="text"]').forEach((input) => {
      const item = pending[Number(input.dataset.listIndex)];
      item.labels = item.labels || {};
      item.labels[state.language] = input.value.trim() || scheduleBaseLabelFromItem(item);
    });
  }

  function closeModal() {
    els.modalLayer.hidden = true;
    els.modalLayer.innerHTML = '';
    els.modalLayer.onclick = null;
    els.modalLayer.oninput = null;
  }

  function renderReport() {
    const camp = currentCamp();
    if (!camp) return;
    const controls = state.editMode ? reportControlsHtml(camp) : '';
    els.reportView.innerHTML = `
      <div class="report-shell">
        ${controls}
        <div id="reportDocument">${reportPageHtml(camp, state.language)}</div>
        <div class="export-panel">
          <div class="export-group">
            <strong>언어</strong>
            <button type="button" class="small-button" data-action="select-all-report-languages">전체선택</button>
            <span class="check-list">${languageCheckboxes(camp, 'report-export-lang')}</span>
          </div>
          <div class="export-group">
            <button type="button" class="blue-button" data-action="copy-report">클립보드에 복사</button>
            <button type="button" class="blue-button" data-action="png-report">PNG로 저장</button>
            <button type="button" class="ghost-button" data-action="pdf-report">PDF 저장</button>
          </div>
        </div>
      </div>
    `;
  }

  function reportControlsHtml(camp) {
    const itemChecks = seed.REPORT_ITEMS.map((key) => `
      <label class="check-pill">
        <input type="checkbox" data-report-item="${key}" ${camp.report.included[key] ? 'checked' : ''}>
        ${escapeHtml(t(key))}
      </label>
    `).join('');
    return `
      <div class="report-controls">
        <div class="report-control-grid">
          <label>항목
            <span class="check-list">${itemChecks}</span>
          </label>
          <label>제목 글자크기
            <input type="number" min="12" max="34" data-report-font="title" value="${camp.report.fontSizes.title}">
          </label>
          <label>항목 글자크기
            <input type="number" min="8" max="22" data-report-font="item" value="${camp.report.fontSizes.item}">
          </label>
          <label>캠프명 글자크기
            <input type="number" min="10" max="28" data-report-font="campName" value="${camp.report.fontSizes.campName}">
          </label>
        </div>
        <div class="inline-row" style="margin-top:8px">
          <button type="button" class="blue-button" data-action="save-report-settings">수정사항 저장</button>
          <span class="muted">캠프 액팅 이름 확인 후 저장됩니다.</span>
        </div>
      </div>
    `;
  }

  function reportPageHtml(camp, lang) {
    const included = camp.report.included;
    const fonts = camp.report.fontSizes;
    const dayOptions = Array.from({ length: camp.campDays }, (_, index) => `${dayLabel(index + 1, lang)}   ○`).join('     ');
    const roleLine = `${t('writing', lang)} :        ${t('praising', lang)} :\n${t('timeKeeper', lang)} :     ${t('prayer', lang)} :`;
    const rows = [];
    if (included.campName || included.groupNumber || included.leaderName) {
      rows.push(`<div class="report-cell"></div>`);
      rows.push(`<div class="report-cell report-label">${escapeHtml(t('groupNumber', lang))}</div>`);
      rows.push(`<div class="report-cell"></div>`);
      rows.push(`<div class="report-cell report-label">${escapeHtml(t('leaderName', lang))}</div>`);
    }
    if (included.roles) {
      rows.push(`<div class="report-cell report-label">${escapeHtml(t('roles', lang))}</div>`);
      rows.push(`<div class="report-cell report-span-3">${escapeHtml(roleLine)}</div>`);
    }
    if (included.dayLabel || included.date || included.place) {
      rows.push(`<div class="report-cell report-label">${escapeHtml(t('dayLabel', lang))}</div>`);
      rows.push(`<div class="report-cell">${escapeHtml(dayOptions)}</div>`);
      rows.push(`<div class="report-cell report-label">${escapeHtml(t('place', lang))}</div>`);
      rows.push(`<div class="report-cell"></div>`);
    }
    if (included.attendees) {
      rows.push(`<div class="report-cell report-label">${escapeHtml(t('attendees', lang))}</div>`);
      rows.push('<div class="report-cell report-span-3"></div>');
    }
    if (included.absenteeReasons) {
      rows.push(`<div class="report-cell report-label">${escapeHtml(t('absenteeReasons', lang))}</div>`);
      rows.push('<div class="report-cell report-span-3"></div>');
    }
    if (included.contentsSharing) {
      rows.push(`<div class="report-cell report-label report-large">${escapeHtml(t('contentsSharing', lang))}</div>`);
      rows.push('<div class="report-cell report-span-3 report-large"></div>');
    }
    if (included.prayerRequests) {
      rows.push(`<div class="report-cell report-label report-medium">${escapeHtml(t('prayerRequests', lang))}</div>`);
      rows.push('<div class="report-cell report-span-3 report-medium"></div>');
    }
    if (included.staffFeedback) {
      rows.push(`<div class="report-cell report-label report-small">${escapeHtml(t('staffFeedback', lang))}</div>`);
      rows.push('<div class="report-cell report-span-3 report-small"></div>');
    }
    if (included.campName) {
      rows.push(`<div class="report-footer-camp report-span-4" style="font-size:${fonts.campName}px">NCMN ${escapeHtml(officialCampName(camp))}</div>`);
    }
    return `
      <section class="report-page">
        <div class="report-title" style="font-size:${fonts.title}px">${escapeHtml(t('reportTitle', lang))}</div>
        <div class="report-grid" style="font-size:${fonts.item}px">${rows.join('')}</div>
      </section>
    `;
  }

  function onReportChange(event) {
    if (!state.editMode) return;
    const camp = currentCamp();
    if (event.target.dataset.reportItem) {
      camp.report.included[event.target.dataset.reportItem] = event.target.checked;
      renderReport();
    }
    if (event.target.dataset.reportFont) {
      camp.report.fontSizes[event.target.dataset.reportFont] = Number(event.target.value) || camp.report.fontSizes[event.target.dataset.reportFont];
      renderReport();
    }
  }

  function onReportClick(event) {
    const action = event.target.dataset.action;
    if (!action) return;
    const camp = currentCamp();
    if (action === 'save-report-settings') {
      const name = prompt('캠프 액팅 이름 3자를 입력해주세요.');
      const required = String(camp.actingStaffName || '').replace(/\s/g, '').slice(0, 3);
      if (name !== required) {
        alert('액팅 이름이 맞지 않습니다.');
        return;
      }
      saveDatabase();
      alert('수정사항이 저장되었습니다.');
    }
    if (action === 'select-all-report-languages') toggleAll('.report-export-lang', els.reportView);
    if (action === 'copy-report') exportReportClipboard();
    if (action === 'png-report') exportReportPng();
    if (action === 'pdf-report') exportReportPdf();
  }

  function renderReport() {
    const camp = currentCamp();
    if (!camp) return;
    migrateReport(camp.report);
    const sidebar = state.editMode ? reportSidebarHtml(camp) : '';
    els.reportView.innerHTML = `
      <div class="report-shell ${state.editMode ? 'has-sidebar' : ''}">
        <div class="report-main">
          <div class="report-canvas" style="--report-zoom:${reportZoom(camp.report) / 100}">
            <div id="reportDocument">${reportPageHtml(camp, state.language)}</div>
          </div>
        </div>
        ${sidebar}
        <div class="export-panel report-export-panel">
          <div class="export-group">
            <strong>언어</strong>
            <button type="button" class="small-button" data-action="select-all-report-languages">전체선택</button>
            <span class="check-list">${languageCheckboxes(camp, 'report-export-lang')}</span>
          </div>
          <div class="export-group">
            <button type="button" class="blue-button" data-action="copy-report">클립보드에 복사</button>
            <button type="button" class="blue-button" data-action="png-report">PNG로 저장</button>
            <button type="button" class="blue-button" data-action="pdf-report">PDF 저장</button>
          </div>
        </div>
      </div>
    `;
  }

  function reportSidebarHtml(camp) {
    const report = migrateReport(camp.report);
    const itemChecks = reportItemKeys().map((key) => `
      <label class="check-pill">
        <input type="checkbox" data-report-item="${key}" ${report.included[key] ? 'checked' : ''}>
        ${escapeHtml(reportItemLabel(key))}
      </label>
    `).join('');
    return `
      <aside class="report-sidebar">
        <section class="side-section">
          <strong>항목</strong>
          <div class="check-list report-item-list">${itemChecks}</div>
        </section>
        <section class="side-section">
          <strong>글자크기</strong>
          <div class="report-control-grid">
            <label>제목
              <input type="number" min="12" max="34" data-report-font="title" value="${escapeAttr(report.fontSizes.title)}">
            </label>
            <label>항목
              <input type="number" min="8" max="22" data-report-font="item" value="${escapeAttr(report.fontSizes.item)}">
            </label>
            <label>캠프명
              <input type="number" min="10" max="28" data-report-font="campName" value="${escapeAttr(report.fontSizes.campName)}">
            </label>
          </div>
        </section>
        <section class="side-section">
          <strong>인쇄 여백</strong>
          <label>여백크기
            <input type="number" min="0" max="80" data-report-margin value="${escapeAttr(report.printMargin)}">
          </label>
        </section>
        <section class="side-section">
          <strong>화면 확대/축소</strong>
          <label>배율
            <input type="range" min="50" max="110" step="5" data-report-zoom value="${escapeAttr(reportZoom(report))}">
          </label>
          <label>배율 %
            <input type="number" min="50" max="110" step="5" data-report-zoom value="${escapeAttr(reportZoom(report))}">
          </label>
        </section>
        <section class="side-section">
          <strong>행 편집</strong>
          <span class="muted">행을 드래그하면 위치가 바뀌고, 행 아래 선을 잡으면 높이가 바뀝니다.</span>
          <button type="button" class="ghost-button full-button" data-action="reset-report-layout">행 위치/높이 초기화</button>
        </section>
      </aside>
    `;
  }

  function reportItemKeys() {
    return ['groupNumber', 'leaderName', 'roles', 'date', 'place', 'attendees', 'absenteeReasons', 'contentsSharing', 'prayerRequests', 'staffFeedback', 'campName'];
  }

  function defaultReportRowOrder() {
    return ['groupInfo', 'roles', 'datePlace', 'attendees', 'absenteeReasons', 'contentsSharing', 'prayerRequests', 'staffFeedback', 'campName'];
  }

  function reportItemLabel(key, lang = state.language) {
    return key === 'date' ? t('date', lang) : t(key, lang);
  }

  function reportZoom(report) {
    return Math.max(50, Math.min(110, Number(report?.zoom) || 72));
  }

  function reportTitleText(lang) {
    const baseLang = String(lang || '').split('-')[0];
    const camp = currentCamp();
    const custom = camp?.customTranslations?.[lang]?.reportTitle || camp?.customTranslations?.[baseLang]?.reportTitle;
    if (custom) return custom;
    return lang === 'ko' ? '소그룹보고서' : t('reportTitle', lang);
  }

  function reportPageHtml(camp, lang, options = {}) {
    const report = migrateReport(camp.report);
    const fonts = report.fontSizes;
    const margin = Math.max(0, Math.min(80, Number(report.printMargin) || 0));
    const rows = reportRows(camp, lang);
    const editHandles = state.editMode && !options.staticExport;
    return `
      <section class="report-page" style="--report-margin:${margin}px;--report-title-size:${Number(fonts.title) || 18}px;--report-item-size:${Number(fonts.item) || 13}px;--report-camp-name-size:${Number(fonts.campName) || 16}px">
        ${editHandles ? reportMarginOverlayHtml(margin) : ''}
        <div class="report-title" data-report-translate-key="reportTitle">${escapeHtml(reportTitleText(lang))}</div>
        <div class="report-grid">${rows.map((row) => reportRowHtml(row, editHandles)).join('')}</div>
      </section>
    `;
  }

  function reportRows(camp, lang) {
    const report = migrateReport(camp.report);
    const included = report.included;
    const rows = [];

    if (included.groupNumber || included.leaderName) {
      const cells = [];
      if (included.groupNumber) cells.push(reportLabelCell('groupNumber', lang), reportBlankCell());
      if (included.leaderName) cells.push(reportLabelCell('leaderName', lang), reportBlankCell());
      if (cells.length === 2) cells.push(reportBlankCell('report-span-2'));
      rows.push({ id: 'groupInfo', className: 'report-row-compact', minHeight: 36, fixedHeight: 38, cells });
    }
    if (included.roles) {
      rows.push({ id: 'roles', className: 'report-row-compact', minHeight: 48, fixedHeight: 56, cells: [reportLabelCell('roles', lang), reportRoleCell(lang)] });
    }
    if (included.date || included.place) {
      const cells = [];
      if (included.date) cells.push(reportLabelCell('date', lang), reportTextCell(reportDatePlaceholder(lang), 'report-date-entry', 'dayLabel'));
      if (included.place) cells.push(reportLabelCell('place', lang), reportBlankCell());
      if (cells.length === 2) cells.push(reportBlankCell('report-span-2'));
      rows.push({ id: 'datePlace', className: 'report-row-compact', minHeight: 34, fixedHeight: 38, cells });
    }
    if (included.attendees) {
      rows.push({ id: 'attendees', className: 'report-row-compact', minHeight: 34, fixedHeight: 38, cells: [reportLabelCell('attendees', lang), reportBlankCell('report-span-3')] });
    }
    if (included.absenteeReasons) {
      rows.push({ id: 'absenteeReasons', className: 'report-row-compact', minHeight: 38, fixedHeight: 42, cells: [reportLabelCell('absenteeReasons', lang), reportBlankCell('report-span-3')] });
    }
    if (included.contentsSharing) {
      rows.push({ id: 'contentsSharing', className: 'report-row-fill report-row-sharing', minHeight: 180, flex: 5, cells: [reportLabelCell('contentsSharing', lang), reportBlankCell('report-span-3 report-fill-cell')] });
    }
    if (included.prayerRequests) {
      rows.push({ id: 'prayerRequests', className: 'report-row-fill', minHeight: 120, flex: 2, cells: [reportLabelCell('prayerRequests', lang), reportBlankCell('report-span-3 report-fill-cell')] });
    }
    if (included.staffFeedback) {
      rows.push({ id: 'staffFeedback', className: 'report-row-fill', minHeight: 80, flex: 1, cells: [reportLabelCell('staffFeedback', lang), reportBlankCell('report-span-3 report-fill-cell')] });
    }
    if (included.campName) {
      rows.push({ id: 'campName', className: 'report-row-footer', minHeight: 44, fixedHeight: 46, cells: [{ className: 'report-footer-camp report-span-4', text: `NCMN ${officialCampName(camp)}` }] });
    }

    const order = report.layout.rowOrder || defaultReportRowOrder();
    rows.sort((a, b) => {
      const aIndex = order.includes(a.id) ? order.indexOf(a.id) : 999;
      const bIndex = order.includes(b.id) ? order.indexOf(b.id) : 999;
      return aIndex - bIndex;
    });
    if (!rows.some((row) => row.flex && !report.layout.rowHeights[row.id])) {
      const fallback = rows.find((row) => row.id !== 'campName') || rows[0];
      if (fallback && !report.layout.rowHeights[fallback.id]) fallback.flex = 1;
    }
    return rows;
  }

  function reportLabelCell(key, lang) {
    return { className: 'report-label', text: t(key, lang), translationKey: key };
  }

  function reportTextCell(text, className = '', translationKey = '') {
    return { className, text, translationKey };
  }

  function reportRoleCell(lang) {
    return {
      className: 'report-span-3 report-role-cell',
      html: `
        <span data-report-translate-key="writing">${escapeHtml(t('writing', lang))} :</span>
        <span data-report-translate-key="praising">${escapeHtml(t('praising', lang))} :</span>
        <span></span>
        <span data-report-translate-key="timeKeeper">${escapeHtml(t('timeKeeper', lang))} :</span>
        <span data-report-translate-key="prayer">${escapeHtml(t('prayer', lang))} :</span>
        <span></span>
      `,
    };
  }

  function reportBlankCell(className = '') {
    return { className, text: '' };
  }

  function reportDatePlaceholder(lang) {
    return lang === 'ko' ? '일차,            /' : `${t('dayLabel', lang)}     ,          /`;
  }

  function reportRowHtml(row, editHandles) {
    const handle = editHandles ? `<span class="report-row-resize" data-report-resize-row="${escapeAttr(row.id)}" aria-label="행 높이 조절"></span>` : '';
    return `
      <div class="report-row ${escapeAttr(row.className || '')}" data-report-row-id="${escapeAttr(row.id)}" draggable="${editHandles ? 'true' : 'false'}" style="${reportRowStyle(row)}">
        ${row.cells.map(reportCellHtml).join('')}
        ${handle}
      </div>
    `;
  }

  function reportRowStyle(row) {
    const report = migrateReport(currentCamp().report);
    const customHeight = Number(report.layout.rowHeights[row.id]);
    if (customHeight) return `flex:0 0 ${Math.max(24, customHeight)}px`;
    if (row.flex) return `flex:${row.flex} 1 ${row.minHeight || 40}px`;
    return `flex:0 0 ${row.fixedHeight || row.minHeight || 40}px`;
  }

  function reportCellHtml(cell) {
    const translationAttr = cell.translationKey ? ` data-report-translate-key="${escapeAttr(cell.translationKey)}"` : '';
    if (cell.html) return `<div class="report-cell ${escapeAttr(cell.className || '')}"${translationAttr}>${cell.html}</div>`;
    return `<div class="report-cell ${escapeAttr(cell.className || '')}"${translationAttr}>${escapeHtml(cell.text || '')}</div>`;
  }

  function reportMarginOverlayHtml(margin) {
    if (!margin) return '';
    const size = `${margin}px`;
    return `
      <div class="report-margin-band report-margin-top" style="height:${size}"></div>
      <div class="report-margin-band report-margin-right" style="width:${size}"></div>
      <div class="report-margin-band report-margin-bottom" style="height:${size}"></div>
      <div class="report-margin-band report-margin-left" style="width:${size}"></div>
    `;
  }

  function onReportChange(event) {
    if (!state.editMode) return;
    const camp = currentCamp();
    migrateReport(camp.report);
    const itemInput = event.target.closest('[data-report-item]');
    if (itemInput) {
      camp.report.included[itemInput.dataset.reportItem] = itemInput.checked;
      saveDatabase();
      renderReport();
      return;
    }
    const fontInput = event.target.closest('[data-report-font]');
    if (fontInput) {
      camp.report.fontSizes[fontInput.dataset.reportFont] = Number(fontInput.value) || camp.report.fontSizes[fontInput.dataset.reportFont];
      saveDatabase();
      renderReport();
      return;
    }
    const marginInput = event.target.closest('[data-report-margin]');
    if (marginInput) {
      camp.report.printMargin = Math.max(0, Math.min(80, Number(marginInput.value) || 0));
      saveDatabase();
      renderReport();
      return;
    }
    const zoomInput = event.target.closest('[data-report-zoom]');
    if (zoomInput) {
      camp.report.zoom = Math.max(50, Math.min(110, Number(zoomInput.value) || 72));
      saveDatabase();
      renderReport();
    }
  }

  function onReportClick(event) {
    const action = event.target.dataset.action;
    if (!action) return;
    const camp = currentCamp();
    if (action === 'reset-report-layout') {
      migrateReport(camp.report);
      camp.report.layout.rowOrder = defaultReportRowOrder();
      camp.report.layout.rowHeights = {};
      saveDatabase();
      renderReport();
    }
    if (action === 'save-report-settings') {
      const name = prompt('캠프 액팅 이름 3자를 입력해주세요.');
      const required = String(camp.actingStaffName || '').replace(/\s/g, '').slice(0, 3);
      if (name !== required) {
        alert('액팅 이름이 맞지 않습니다.');
        return;
      }
      saveDatabase();
      alert('수정사항이 저장되었습니다.');
    }
    if (action === 'select-all-report-languages') toggleAll('.report-export-lang', els.reportView);
    if (action === 'copy-report') exportReportClipboard();
    if (action === 'png-report') exportReportPng();
    if (action === 'pdf-report') exportReportPdf();
  }

  function onReportContextMenu(event) {
    if (!state.editMode) return;
    const node = event.target.closest('[data-report-translate-key]');
    if (!node || !els.reportView.contains(node)) return;
    event.preventDefault();
    const key = node.dataset.reportTranslateKey;
    showContextMenu(event.clientX, event.clientY, [
      { label: '번역 수정', action: () => editReportTranslation(key) },
      { label: '기본값으로 되돌리기', action: () => resetReportTranslation(key) },
    ]);
  }

  function editReportTranslation(key) {
    const camp = currentCamp();
    const current = t(key, state.language, camp);
    const label = reportTranslationLabel(key);
    const language = languageLabel(state.language);
    const next = window.prompt(`${label}\n${language} 번역을 입력하세요.`, current);
    if (next === null) return;
    const value = next.trim();
    if (!value) {
      resetReportTranslation(key);
      return;
    }
    camp.customTranslations[state.language] = camp.customTranslations[state.language] || {};
    camp.customTranslations[state.language][key] = value;
    saveDatabase();
    renderReport();
    notify('소그룹보고서 번역을 반영했습니다.');
  }

  function resetReportTranslation(key) {
    const camp = currentCamp();
    if (camp.customTranslations?.[state.language]) {
      delete camp.customTranslations[state.language][key];
    }
    saveDatabase();
    renderReport();
    notify('소그룹보고서 번역을 기본값으로 되돌렸습니다.');
  }

  function reportTranslationLabel(key) {
    const labels = {
      reportTitle: '제목',
      groupNumber: '조 번호',
      leaderName: '조간사',
      roles: '역할',
      writing: '기록',
      praising: '찬양',
      timeKeeper: '타임키퍼',
      prayer: '기도',
      date: '날짜',
      dayLabel: '일차',
      place: '장소',
      attendees: '참석자',
      absenteeReasons: '결석자 및 사유',
      contentsSharing: '나눔 내용',
      prayerRequests: '기도제목',
      staffFeedback: '간사 피드백',
      campName: '캠프명',
    };
    return labels[key] || key;
  }

  function onReportDragStart(event) {
    const row = event.target.closest('[data-report-row-id]');
    if (!state.editMode || !row) {
      event.preventDefault();
      return;
    }
    state.reportDrag = row.dataset.reportRowId;
    event.dataTransfer.effectAllowed = 'move';
    event.dataTransfer.setData('text/plain', state.reportDrag);
  }

  function onReportDragOver(event) {
    const row = event.target.closest('[data-report-row-id]');
    if (!state.editMode || !state.reportDrag || !row) return;
    event.preventDefault();
    row.classList.add('is-drop-target');
  }

  function onReportDragLeave(event) {
    const row = event.target.closest('[data-report-row-id]');
    if (row) row.classList.remove('is-drop-target');
  }

  function onReportDrop(event) {
    const row = event.target.closest('[data-report-row-id]');
    if (!state.editMode || !state.reportDrag || !row) return;
    event.preventDefault();
    els.reportView.querySelectorAll('.is-drop-target').forEach((node) => node.classList.remove('is-drop-target'));
    const sourceId = state.reportDrag;
    const targetId = row.dataset.reportRowId;
    state.reportDrag = null;
    if (sourceId === targetId) return;
    const camp = currentCamp();
    const report = migrateReport(camp.report);
    const currentRows = reportRows(camp, state.language).map((item) => item.id);
    const nextOrder = currentRows.filter((id) => id !== sourceId);
    nextOrder.splice(Math.max(0, nextOrder.indexOf(targetId)), 0, sourceId);
    report.layout.rowOrder = nextOrder.concat(defaultReportRowOrder().filter((id) => !nextOrder.includes(id)));
    saveDatabase();
    renderReport();
  }

  function onReportMouseDown(event) {
    const handle = event.target.closest('[data-report-resize-row]');
    if (!state.editMode || !handle) return;
    event.preventDefault();
    const row = handle.closest('[data-report-row-id]');
    if (!row) return;
    state.reportResize = {
      rowId: row.dataset.reportRowId,
      startY: event.clientY,
      startHeight: row.getBoundingClientRect().height,
    };
    document.addEventListener('mousemove', onReportResizeMove);
    document.addEventListener('mouseup', onReportResizeEnd, { once: true });
  }

  function onReportResizeMove(event) {
    if (!state.reportResize) return;
    const nextHeight = Math.max(24, Math.round(state.reportResize.startHeight + event.clientY - state.reportResize.startY));
    const report = migrateReport(currentCamp().report);
    report.layout.rowHeights[state.reportResize.rowId] = nextHeight;
    const row = Array.from(els.reportView.querySelectorAll('[data-report-row-id]')).find((node) => node.dataset.reportRowId === state.reportResize.rowId);
    if (row) row.style.flex = `0 0 ${nextHeight}px`;
  }

  function onReportResizeEnd() {
    if (!state.reportResize) return;
    saveDatabase();
    state.reportResize = null;
    document.removeEventListener('mousemove', onReportResizeMove);
  }

  function renderSeating() {
    const camp = currentCamp();
    const seating = currentSeatingCanvas();
    if (!camp || !seating) return;
    els.seatingView.innerHTML = `
      <div class="seating-layout">
        <div class="seating-stage">
          <div id="seatingCanvas" class="seating-canvas ${currentSeatingLayout().orientation}" style="${seatingCanvasStyleVars(seating)}">
            ${seatingElementsHtml(seating)}
            ${selectedElementPopoverHtml(seating)}
            <div class="print-margin-overlay" style="clip-path:polygon(0 0,100% 0,100% ${seating.printMargin}px,${seating.printMargin}px ${seating.printMargin}px,${seating.printMargin}px calc(100% - ${seating.printMargin}px),calc(100% - ${seating.printMargin}px) calc(100% - ${seating.printMargin}px),calc(100% - ${seating.printMargin}px) ${seating.printMargin}px,100% ${seating.printMargin}px,100% 100%,0 100%)"></div>
          </div>
          ${seatingPlacementSummaryHtml(seating)}
        </div>
        ${seatingSidePanelHtml(camp, seating)}
      </div>
      ${seatingExportPanelHtml(camp)}
    `;
  }

  function seatingExportPanelHtml(camp) {
    return `
      <div class="export-panel seating-export-panel">
        <div class="export-group">
          <strong>내보내기</strong>
          <span class="check-list">${languageCheckboxes(camp, 'seating-export-lang')}</span>
          <button type="button" class="small-button" data-action="select-all-seating-languages">전체선택</button>
        </div>
        <div class="export-group">
          <button type="button" class="blue-button" data-action="copy-seating">클립보드 복사</button>
          <button type="button" class="blue-button" data-action="png-seating">PNG 저장</button>
          <button type="button" class="blue-button" data-action="pdf-seating">PDF 저장</button>
        </div>
      </div>
    `;
  }

  function renderJordanDeclaration() {
    const camp = currentCamp();
    const declaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
    camp.jordanDeclaration = declaration;
    els.jordanView.innerHTML = `
      <div class="jordan-shell">
        <div class="jordan-layout ${state.editMode ? 'has-sidebar' : ''}">
          <div class="jordan-canvas-wrap">
            ${jordanPageHtml(camp, state.language, { editable: state.editMode })}
          </div>
          ${state.editMode ? jordanEditorHtml(declaration) : ''}
        </div>
        ${jordanExportPanelHtml(declaration)}
      </div>
    `;
  }

  function jordanPageHtml(camp, lang, options = {}) {
    const declaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
    const editable = options.editable && state.editMode;
    const selected = editable ? state.jordan.selected : '';
    const title = declaration.mainTitle || "The King's\nFinance Camp";
    const subtitle = jordanSubtitleText(declaration, lang);
    return `
      <article class="jordan-page ${options.staticExport ? 'jordan-page-export' : ''}" data-jordan-canvas style="${jordanCanvasVars(declaration)}">
        <div class="jordan-bg" aria-hidden="true"></div>
        <div class="${jordanElementClass('title', selected, editable)}" data-jordan-section="title" style="${jordanElementStyle('title', declaration.items.title)}">${jordanMultilineHtml(title)}${jordanResizeHandleHtml(editable)}</div>
        <div class="${jordanElementClass('subtitle', selected, editable)}" data-jordan-section="subtitle" style="${jordanElementStyle('subtitle', declaration.items.subtitle)}">${escapeHtml(subtitle)}${jordanResizeHandleHtml(editable)}</div>
        <div class="${jordanElementClass('box', selected, editable)}" data-jordan-section="box" style="${jordanElementStyle('box', declaration.items.box)}">
          <div class="jordan-body">${escapeHtml(declaration.body || '')}</div>
          ${jordanResizeHandleHtml(editable)}
        </div>
        <div class="${jordanElementClass('logo', selected, editable)}" data-jordan-section="logo" style="${jordanElementStyle('logo', declaration.items.logo)}">
          <img class="jordan-logo" src="${escapeAttr(jordanAssetUrl('assets/ncmn-logo-white.png'))}" alt="NCMN">
          ${jordanResizeHandleHtml(editable)}
        </div>
      </article>
    `;
  }

  function jordanResizeHandleHtml(editable) {
    return editable ? '<span class="jordan-resize-handle" data-jordan-resize="se" aria-hidden="true"></span>' : '';
  }

  function jordanElementClass(section, selected, editable) {
    const names = ['jordan-editable', `jordan-${section === 'box' ? 'body-card' : section}`];
    if (editable) names.push('is-editable');
    if (selected === section) names.push('is-selected');
    return names.join(' ');
  }

  function jordanCanvasVars(declaration) {
    const background = declaration.background;
    return [
      `--jordan-bg-saturation:${background.saturation}%`,
      `--jordan-bg-brightness:${background.brightness}%`,
      `--jordan-bg-contrast:${background.contrast}%`,
      `--jordan-bg-opacity:${background.opacity / 100}`,
    ].join(';');
  }

  function jordanElementStyle(section, item) {
    const base = [
      `left:${Math.round(item.x)}px`,
      `top:${Math.round(item.y)}px`,
      `width:${Math.round(item.width)}px`,
      `height:${Math.round(jordanItemHeight(section, item))}px`,
    ];
    if (section === 'title' || section === 'subtitle') {
      base.push(`font-size:${Math.round(item.fontSize)}px`);
      base.push(`font-weight:${Math.round(item.fontWeight || 500)}`);
      base.push(`font-family:${cssString(item.fontFamily || 'Arial')}`);
    }
    if (section === 'box') {
      base.push(`background:rgba(255,255,255,${(Number(item.opacity) || 84) / 100})`);
      base.push(`border-radius:${Math.round(item.radius || 24)}px`);
    }
    return base.join(';');
  }

  function jordanItemHeight(section, item) {
    if (section === 'logo') return Math.round((Number(item.width) || 120) * 0.358);
    if (section === 'title') return Number(item.height) || Math.round((Number(item.fontSize) || 50) * 2.64);
    if (section === 'subtitle') return Number(item.height) || Math.round((Number(item.fontSize) || 27) * 1.55);
    return Number(item.height) || 536;
  }

  function jordanMultilineHtml(text) {
    return escapeHtml(text || '').replace(/\n/g, '<br>');
  }

  function jordanSubtitleText(declaration, lang = state.language) {
    return declaration.subtitleOverrides?.[lang]
      || (declaration.subtitleMode === 'custom' && declaration.subtitleText
      ? declaration.subtitleText
      : jordanDeclarationTitle(lang));
  }

  function jordanAssetUrl(path) {
    return new URL(path, location.href).href;
  }

  function jordanEditorHtml(declaration) {
    return `
      <aside class="jordan-editor" aria-label="요단강선포문 편집">
        <section class="jordan-side-section">
          <strong>배경</strong>
          ${jordanRangeControl('채도', 'background', 'saturation', declaration.background.saturation, 0, 220, 5)}
          ${jordanRangeControl('밝기', 'background', 'brightness', declaration.background.brightness, 40, 170, 5)}
          ${jordanRangeControl('진하기', 'background', 'contrast', declaration.background.contrast, 40, 190, 5)}
          ${jordanRangeControl('연하게', 'background', 'opacity', declaration.background.opacity, 20, 100, 5)}
        </section>
        ${jordanTextSectionHtml('title', "The King's Finance Camp", declaration.items.title)}
        ${jordanTextSectionHtml('subtitle', '요단강선포문', declaration.items.subtitle)}
        ${jordanBoxSectionHtml(declaration.items.box)}
        ${jordanLogoSectionHtml(declaration.items.logo)}
      </aside>
    `;
  }

  function jordanTextSectionHtml(section, label, item) {
    return `
      <section class="jordan-side-section ${state.jordan.selected === section ? 'is-active' : ''}">
        <button type="button" class="jordan-section-title" data-jordan-select="${section}">${escapeHtml(label)}</button>
        ${jordanRangeControl('글자', section, 'fontSize', item.fontSize, 12, 90, 1)}
        ${jordanRangeControl('굵기', section, 'fontWeight', item.fontWeight || 500, 300, 900, 100)}
        <label>글꼴
          <select data-jordan-section="${section}" data-jordan-prop="fontFamily">
            ${JORDAN_FONTS.map((font) => optionHtml(font, font, font === item.fontFamily)).join('')}
          </select>
        </label>
      </section>
    `;
  }

  function jordanBoxSectionHtml(item) {
    return `
      <section class="jordan-side-section ${state.jordan.selected === 'box' ? 'is-active' : ''}">
        <button type="button" class="jordan-section-title" data-jordan-select="box">흰 네모 박스</button>
        ${jordanRangeControl('투명도', 'box', 'opacity', item.opacity, 20, 100, 5)}
        ${jordanRangeControl('모서리', 'box', 'radius', item.radius, 0, 60, 1)}
      </section>
    `;
  }

  function jordanLogoSectionHtml(item) {
    return `
      <section class="jordan-side-section ${state.jordan.selected === 'logo' ? 'is-active' : ''}">
        <button type="button" class="jordan-section-title" data-jordan-select="logo">로고</button>
      </section>
    `;
  }

  function jordanRangeControl(label, section, prop, value, min, max, step) {
    const dataset = section === 'background'
      ? `data-jordan-background="${prop}"`
      : `data-jordan-section="${section}" data-jordan-prop="${prop}"`;
    return `<label class="jordan-range-control"><span>${escapeHtml(label)}</span><input type="range" ${dataset} min="${min}" max="${max}" step="${step}" value="${Math.round(Number(value) || 0)}"><span class="jordan-range-value">${Math.round(Number(value) || 0)}</span></label>`;
  }

  function jordanExportPanelHtml(declaration) {
    return `
      <div class="export-panel jordan-export-panel">
        <div class="export-group">
          <label>PDF 한 페이지
            <select data-jordan-pdf-count>
              ${[1, 2, 4].map((count) => optionHtml(count, `${count}개`, Number(declaration.pdfPerPage) === count)).join('')}
            </select>
          </label>
        </div>
        <div class="export-group">
          <button type="button" class="blue-button" data-action="copy-jordan">클립보드 복사</button>
          <button type="button" class="blue-button" data-action="pdf-jordan">PDF 저장</button>
        </div>
      </div>
    `;
  }

  function onJordanClick(event) {
    const action = event.target.closest('[data-action]')?.dataset.action;
    if (action === 'copy-jordan') {
      exportJordanClipboard();
      return;
    }
    if (action === 'pdf-jordan') {
      exportJordanPdf();
      return;
    }
    const selectButton = event.target.closest('[data-jordan-select]');
    if (selectButton && state.editMode) {
      setJordanSelected(selectButton.dataset.jordanSelect, true);
      return;
    }
    const sectionNode = event.target.closest('[data-jordan-section]');
    if (sectionNode && state.editMode) setJordanSelected(sectionNode.dataset.jordanSection, false);
  }

  function onJordanChange(event) {
    if (event.target.matches('[data-jordan-pdf-count]')) {
      const camp = currentCamp();
      camp.jordanDeclaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
      const count = Number(event.target.value) || 1;
      camp.jordanDeclaration.pdfPerPage = [1, 2, 4].includes(count) ? count : 1;
      saveDatabase();
      return;
    }
    onJordanInput(event);
  }

  function onJordanInput(event) {
    if (!state.editMode && !event.target.matches('[data-jordan-pdf-count]')) return;
    const target = event.target;
    const camp = currentCamp();
    const declaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
    camp.jordanDeclaration = declaration;
    if (target.matches('[data-jordan-field="body"]')) {
      declaration.body = target.value;
    } else if (target.dataset.jordanBackground) {
      declaration.background[target.dataset.jordanBackground] = Number(target.value) || 0;
    } else if (target.dataset.jordanSection && target.dataset.jordanProp) {
      updateJordanItemValue(declaration, target.dataset.jordanSection, target.dataset.jordanProp, target.value);
      state.jordan.selected = target.dataset.jordanSection;
      setJordanSelected(target.dataset.jordanSection, false);
    } else {
      return;
    }
    saveDatabase();
    applyJordanLiveUpdate(declaration, target);
  }

  function applyJordanLiveUpdate(declaration, target) {
    const valueLabel = target.closest('label')?.querySelector('.jordan-range-value');
    if (valueLabel) valueLabel.textContent = Math.round(Number(target.value) || 0);
    const canvas = els.jordanView.querySelector('[data-jordan-canvas]');
    if (canvas) canvas.setAttribute('style', jordanCanvasVars(declaration));
    if (target.matches('[data-jordan-field="body"]')) {
      const body = els.jordanView.querySelector('.jordan-body');
      if (body) body.textContent = declaration.body || '';
      return;
    }
    if (target.dataset.jordanSection && target.dataset.jordanProp) {
      const section = target.dataset.jordanSection;
      const node = els.jordanView.querySelector(`.jordan-editable[data-jordan-section="${section}"]`);
      if (node) node.setAttribute('style', jordanElementStyle(section, declaration.items[section]));
    }
  }

  function updateJordanItemValue(declaration, section, prop, value) {
    const item = declaration.items[section];
    if (!item) return;
    if (prop === 'fontFamily') {
      item.fontFamily = value;
      return;
    }
    const numeric = Number(value) || 0;
    const bounds = {
      x: [0, JORDAN_PAGE_WIDTH],
      y: [0, JORDAN_PAGE_HEIGHT],
      width: section === 'logo' ? [70, 240] : [60, JORDAN_PAGE_WIDTH],
      height: [40, JORDAN_PAGE_HEIGHT],
      fontSize: [12, 90],
      fontWeight: [300, 900],
      opacity: [20, 100],
      radius: [0, 60],
    }[prop] || [0, 1000];
    item[prop] = clamp(numeric, bounds[0], bounds[1]);
    if (section === 'logo' && prop === 'width') {
      item.height = Math.round(item.width * 0.358);
      declaration.logoSize = item.width;
    }
  }

  function setJordanSelected(section, rerender) {
    state.jordan.selected = section;
    if (rerender) {
      renderJordanDeclaration();
      return;
    }
    els.jordanView.querySelectorAll('.jordan-editable').forEach((node) => {
      node.classList.toggle('is-selected', node.dataset.jordanSection === section);
    });
  }

  function onJordanContextMenu(event) {
    if (!state.editMode) return;
    const node = event.target.closest('[data-jordan-section="title"], [data-jordan-section="subtitle"]');
    if (!node) return;
    event.preventDefault();
    const section = node.dataset.jordanSection;
    state.jordan.selected = section;
    const items = [
      { label: '글자 변경', action: () => changeJordanText(section) },
    ];
    if (section === 'subtitle') {
      items.push({ label: '현재 언어 번역으로 변경', action: () => setJordanSubtitleCustom(jordanDeclarationTitle(state.language)) });
      items.push({ label: '번역 기본값 사용', action: () => resetJordanSubtitleTranslation() });
    } else {
      items.push({ label: '기본 문구 사용', action: () => resetJordanMainTitle() });
    }
    showContextMenu(event.clientX, event.clientY, items);
  }

  function changeJordanText(section) {
    const camp = currentCamp();
    const declaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
    const current = section === 'title' ? declaration.mainTitle : jordanSubtitleText(declaration, state.language);
    const next = window.prompt('글자를 입력하세요.', current);
    if (next === null) return;
    if (section === 'title') declaration.mainTitle = next;
    if (section === 'subtitle') setJordanSubtitleValue(declaration, state.language, next);
    camp.jordanDeclaration = declaration;
    saveDatabase();
    renderJordanDeclaration();
  }

  function setJordanSubtitleCustom(text) {
    const camp = currentCamp();
    const declaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
    setJordanSubtitleValue(declaration, state.language, text);
    camp.jordanDeclaration = declaration;
    saveDatabase();
    renderJordanDeclaration();
  }

  function setJordanSubtitleValue(declaration, lang, text) {
    declaration.subtitleMode = 'auto';
    declaration.subtitleText = '';
    declaration.subtitleOverrides = declaration.subtitleOverrides || {};
    declaration.subtitleOverrides[lang || 'ko'] = text;
  }

  function resetJordanSubtitleTranslation() {
    const camp = currentCamp();
    const declaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
    declaration.subtitleMode = 'auto';
    declaration.subtitleText = '';
    if (declaration.subtitleOverrides) delete declaration.subtitleOverrides[state.language || 'ko'];
    camp.jordanDeclaration = declaration;
    saveDatabase();
    renderJordanDeclaration();
  }

  function resetJordanMainTitle() {
    const camp = currentCamp();
    const declaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
    declaration.mainTitle = createDefaultJordanDeclaration().mainTitle;
    camp.jordanDeclaration = declaration;
    saveDatabase();
    renderJordanDeclaration();
  }

  function onJordanMouseDown(event) {
    if (!state.editMode || event.button !== 0) return;
    if (event.target.closest('input, textarea, select, button')) return;
    const node = event.target.closest('[data-jordan-section]');
    const canvas = event.target.closest('[data-jordan-canvas]');
    if (!node || !canvas) return;
    event.preventDefault();
    const section = node.dataset.jordanSection;
    const isResize = Boolean(event.target.closest('[data-jordan-resize]'));
    const declaration = normalizeJordanDeclaration(currentCamp().jordanDeclaration || createDefaultJordanDeclaration());
    const item = declaration.items[section];
    const rect = canvas.getBoundingClientRect();
    state.jordan.selected = section;
    setJordanSelected(section, false);
    state.jordan.dragging = {
      mode: isResize ? 'resize' : 'move',
      section,
      startX: event.clientX,
      startY: event.clientY,
      originX: Number(item.x) || 0,
      originY: Number(item.y) || 0,
      originWidth: Number(item.width) || 120,
      originHeight: jordanItemHeight(section, item),
      scaleX: JORDAN_PAGE_WIDTH / rect.width,
      scaleY: JORDAN_PAGE_HEIGHT / rect.height,
    };
  }

  function onJordanDocumentMouseMove(event) {
    const drag = state.jordan.dragging;
    if (!drag) return;
    const declaration = normalizeJordanDeclaration(currentCamp().jordanDeclaration || createDefaultJordanDeclaration());
    const item = declaration.items[drag.section];
    if (!item) return;
    const dx = (event.clientX - drag.startX) * drag.scaleX;
    const dy = (event.clientY - drag.startY) * drag.scaleY;
    if (drag.mode === 'resize') {
      resizeJordanItem(declaration, drag.section, drag.originWidth + dx, drag.originHeight + dy);
    } else {
      const width = Number(item.width) || 120;
      const height = jordanItemHeight(drag.section, item);
      item.x = clamp(Math.round(drag.originX + dx), 0, Math.max(0, JORDAN_PAGE_WIDTH - width));
      item.y = clamp(Math.round(drag.originY + dy), 0, Math.max(0, JORDAN_PAGE_HEIGHT - height));
    }
    currentCamp().jordanDeclaration = declaration;
    const node = els.jordanView.querySelector(`[data-jordan-section="${drag.section}"]`);
    if (node) node.setAttribute('style', jordanElementStyle(drag.section, item));
  }

  function resizeJordanItem(declaration, section, nextWidth, nextHeight) {
    const item = declaration.items[section];
    if (!item) return;
    const min = {
      title: { width: 120, height: 50 },
      subtitle: { width: 120, height: 34 },
      box: { width: 140, height: 140 },
      logo: { width: 70, height: 25 },
    }[section] || { width: 80, height: 40 };
    const maxWidth = Math.max(min.width, JORDAN_PAGE_WIDTH - (Number(item.x) || 0));
    const maxHeight = Math.max(min.height, JORDAN_PAGE_HEIGHT - (Number(item.y) || 0));
    item.width = clamp(Math.round(nextWidth), min.width, section === 'logo' ? Math.min(240, maxWidth) : maxWidth);
    if (section === 'logo') {
      item.height = Math.round(item.width * 0.358);
      declaration.logoSize = item.width;
      return;
    }
    item.height = clamp(Math.round(nextHeight), min.height, maxHeight);
  }

  function onJordanDocumentMouseUp() {
    if (!state.jordan.dragging) return;
    state.jordan.dragging = null;
    saveDatabase();
    renderJordanDeclaration();
  }

  async function exportJordanClipboard() {
    const camp = currentCamp();
    const wrapper = document.createElement('div');
    wrapper.className = 'export-compose jordan-export-compose clipboard';
    wrapper.innerHTML = jordanPageHtml(camp, state.language, { staticExport: true });
    try {
      await withTemporaryExportElement(wrapper, async (element) => {
        await waitForElementImages(element);
        await copyElementImage(element, `${fileBaseName(camp)}-jordan-${languageFilePart(state.language)}.png`);
      });
    } catch (error) {
      console.error(error);
      notify('요단강선포문 이미지 복사에 실패했습니다.', 'error');
    }
  }

  function exportJordanPdf() {
    const camp = currentCamp();
    const declaration = normalizeJordanDeclaration(camp.jordanDeclaration || createDefaultJordanDeclaration());
    const count = [1, 2, 4].includes(Number(declaration.pdfPerPage)) ? Number(declaration.pdfPerPage) : 1;
    const grid = jordanPdfGrid(count);
    const scale = Math.min(grid.cellWidth / JORDAN_PAGE_WIDTH, grid.cellHeight / JORDAN_PAGE_HEIGHT);
    const wrapper = document.createElement('div');
    wrapper.className = 'export-compose jordan-export-compose pdf';
    wrapper.innerHTML = `
      <div class="jordan-pdf-sheet jordan-pdf-${grid.orientation}" style="--jordan-pdf-cols:${grid.cols};--jordan-pdf-rows:${grid.rows};--jordan-pdf-width:${grid.sheetWidth}px;--jordan-pdf-height:${grid.sheetHeight}px;">
        ${Array.from({ length: count }).map(() => `
          <div class="jordan-pdf-slot">
            <div class="jordan-pdf-scale" style="--jordan-pdf-scale:${scale}">
              ${jordanPageHtml(camp, state.language, { staticExport: true })}
            </div>
          </div>
        `).join('')}
      </div>
    `;
    printElement(wrapper);
  }

  function jordanPdfGrid(count) {
    const landscape = count === 2;
    const cols = count === 1 ? 1 : 2;
    const rows = count === 4 ? 2 : 1;
    const sheetWidth = landscape ? 1123 : 794;
    const sheetHeight = landscape ? 794 : 1123;
    const padding = 24;
    const gap = 12;
    return {
      cols,
      rows,
      sheetWidth,
      sheetHeight,
      orientation: landscape ? 'landscape' : 'portrait',
      cellWidth: (sheetWidth - padding * 2 - gap * (cols - 1)) / cols,
      cellHeight: (sheetHeight - padding * 2 - gap * (rows - 1)) / rows,
    };
  }

  function jordanDeclarationTitle(lang = state.language) {
    const baseLang = String(lang || '').split('-')[0];
    const titles = {
      ko: '요단강선포문',
      en: 'Jordan River Declaration',
      pt: 'Declaração do Rio Jordão',
      es: 'Declaración del río Jordán',
      th: 'คำประกาศแม่น้ำจอร์แดน',
      zh: '约旦河宣言',
      'zh-TW': '約旦河宣言',
      ja: 'ヨルダン川宣言',
      fr: 'Déclaration du Jourdain',
      de: 'Jordan-Erklärung',
      id: 'Deklarasi Sungai Yordan',
      vi: 'Tuyên ngôn Sông Giô-đanh',
      ru: 'Декларация реки Иордан',
      ar: 'إعلان نهر الأردن',
      hi: 'यरदन नदी घोषणा',
      tr: 'Şeria Nehri Bildirisi',
      tl: 'Deklarasyon ng Ilog Jordan',
      sw: 'Tamko la Mto Yordani',
      af: 'Jordaanrivier-verklaring',
      nl: 'Jordaanverklaring',
      it: 'Dichiarazione del fiume Giordano',
      pl: 'Deklaracja rzeki Jordan',
      ro: 'Declarația râului Iordan',
      uk: 'Декларація річки Йордан',
      he: 'הצהרת נהר הירדן',
      fa: 'اعلامیه رود اردن',
      ur: 'دریائے یردن کا اعلان',
      bn: 'যর্দন নদীর ঘোষণা',
      ta: 'யோர்தான் நதி அறிவிப்பு',
      te: 'యోర్దాను నది ప్రకటన',
      ml: 'യോർദ്ദാൻ നദി പ്രഖ്യാപനം',
      mr: 'यार्देन नदी घोषणा',
      ne: 'यर्दन नदी घोषणा',
      my: 'ယော်ဒန်မြစ် ကြေညာချက်',
      km: 'សេចក្តីប្រកាសទន្លេយ័រដាន់',
      lo: 'ຖະແຫຼງການແມ່ນ້ຳຈໍແດນ',
      ms: 'Deklarasi Sungai Yordan',
      ceb: 'Deklarasyon sa Suba sa Jordan',
      jv: 'Pranyatan Kali Yordan',
      su: 'Déklarasi Walungan Yordan',
      hu: 'Jordán folyó nyilatkozat',
      cs: 'Prohlášení řeky Jordán',
      sk: 'Vyhlásenie rieky Jordán',
      sl: 'Izjava reke Jordan',
      hr: 'Deklaracija rijeke Jordan',
      sr: 'Декларација реке Јордан',
      bg: 'Декларация на река Йордан',
      mk: 'Декларација на реката Јордан',
      el: 'Διακήρυξη του ποταμού Ιορδάνη',
      da: 'Jordanfloden-erklæring',
      no: 'Jordan-elven-erklæring',
      sv: 'Jordanflodens deklaration',
      fi: 'Jordanjoen julistus',
      et: 'Jordani jõe deklaratsioon',
      lv: 'Jordānas upes deklarācija',
      lt: 'Jordano upės deklaracija',
      ca: 'Declaració del riu Jordà',
      gl: 'Declaración do río Xordán',
      eu: 'Jordan ibaiaren adierazpena',
      ga: 'Dearbhú Abhainn na hIordáine',
      cy: 'Datganiad Afon Iorddonen',
      is: 'Yfirlýsing Jórdanár',
      mt: 'Dikjarazzjoni tax-Xmara Ġordan',
      la: 'Declaratio Fluminis Iordanis',
      eo: 'Deklaracio de la Jordano',
      ht: 'Deklarasyon Rivyè Jouden',
      mg: 'Fanambarana ny Reniranon’i Jordana',
      sm: 'Tautinoga o le Vaitafe o Ioritana',
      mi: 'Whakaputanga o te Awa o Horano',
      ha: 'Sanarwar Kogin Urdun',
      ig: 'Nkwupụta Osimiri Jọdan',
      yo: 'Ìkéde Odò Jọ́dánì',
      zu: 'Isimemezelo soMfula iJordani',
      xh: 'Isibhengezo soMlambo iYordan',
      so: 'Bayaanka Webiga Urdun',
      ku: 'Daxuyaniya Çemê Urdunê',
      ps: 'د اردن سیند اعلامیه',
      kk: 'Иордан өзені декларациясы',
      ky: 'Иордан дарыясы декларациясы',
      mn: 'Иордан голын тунхаг',
      az: 'İordan çayı bəyannaməsi',
      hy: 'Հորդանան գետի հռչակագիր',
      ka: 'იორდანეს მდინარის დეკლარაცია',
      sq: 'Deklarata e lumit Jordan',
      bs: 'Deklaracija rijeke Jordan',
      tk: 'Iordan derýasy beýannamasy',
      uz: 'Iordan daryosi deklaratsiyasi',
      tg: 'Эъломияи дарёи Урдун',
      tt: 'Үрдүн елгасы декларациясе',
    };
    return titles[lang] || titles[baseLang] || titles.en;
  }

  function seatingCanvasStyleVars(seating) {
    const arrowScale = clamp(Number(seating.arrowSize) || 1, 0.6, 2.4);
    return [
      `--chair-size:${seating.chairSize}px`,
      `--arrow-size:${arrowScale}`,
      `--arrow-head-width:${Math.round(28 * arrowScale)}px`,
      `--arrow-head-height:${Math.round(18 * arrowScale)}px`,
      `--arrow-head-offset:-${Math.round(28 * arrowScale)}px`,
    ].join(';');
  }

  function seatingSidePanelHtml(camp, seating) {
    const layout = currentSeatingLayout();
    const layouts = camp.seating.layouts.map((item) => `
      <button type="button" class="small-button ${item.id === layout.id ? 'is-active' : ''}" data-action="select-layout" data-layout-id="${item.id}">${escapeHtml(item.name)}</button>
    `).join('');
    const editorSections = state.editMode ? `
      <section class="side-section">
        <strong>요소</strong>
        <div class="chair-dimension-grid">
          <label>의자 가로수
            <input data-chair-cols type="number" min="1" value="8" aria-label="의자 가로수">
          </label>
          <label>의자 세로수
            <input data-chair-rows type="number" min="1" value="6" aria-label="의자 세로수">
          </label>
        </div>
        <div class="seating-tool-buttons">
          <button type="button" class="small-button" data-action="add-chair">의자추가</button>
          <button type="button" class="small-button" data-action="add-stage">강대상 추가</button>
          <button type="button" class="small-button" data-action="add-door">문추가</button>
          <button type="button" class="small-button" data-action="add-arrow">화살표추가</button>
          <button type="button" class="small-button" data-action="add-box">네모박스 추가</button>
          <button type="button" class="small-button" data-action="add-text">텍스트 추가</button>
        </div>
      </section>
      <section class="side-section">
        <div class="size-control-pair">
          <label>의자 크기
            <span class="inline-row">
              <button type="button" class="small-button" data-action="chair-size-down">-</button>
              <input data-chair-size type="number" min="12" max="42" value="${seating.chairSize}">
              <button type="button" class="small-button" data-action="chair-size-up">+</button>
            </span>
          </label>
          <label>화살표 크기
            <span class="inline-row">
              <button type="button" class="small-button" data-action="arrow-size-down">-</button>
              <input data-arrow-size type="number" min="0.6" max="2.4" step="0.1" value="${seating.arrowSize || 1}">
              <button type="button" class="small-button" data-action="arrow-size-up">+</button>
            </span>
          </label>
        </div>
        <label>인쇄 여백
          <span class="inline-row">
            <button type="button" class="small-button" data-action="margin-down">-</button>
            <input data-print-margin type="number" min="0" max="80" value="${seating.printMargin}">
            <button type="button" class="small-button" data-action="margin-up">+</button>
          </span>
        </label>
      </section>
      <section class="side-section">
        <strong>조별좌석생성/조별 인원수</strong>
        <div class="inline-row">
          <button type="button" class="small-button ${seating.mode === 'student' ? 'is-active' : ''}" data-action="open-student-counts">학생</button>
          <button type="button" class="small-button ${seating.mode === 'staff' ? 'is-active' : ''}" data-action="open-staff-counts">간사</button>
        </div>
        <span class="muted">Shift 배치는 학생 숫자 전체 다음 간사 순서로 이어집니다.</span>
      </section>
    ` : `
      <section class="side-section">
        <span class="muted">상단의 수정 버튼을 누르면 배치도 요소와 좌석 인원수를 편집할 수 있습니다.</span>
      </section>
    `;
    const layoutCreate = state.editMode ? '<button type="button" class="small-button" data-action="open-layout-create">배치도 추가</button>' : '';
    return `
      <aside class="side-panel">
        <section class="side-section">
          <div class="segmented">
            <button type="button" class="small-button ${layout.orientation === 'landscape' ? 'is-active' : ''}" data-action="set-orientation" data-orientation="landscape">가로</button>
            <button type="button" class="small-button ${layout.orientation === 'portrait' ? 'is-active' : ''}" data-action="set-orientation" data-orientation="portrait">세로</button>
          </div>
          <div class="layout-list">${layouts}</div>
          ${layoutCreate}
        </section>
        ${editorSections}
      </aside>
    `;
  }

  function seatingElementsHtml(seating) {
    const arrowScale = clamp(Number(seating.arrowSize) || 1, 0.6, 2.4);
    return seating.elements.map((element) => {
      const selected = state.seating.selectedIds.includes(element.id) ? 'is-selected' : '';
      const style = `left:${element.x}px;top:${element.y}px;width:${element.width || 0}px;height:${element.height || 0}px;transform:rotate(${element.rotation || 0}deg);`;
      if (element.type === 'chairGroup') {
        const width = element.cols * seating.chairSize;
        const height = element.rows * seating.chairSize;
        const cells = [];
        for (let row = 0; row < element.rows; row += 1) {
          for (let col = 0; col < element.cols; col += 1) {
            const key = `${row}-${col}`;
            const seat = element.seats[key] || {};
            const value = seatDisplayValue(seat);
            cells.push(`<button type="button" class="chair-cell ${seat.inactive ? 'is-inactive' : ''}" data-element-id="${element.id}" data-seat-key="${key}">${seat.inactive ? 'X' : escapeHtml(value)}</button>`);
          }
        }
        return `
          <div class="canvas-element chair-group ${selected}" data-element-id="${element.id}" data-type="chairGroup" style="left:${element.x}px;top:${element.y}px;width:${width}px;height:${height}px;grid-template-columns:repeat(${element.cols}, var(--chair-size));">
            ${cells.join('')}
            ${canvasHandlesHtml(element)}
          </div>
        `;
      }
      if (element.type === 'stage') {
        return `<div class="canvas-element stage-element ${selected}" data-element-id="${element.id}" data-type="stage" style="${style};font-size:${element.fontSize || 24}px">${escapeHtml(elementText(element))}${canvasHandlesHtml(element)}</div>`;
      }
      if (element.type === 'door') {
        return `<div class="canvas-element door-element ${selected}" data-element-id="${element.id}" data-type="door" style="${style};font-size:${element.fontSize || 18}px">${escapeHtml(elementText(element))}${canvasHandlesHtml(element)}</div>`;
      }
      if (element.type === 'arrow') {
        const arrowHeight = Math.round((element.height || 16) * arrowScale);
        const arrowStyle = `left:${element.x}px;top:${element.y}px;width:${element.width || 0}px;height:${arrowHeight}px;transform:rotate(${element.rotation || 0}deg);`;
        return `<div class="canvas-element arrow-element ${selected}" data-element-id="${element.id}" data-type="arrow" style="${arrowStyle};color:${escapeAttr(element.color || '#d92727')};background:${escapeAttr(element.color || '#d92727')}">${canvasHandlesHtml(element)}</div>`;
      }
      if (element.type === 'box') {
        const color = element.color || '#eef3e7';
        return `<div class="canvas-element box-element ${selected}" data-element-id="${element.id}" data-type="box" style="${style};font-size:${element.fontSize || 16}px;background:${escapeAttr(color)};color:${readableTextColor(color)}">${escapeHtml(elementText(element))}${canvasHandlesHtml(element)}</div>`;
      }
      if (element.type === 'text') {
        return `<div class="canvas-element text-element ${selected}" data-element-id="${element.id}" data-type="text" style="${style};font-size:${element.fontSize || 18}px;border:0;background:transparent">${escapeHtml(elementText(element))}${canvasHandlesHtml(element)}</div>`;
      }
      return '';
    }).join('');
  }

  function canvasHandlesHtml(element) {
    if (!state.editMode || !state.seating.selectedIds.includes(element.id)) return '';
    const resizeLabel = element.type === 'arrow' ? '길이 조절' : '크기 조절';
    return `
      <button type="button" class="canvas-handle rotate-handle" data-handle="rotate" data-element-id="${element.id}" aria-label="회전">↻</button>
      <button type="button" class="canvas-handle resize-handle" data-handle="${element.type === 'arrow' ? 'length' : 'resize'}" data-element-id="${element.id}" aria-label="${resizeLabel}">↔</button>
    `;
  }

  function seatDisplayValue(seat) {
    return seatOccupant(seat).value;
  }

  function seatOccupant(seat) {
    const student = seat.assignments?.student || '';
    const staff = seat.assignments?.staff || '';
    if (staff) return { mode: 'staff', value: staff };
    if (student) return { mode: 'student', value: student };
    return { mode: '', value: '' };
  }

  function selectedElementPopoverHtml(seating) {
    if (!state.editMode) return '';
    const selected = state.seating.selectedIds
      .map((id) => seating.elements.find((element) => element.id === id))
      .filter(Boolean);
    if (!selected.length) return '';
    const bounds = selected.reduce((box, element) => mergeBoxes(box, elementBox(element)), null);
    const position = selectedPopoverPosition(bounds || { x: 8, y: 8, width: 1, height: 1 });
    if (selected.length > 1) {
      return `
        <div class="selected-element-popover" style="left:${position.left}px;top:${position.top}px">
          <strong>선택 요소 ${selected.length}개</strong>
          <div class="inline-row">
            <button type="button" class="small-button" data-action="element-rotate-left">-15도</button>
            <button type="button" class="small-button" data-action="element-rotate-right">+15도</button>
            <button type="button" class="danger-button" data-action="delete-selected">삭제</button>
          </div>
        </div>
      `;
    }

    const element = selected[0];
    const isChair = element.type === 'chairGroup';
    const isArrow = element.type === 'arrow';
    const hasText = ['stage', 'door', 'box', 'text'].includes(element.type);
    const width = isChair ? element.cols : element.width;
    const height = isChair ? element.rows : element.height;
    const colors = elementColorPalette(element.type);

    return `
      <div class="selected-element-popover element-controls" style="left:${position.left}px;top:${position.top}px">
        <strong>선택 요소</strong>
        <div class="element-control-grid">
          <label>${isChair ? '가로(칸)' : '가로'}
            <input data-selected-field="${isChair ? 'cols' : 'width'}" type="number" min="1" value="${escapeAttr(width || 1)}">
          </label>
          <label>${isChair ? '세로(칸)' : '세로'}
            <input data-selected-field="${isChair ? 'rows' : 'height'}" type="number" min="1" value="${escapeAttr(height || 1)}">
          </label>
        </div>
        ${!isChair ? `
          <label>회전
            <span class="inline-row">
              <button type="button" class="small-button" data-action="element-rotate-left">-15도</button>
              <input data-selected-field="rotation" type="number" step="15" value="${escapeAttr(element.rotation || 0)}">
              <button type="button" class="small-button" data-action="element-rotate-right">+15도</button>
            </span>
          </label>
        ` : ''}
        ${hasText ? `
          <label>텍스트
            <input data-selected-field="text" value="${escapeAttr(element.labels?.[state.language] || elementText(element))}">
          </label>
          <label>글자 크기
            <input data-selected-field="fontSize" type="number" min="8" max="72" value="${escapeAttr(element.fontSize || 18)}">
          </label>
        ` : ''}
        ${isArrow ? `
          <label>화살표 길이
            <span class="inline-row">
              <button type="button" class="small-button" data-action="element-width-down">-</button>
              <input data-selected-field="width" type="number" min="20" value="${escapeAttr(element.width || 120)}">
              <button type="button" class="small-button" data-action="element-width-up">+</button>
            </span>
          </label>
        ` : ''}
        ${isArrow || element.type === 'box' ? `
          <div class="color-dot-row">
            ${colors.map((color) => `<button type="button" class="color-dot ${normalizeColor(element.color) === color.toLowerCase() ? 'is-active' : ''}" style="background:${color}" data-action="element-color" data-color="${color}" aria-label="색상"></button>`).join('')}
          </div>
        ` : ''}
        <button type="button" class="danger-button" data-action="delete-selected">삭제</button>
      </div>
    `;
  }

  function selectedPopoverPosition(box) {
    const layout = currentSeatingLayout();
    const canvasWidth = layout.orientation === 'portrait' ? 794 : 1123;
    const canvasHeight = layout.orientation === 'portrait' ? 1123 : 794;
    const width = 238;
    const height = 310;
    const rightSide = box.x + box.width + 12;
    const left = rightSide + width <= canvasWidth - 8 ? rightSide : Math.max(8, box.x - width - 12);
    const top = clamp(Math.round(box.y), 8, Math.max(8, canvasHeight - height - 8));
    return { left: Math.round(left), top };
  }

  function mergeBoxes(a, b) {
    if (!a) return { ...b };
    const left = Math.min(a.x, b.x);
    const top = Math.min(a.y, b.y);
    const right = Math.max(a.x + a.width, b.x + b.width);
    const bottom = Math.max(a.y + a.height, b.y + b.height);
    return { x: left, y: top, width: right - left, height: bottom - top };
  }

  function elementColorPalette(type) {
    if (type === 'box') {
      return ['#ffffff', '#000000', '#f8d7da', '#ffe5b4', '#fff3b0', '#d8f3dc', '#cdeffd', '#dbeafe', '#e9d5ff', '#fce7f3'];
    }
    return ['#d92727', '#1c64f2', '#16a34a', '#f59e0b', '#111827', '#ffffff', '#000000', '#f8d7da', '#cdeffd', '#e9d5ff'];
  }

  function normalizeColor(color) {
    return String(color || '').toLowerCase();
  }

  function readableTextColor(color) {
    const normalized = normalizeColor(color).replace('#', '');
    if (normalized.length !== 6) return '#050505';
    const r = parseInt(normalized.slice(0, 2), 16);
    const g = parseInt(normalized.slice(2, 4), 16);
    const b = parseInt(normalized.slice(4, 6), 16);
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b);
    return luminance < 96 ? '#ffffff' : '#050505';
  }

  function openStudentCountsModal() {
    const seating = currentSeatingCanvas();
    const pending = {
      groupCount: clamp(Number(seating.groupCount) || 1, 1, 80),
      defaultMembers: clamp(Number(seating.defaultMembers) || 0, 0, 80),
      studentCounts: [...(seating.studentCounts || [])],
    };
    resizeStudentPending(pending);
    renderStudentCountsModal(pending);
  }

  function renderStudentCountsModal(pending) {
    els.modalLayer.hidden = false;
    const rows = pending.studentCounts.map((count, index) => `
      <label class="student-count-row">
        <span>${index + 1}조</span>
        <input data-student-count-index="${index}" type="number" min="0" max="100" value="${escapeAttr(count)}">
      </label>
    `).join('');
    els.modalLayer.innerHTML = `
      <div class="modal seating-count-modal">
        <div class="modal-header">
          <strong>학생 인원수</strong>
          <button type="button" class="small-button" data-modal-action="close">X</button>
        </div>
        <div class="modal-body">
          <div class="student-count-tools">
            <label>총 조 수
              <input data-student-group-count type="number" min="1" max="80" value="${escapeAttr(pending.groupCount)}">
            </label>
            <label>조별 기본 인원수
              <input data-student-default-members type="number" min="0" max="80" value="${escapeAttr(pending.defaultMembers)}">
            </label>
            <button type="button" class="small-button" data-modal-action="resize-student-groups">조 수 반영</button>
            <button type="button" class="small-button" data-modal-action="apply-default-students">기본인원 일괄적용</button>
          </div>
          <div class="student-count-grid">${rows}</div>
        </div>
        <div class="modal-footer">
          <span class="muted">Shift 배치 순서: 학생 숫자 전체 다음 간사</span>
          <button type="button" class="blue-button" data-modal-action="save-student-counts">저장</button>
        </div>
      </div>
    `;
    els.modalLayer.onclick = (event) => {
      const action = event.target.dataset.modalAction;
      if (!action) return;
      if (action === 'close') closeModal();
      if (action === 'resize-student-groups') {
        collectStudentCountsModal(pending);
        resizeStudentPending(pending);
        renderStudentCountsModal(pending);
      }
      if (action === 'apply-default-students') {
        collectStudentCountsModal(pending);
        pending.studentCounts = Array.from({ length: pending.groupCount }, () => pending.defaultMembers);
        renderStudentCountsModal(pending);
      }
      if (action === 'save-student-counts') {
        collectStudentCountsModal(pending);
        resizeStudentPending(pending);
        const seating = currentSeatingCanvas();
        pushSeatingUndo();
        seating.mode = 'student';
        seating.groupCount = pending.groupCount;
        seating.defaultMembers = pending.defaultMembers;
        seating.studentCounts = pending.studentCounts;
        saveDatabase();
        closeModal();
        renderSeating();
      }
    };
  }

  function collectStudentCountsModal(pending) {
    pending.groupCount = clamp(Number(els.modalLayer.querySelector('[data-student-group-count]')?.value) || pending.groupCount, 1, 80);
    pending.defaultMembers = clamp(Number(els.modalLayer.querySelector('[data-student-default-members]')?.value) || 0, 0, 80);
    els.modalLayer.querySelectorAll('[data-student-count-index]').forEach((input) => {
      pending.studentCounts[Number(input.dataset.studentCountIndex)] = clamp(Number(input.value) || 0, 0, 100);
    });
  }

  function resizeStudentPending(pending) {
    while (pending.studentCounts.length < pending.groupCount) pending.studentCounts.push(pending.defaultMembers);
    pending.studentCounts = pending.studentCounts.slice(0, pending.groupCount);
  }

  function openStaffCountsModal() {
    const seating = currentSeatingCanvas();
    const pending = {
      staffCounts: clone(seating.staffCounts || []),
      customRoles: clone(seating.customRoles || []),
    };
    renderStaffCountsModal(pending);
  }

  function renderStaffCountsModal(pending) {
    els.modalLayer.hidden = false;
    const builtinRows = pending.staffCounts.map((role, index) => staffCountModalRow(role, 'staff', index, false)).join('');
    const customRows = pending.customRoles.map((role, index) => staffCountModalRow(role, 'custom', index, true)).join('');
    els.modalLayer.innerHTML = `
      <div class="modal seating-count-modal">
        <div class="modal-header">
          <strong>간사 인원수</strong>
          <button type="button" class="small-button" data-modal-action="close">X</button>
        </div>
        <div class="modal-body">
          <div class="staff-count-table">
            <div class="staff-count-head"><span>직임명</span><span>표기명</span><span>인원수</span><span></span></div>
            ${builtinRows}
            ${customRows}
          </div>
        </div>
        <div class="modal-footer">
          <button type="button" class="ghost-button" data-modal-action="add-staff-role">직임 추가</button>
          <button type="button" class="blue-button" data-modal-action="save-staff-counts">저장</button>
        </div>
      </div>
    `;
    els.modalLayer.onclick = (event) => {
      const action = event.target.dataset.modalAction;
      if (event.target.matches('[data-delete-staff-role]')) {
        collectStaffCountsModal(pending);
        pending.customRoles.splice(Number(event.target.dataset.deleteStaffRole), 1);
        renderStaffCountsModal(pending);
        return;
      }
      if (!action) return;
      if (action === 'close') closeModal();
      if (action === 'add-staff-role') {
        collectStaffCountsModal(pending);
        pending.customRoles.push({ id: uid('role'), name: '새 직임', short: '새', count: 1 });
        renderStaffCountsModal(pending);
      }
      if (action === 'save-staff-counts') {
        collectStaffCountsModal(pending);
        const seating = currentSeatingCanvas();
        pushSeatingUndo();
        seating.mode = 'staff';
        seating.staffCounts = pending.staffCounts;
        seating.customRoles = pending.customRoles;
        saveDatabase();
        closeModal();
        renderSeating();
      }
    };
  }

  function staffCountModalRow(role, kind, index, removable) {
    return `
      <div class="staff-count-row" data-staff-row data-staff-kind="${kind}" data-staff-index="${index}">
        <input data-staff-field="name" value="${escapeAttr(role.name || t(role.id) || '')}">
        <input data-staff-field="short" value="${escapeAttr(role.short || role.name || role.id || '')}">
        <input data-staff-field="count" type="number" min="0" max="100" value="${escapeAttr(role.count || 0)}">
        ${removable ? `<button type="button" class="list-delete-button" data-delete-staff-role="${index}" aria-label="직임 삭제">X</button>` : '<span></span>'}
      </div>
    `;
  }

  function collectStaffCountsModal(pending) {
    els.modalLayer.querySelectorAll('[data-staff-row]').forEach((row) => {
      const index = Number(row.dataset.staffIndex);
      const target = row.dataset.staffKind === 'custom' ? pending.customRoles[index] : pending.staffCounts[index];
      if (!target) return;
      const name = row.querySelector('[data-staff-field="name"]')?.value.trim();
      const short = row.querySelector('[data-staff-field="short"]')?.value.trim();
      target.name = name || target.name || target.id || '';
      target.short = short || target.name.slice(0, 1) || target.id || '';
      target.count = clamp(Number(row.querySelector('[data-staff-field="count"]')?.value) || 0, 0, 100);
    });
  }

  function seatingPlacementSummaryHtml(seating) {
    const summary = seatingPlacementSummary(seating);
    return `
      <div class="seating-placement-summary">
        <div class="placement-card missing">
          <strong>빠짐</strong>
          <span>${summary.missing.length ? escapeHtml(summary.missing.join('  ')) : '없음'}</span>
        </div>
        <div class="placement-card matched">
          <strong>인원수 맞음</strong>
          <span>${summary.matched.length ? escapeHtml(summary.matched.join('  ')) : '없음'}</span>
        </div>
        <div class="placement-card excess">
          <strong>초과</strong>
          <span>${summary.excess.length ? escapeHtml(summary.excess.join('  ')) : '없음'}</span>
        </div>
      </div>
    `;
  }

  function onSeatingClick(event) {
    const action = event.target.dataset.action;
    if (!action) return;
    const seating = currentSeatingCanvas();
    const layout = currentSeatingLayout();
    if (action === 'set-orientation') {
      layout.orientation = event.target.dataset.orientation;
      state.seating.selectedIds = [];
      saveDatabase();
      renderSeating();
    }
    if (action === 'select-layout') {
      currentCamp().seating.activeLayoutId = event.target.dataset.layoutId;
      state.seating.selectedIds = [];
      saveDatabase();
      renderSeating();
    }
    if (action === 'open-layout-create') {
      event.stopPropagation();
      openSeatingLayoutCreatePopup(event.target);
    }
    if (action === 'open-student-counts') {
      seating.mode = 'student';
      saveDatabase();
      renderSeating();
      openStudentCountsModal();
    }
    if (action === 'open-staff-counts') {
      seating.mode = 'staff';
      saveDatabase();
      renderSeating();
      openStaffCountsModal();
    }
    if (action === 'add-chair') addCanvasElement('chairGroup');
    if (action === 'add-stage') addCanvasElement('stage');
    if (action === 'add-door') addCanvasElement('door');
    if (action === 'add-arrow') addCanvasElement('arrow');
    if (action === 'add-box') addCanvasElement('box');
    if (action === 'add-text') addCanvasElement('text');
    if (action === 'chair-size-down') updateSeatingNumber('chairSize', -1, 12, 42);
    if (action === 'chair-size-up') updateSeatingNumber('chairSize', 1, 12, 42);
    if (action === 'arrow-size-down') updateSeatingNumber('arrowSize', -0.1, 0.6, 2.4);
    if (action === 'arrow-size-up') updateSeatingNumber('arrowSize', 0.1, 0.6, 2.4);
    if (action === 'margin-down') updateSeatingNumber('printMargin', -1, 0, 80);
    if (action === 'margin-up') updateSeatingNumber('printMargin', 1, 0, 80);
    if (action === 'element-rotate-left') updateSelectedElements((element) => {
      element.rotation = normalizeRotation((Number(element.rotation) || 0) - 15);
    });
    if (action === 'element-rotate-right') updateSelectedElements((element) => {
      element.rotation = normalizeRotation((Number(element.rotation) || 0) + 15);
    });
    if (action === 'element-width-down') updateSelectedElements((element) => {
      element.width = Math.max(20, (Number(element.width) || 120) - 10);
    });
    if (action === 'element-width-up') updateSelectedElements((element) => {
      element.width = (Number(element.width) || 120) + 10;
    });
    if (action === 'element-color') updateSelectedElements((element) => {
      element.color = event.target.dataset.color;
    });
    if (action === 'delete-selected') deleteSelectedElements();
    if (action === 'select-all-seating-languages') toggleAll('.seating-export-lang', els.seatingView);
    if (action === 'copy-seating') exportSeatingClipboard();
    if (action === 'png-seating') exportSeatingPng();
    if (action === 'pdf-seating') exportSeatingPdf();
  }

  function onSeatingChange(event) {
    const seating = currentSeatingCanvas();
    if (event.target.matches('[data-chair-size]')) {
      seating.chairSize = clamp(Number(event.target.value) || seating.chairSize, 12, 42);
      saveDatabase();
      renderSeating();
    }
    if (event.target.matches('[data-print-margin]')) {
      seating.printMargin = clamp(Number(event.target.value) || 0, 0, 80);
      saveDatabase();
      renderSeating();
    }
    if (event.target.matches('[data-arrow-size]')) {
      seating.arrowSize = clamp(Number(event.target.value) || 1, 0.6, 2.4);
      saveDatabase();
      renderSeating();
    }
    if (event.target.matches('[data-selected-field]')) {
      updateSelectedField(event.target.dataset.selectedField, event.target.value);
    }
  }

  function updateSelectedElements(mutator) {
    const seating = currentSeatingCanvas();
    const selected = state.seating.selectedIds
      .map((id) => seating.elements.find((element) => element.id === id))
      .filter(Boolean);
    if (!selected.length) return;
    pushSeatingUndo();
    selected.forEach((element) => {
      mutator(element);
      keepElementInsideCanvas(element);
    });
    saveDatabase();
    renderSeating();
  }

  function updateSelectedField(field, rawValue) {
    const seating = currentSeatingCanvas();
    const element = seating.elements.find((item) => item.id === state.seating.selectedIds[0]);
    if (!element) return;
    pushSeatingUndo();
    if (field === 'text') {
      element.labels = element.labels || {};
      element.labels[state.language] = rawValue.trim();
    } else if (field === 'rotation') {
      element.rotation = normalizeRotation(Number(rawValue) || 0);
    } else if (field === 'cols' || field === 'rows') {
      element[field] = clamp(Math.round(Number(rawValue) || 1), 1, 80);
    } else if (field === 'fontSize') {
      element.fontSize = clamp(Math.round(Number(rawValue) || 18), 8, 72);
    } else {
      element[field] = Math.max(1, Math.round(Number(rawValue) || 1));
    }
    keepElementInsideCanvas(element);
    saveDatabase();
    renderSeating();
  }

  function normalizeRotation(value) {
    const rounded = Math.round(value / 15) * 15;
    return ((rounded % 360) + 360) % 360;
  }

  function onSeatingMouseDown(event) {
    const canvas = event.target.closest('#seatingCanvas');
    if (!canvas || !state.editMode) return;
    const handle = event.target.closest('[data-handle]');
    if (handle) {
      const element = findCanvasElement(handle.dataset.elementId);
      if (!element) return;
      event.preventDefault();
      event.stopPropagation();
      pushSeatingUndo();
      state.seating.selectedIds = [element.id];
      state.seating.transforming = {
        type: handle.dataset.handle,
        elementId: element.id,
        startX: event.clientX,
        startY: event.clientY,
        original: clone(element),
      };
      return;
    }
    const cell = event.target.closest('.chair-cell');
    if (cell && event.ctrlKey && event.shiftKey && event.button === 0) {
      event.preventDefault();
      event.stopPropagation();
      toggleSeatInactive(cell);
      return;
    }
    if (cell && event.shiftKey) {
      event.preventDefault();
      beginSeatFillDrag(cell, event.button === 2 ? 'clear' : 'place');
      applySeatDragRange(cell);
      return;
    }
    const elementNode = event.target.closest('.canvas-element');
    if (elementNode) {
      const element = findCanvasElement(elementNode.dataset.elementId);
      if (!element) return;
      event.preventDefault();
      pushSeatingUndo();
      if (event.ctrlKey) {
        const copy = cloneCanvasElement(element);
        currentSeatingCanvas().elements.push(copy);
        state.seating.selectedIds = [copy.id];
        state.seating.dragging = {
          ids: [copy.id],
          startX: event.clientX,
          startY: event.clientY,
          originals: [{ id: copy.id, x: copy.x, y: copy.y }],
        };
        renderSeating();
        return;
      }
      if (!state.seating.selectedIds.includes(element.id)) {
        state.seating.selectedIds = [element.id];
      }
      state.seating.dragging = {
        ids: [...state.seating.selectedIds],
        startX: event.clientX,
        startY: event.clientY,
        originals: state.seating.selectedIds.map((id) => {
          const item = findCanvasElement(id);
          return { id, x: item.x, y: item.y };
        }),
      };
      renderSeating();
      return;
    }
    if (event.target === canvas) {
      const rect = canvas.getBoundingClientRect();
      state.seating.marquee = {
        startX: event.clientX - rect.left,
        startY: event.clientY - rect.top,
        currentX: event.clientX - rect.left,
        currentY: event.clientY - rect.top,
      };
      renderSeating();
    }
  }

  function onSeatingMouseMove(event) {
    if (state.seating.fillDrag && event.shiftKey) {
      const cell = event.target.closest?.('.chair-cell') || seatingCellFromPoint(event);
      if (cell) applySeatDragRange(cell);
      return;
    }
    if (state.seating.transforming) {
      updateCanvasTransform(event);
      return;
    }
    if (state.seating.dragging) {
      const drag = state.seating.dragging;
      const dx = event.clientX - drag.startX;
      const dy = event.clientY - drag.startY;
      drag.originals.forEach((original) => {
        const element = findCanvasElement(original.id);
        if (element) {
          element.x = original.x + dx;
          element.y = original.y + dy;
          keepElementInsideCanvas(element);
        }
      });
      renderSeating();
      return;
    }
    if (state.seating.marquee) {
      const canvas = document.getElementById('seatingCanvas');
      const rect = canvas.getBoundingClientRect();
      state.seating.marquee.currentX = event.clientX - rect.left;
      state.seating.marquee.currentY = event.clientY - rect.top;
      drawMarquee();
    }
  }

  function onSeatingMouseUp() {
    state.seating.fillDrag = null;
    if (state.seating.transforming) {
      state.seating.transforming = null;
      saveDatabase();
      renderSeating();
    }
    if (state.seating.dragging) {
      state.seating.dragging = null;
      saveDatabase();
      renderSeating();
    }
    if (state.seating.marquee) {
      selectElementsInMarquee();
      state.seating.marquee = null;
      renderSeating();
    }
  }

  function updateCanvasTransform(event) {
    const transform = state.seating.transforming;
    const element = findCanvasElement(transform.elementId);
    if (!element) return;
    const original = transform.original;
    const dx = event.clientX - transform.startX;
    const dy = event.clientY - transform.startY;

    if (transform.type === 'resize') {
      if (element.type === 'chairGroup') {
        const size = currentSeatingCanvas().chairSize || 22;
        element.cols = clamp(original.cols + Math.round(dx / size), 1, 80);
        element.rows = clamp(original.rows + Math.round(dy / size), 1, 80);
      } else {
        element.width = Math.max(18, Math.round((original.width || 80) + dx));
        element.height = Math.max(18, Math.round((original.height || 30) + dy));
        if (element.fontSize) {
          const scale = Math.max(element.width / (original.width || element.width), element.height / (original.height || element.height));
          element.fontSize = clamp(Math.round((original.fontSize || 18) * scale), 8, 72);
        }
      }
    }

    if (transform.type === 'length') {
      const bounds = seatingMovementBounds();
      const maxWidth = Math.max(24, bounds.right - (original.x || 0) - arrowHeadWidth());
      element.width = clamp(Math.round((original.width || 120) + dx), 24, maxWidth);
      renderSeating();
      return;
    }

    if (transform.type === 'rotate') {
      const box = elementBox(original);
      const canvas = document.getElementById('seatingCanvas');
      const rect = canvas.getBoundingClientRect();
      const centerX = box.x + box.width / 2;
      const centerY = box.y + box.height / 2;
      const pointerX = event.clientX - rect.left;
      const pointerY = event.clientY - rect.top;
      const angle = Math.atan2(pointerY - centerY, pointerX - centerX) * 180 / Math.PI;
      element.rotation = normalizeRotation(angle);
    }

    keepElementInsideCanvas(element);
    renderSeating();
  }

  function onSeatingMouseOver(event) {
    if (!state.editMode || !state.seating.fillDrag || !event.shiftKey) return;
    const cell = event.target.closest('.chair-cell');
    if (cell) applySeatDragRange(cell);
  }

  function seatingCellFromPoint(event) {
    const node = document.elementFromPoint(event.clientX, event.clientY);
    return node?.closest?.('.chair-cell') || null;
  }

  function onSeatingDoubleClick(event) {
    if (!state.editMode) return;
    const cell = event.target.closest('.chair-cell');
    if (cell) {
      if (event.shiftKey) return;
      const element = findCanvasElement(cell.dataset.elementId);
      const seat = ensureSeat(element, cell.dataset.seatKey);
      if (event.altKey) {
        if (!seat.inactive) openSeatInlineInput(cell, element, seat);
      } else {
        toggleSeatInactive(cell);
      }
      return;
    }
    const node = event.target.closest('.canvas-element');
    if (!node) return;
    const element = findCanvasElement(node.dataset.elementId);
    if (!element) return;
    if (['stage', 'door', 'box', 'text'].includes(element.type)) {
      event.preventDefault();
      event.stopPropagation();
      state.seating.selectedIds = [element.id];
      openElementTextMiniPopup(event.clientX, event.clientY, element);
    }
  }

  function toggleSeatInactive(cell) {
    const element = findCanvasElement(cell.dataset.elementId);
    if (!element) return;
    const seat = ensureSeat(element, cell.dataset.seatKey);
    pushSeatingUndo();
    seat.inactive = !seat.inactive;
    if (seat.inactive) seat.assignments = {};
    saveDatabase();
    renderSeating();
  }

  function openSeatInlineInput(cell, element, seat) {
    const mode = currentSeatingCanvas().mode;
    const input = document.createElement('input');
    input.className = 'seat-inline-input';
    input.value = seat.assignments?.[mode] || '';
    cell.innerHTML = '';
    cell.appendChild(input);
    input.focus();
    input.select();

    let committed = false;
    const commit = (shouldRender = true) => {
      if (committed) return;
      committed = true;
      pushSeatingUndo();
      const value = input.value.trim();
      seat.assignments = {};
      if (value) seat.assignments[mode] = value;
      saveDatabase();
      if (shouldRender) renderSeating();
    };

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commit();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        renderSeating();
      }
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(event.key)) {
        event.preventDefault();
        commit(false);
        const nextKey = nextSeatKey(cell.dataset.seatKey, event.key, element);
        const nextCell = nextKey ? document.querySelector(`[data-element-id="${element.id}"][data-seat-key="${nextKey}"]`) : null;
        if (nextCell) {
          const nextSeat = ensureSeat(element, nextKey);
          setTimeout(() => openSeatInlineInput(nextCell, element, nextSeat), 0);
        } else {
          renderSeating();
        }
      }
    });
    input.addEventListener('blur', () => commit(), { once: true });
  }

  function nextSeatKey(key, arrowKey, element) {
    const [rowText, colText] = key.split('-');
    let row = Number(rowText);
    let col = Number(colText);
    if (arrowKey === 'ArrowLeft') col -= 1;
    if (arrowKey === 'ArrowRight') col += 1;
    if (arrowKey === 'ArrowUp') row -= 1;
    if (arrowKey === 'ArrowDown') row += 1;
    if (row < 0 || col < 0 || row >= element.rows || col >= element.cols) return '';
    return `${row}-${col}`;
  }

  function openElementInlineTextInput(node, element) {
    const input = document.createElement('input');
    input.className = 'element-inline-input';
    input.value = element.labels?.[state.language] || elementText(element);
    node.innerHTML = '';
    node.appendChild(input);
    input.focus();
    input.select();

    let committed = false;
    const commit = () => {
      if (committed) return;
      committed = true;
      pushSeatingUndo();
      element.labels = element.labels || {};
      element.labels[state.language] = input.value.trim();
      saveDatabase();
      renderSeating();
    };

    input.addEventListener('keydown', (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commit();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        renderSeating();
      }
    });
    input.addEventListener('blur', commit, { once: true });
  }

  function openElementTextMiniPopup(x, y, element) {
    const currentText = element.labels?.[state.language] || elementText(element);
    const currentFontSize = element.fontSize || (element.type === 'stage' ? 24 : 18);
    els.contextMenu.classList.add('text-mini-popover');
    els.contextMenu.innerHTML = `
      <label>텍스트
        <input data-mini-text value="${escapeAttr(currentText)}">
      </label>
      <label>글자 크기
        <input data-mini-font-size type="number" min="8" max="72" value="${escapeAttr(currentFontSize)}">
      </label>
      <div class="inline-row">
        <button type="button" class="blue-button" data-mini-apply>반영</button>
        <button type="button" class="ghost-button" data-mini-close>닫기</button>
      </div>
    `;
    els.contextMenu.style.left = `${x}px`;
    els.contextMenu.style.top = `${y}px`;
    els.contextMenu.hidden = false;
    const textInput = els.contextMenu.querySelector('[data-mini-text]');
    const fontInput = els.contextMenu.querySelector('[data-mini-font-size]');
    const commit = () => {
      pushSeatingUndo();
      element.labels = element.labels || {};
      element.labels[state.language] = textInput.value.trim();
      element.fontSize = clamp(Math.round(Number(fontInput.value) || currentFontSize), 8, 72);
      saveDatabase();
      hideContextMenu();
      renderSeating();
    };
    els.contextMenu.onclick = (event) => {
      if (event.target.closest('[data-mini-apply]')) commit();
      if (event.target.closest('[data-mini-close]')) hideContextMenu();
    };
    els.contextMenu.onkeydown = (event) => {
      if (event.key === 'Enter') {
        event.preventDefault();
        commit();
      }
      if (event.key === 'Escape') {
        event.preventDefault();
        hideContextMenu();
      }
    };
    setTimeout(() => {
      textInput.focus();
      textInput.select();
    }, 0);
  }

  function onSeatingContextMenu(event) {
    const canvas = event.target.closest('#seatingCanvas');
    if (!canvas || !state.editMode) return;
    event.preventDefault();
    if (event.shiftKey && event.target.closest('.chair-cell')) return;
    const rect = canvas.getBoundingClientRect();
    state.seating.contextPoint = {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
    const node = event.target.closest('.canvas-element');
    const items = [
      { label: '의자추가', action: () => addCanvasElement('chairGroup') },
      { label: '문추가', action: () => addCanvasElement('door') },
      { label: '화살표추가', action: () => addCanvasElement('arrow') },
      { label: '네모박스 추가', action: () => addCanvasElement('box') },
      { label: '텍스트 추가', action: () => addCanvasElement('text') },
      { label: '번역변경', action: () => openTranslationEditor(node ? findCanvasElement(node.dataset.elementId)?.textKey || 'entrance' : 'entrance') },
    ];
    if (node) {
      items.push({ label: '삭제', danger: true, action: deleteSelectedElements });
      state.seating.selectedIds = [node.dataset.elementId];
      renderSeating();
    }
    showContextMenu(event.clientX, event.clientY, items);
  }

  function openSeatingLayoutCreatePopup(anchor) {
    const rect = anchor.getBoundingClientRect();
    const camp = currentCamp();
    els.contextMenu.classList.remove('text-mini-popover');
    els.contextMenu.classList.add('seating-layout-popover');
    els.contextMenu.innerHTML = `
      <label>배치도 이름
        <input data-new-layout-name placeholder="이름" value="${escapeAttr(`${camp.seating.layouts.length + 1}일차`)}">
      </label>
      <label>시작값
        <select data-new-layout-source>
          <option value="default">기본값</option>
          ${camp.seating.layouts.map((item) => `<option value="${item.id}">${escapeHtml(item.name)} 복사</option>`).join('')}
        </select>
      </label>
      <div class="inline-row">
        <button type="button" class="blue-button" data-layout-create>생성</button>
        <button type="button" class="ghost-button" data-layout-close>닫기</button>
      </div>
    `;
    els.contextMenu.style.left = `${Math.max(8, rect.left)}px`;
    els.contextMenu.style.top = `${rect.bottom + 6}px`;
    els.contextMenu.hidden = false;
    els.contextMenu.onclick = (event) => {
      if (event.target.closest('[data-layout-close]')) {
        hideContextMenu();
        return;
      }
      if (event.target.closest('[data-layout-create]')) {
        const name = els.contextMenu.querySelector('[data-new-layout-name]').value.trim() || `${camp.seating.layouts.length + 1}일차`;
        const source = els.contextMenu.querySelector('[data-new-layout-source]').value;
        hideContextMenu();
        createSeatingLayout(name, source);
      }
    };
    setTimeout(() => els.contextMenu.querySelector('[data-new-layout-name]')?.focus(), 0);
  }

  function createSeatingLayout(name, source) {
    const finalName = name || `${currentCamp().seating.layouts.length + 1}일차`;
    const finalSource = source || 'default';
    let layout;
    if (finalSource === 'default') {
      layout = {
        id: uid('layout'),
        name: finalName,
        orientation: 'landscape',
        orientations: {
          landscape: createDefaultSeatingCanvas('landscape'),
          portrait: createDefaultSeatingCanvas('portrait'),
        },
      };
    } else {
      const original = currentCamp().seating.layouts.find((item) => item.id === finalSource);
      layout = clone(original);
      layout.id = uid('layout');
      layout.name = finalName;
      Object.values(layout.orientations).forEach((canvas) => {
        canvas.elements.forEach((element) => {
          element.id = uid('el');
        });
      });
    }
    currentCamp().seating.layouts.push(layout);
    currentCamp().seating.activeLayoutId = layout.id;
    saveDatabase();
    renderSeating();
  }

  function addCanvasElement(type) {
    if (!state.editMode) return;
    const seating = currentSeatingCanvas();
    const point = state.seating.contextPoint || { x: 120, y: 120 };
    const cols = Number(els.seatingView.querySelector('[data-chair-cols]')?.value) || 8;
    const rows = Number(els.seatingView.querySelector('[data-chair-rows]')?.value) || 6;
    const base = { id: uid('el'), type, x: point.x, y: point.y, rotation: 0 };
    let element;
    if (type === 'chairGroup') element = { ...base, cols, rows, seats: {} };
    if (type === 'stage') element = { ...base, width: 260, height: 48, fontSize: 24, textKey: 'stage' };
    if (type === 'door') element = { ...base, width: 80, height: 28, fontSize: 18, textKey: 'door' };
    if (type === 'arrow') element = { ...base, width: 120, height: 16, color: '#d92727' };
    if (type === 'box') element = { ...base, width: 120, height: 46, fontSize: 18, color: '#ffffff', textKey: 'administration' };
    if (type === 'text') element = { ...base, width: 90, height: 30, fontSize: 20, textKey: 'entrance' };
    pushSeatingUndo();
    seating.elements.push(element);
    state.seating.selectedIds = [element.id];
    keepElementInsideCanvas(element);
    saveDatabase();
    renderSeating();
  }

  function fillSeat(cell) {
    const seating = currentSeatingCanvas();
    const element = findCanvasElement(cell.dataset.elementId);
    if (!element) return;
    if (placeSeatValue(seating, element, cell.dataset.seatKey)) {
      saveDatabase();
      renderSeating();
    }
  }

  function beginSeatFillDrag(cell, action = 'place') {
    const element = findCanvasElement(cell.dataset.elementId);
    if (!element) return;
    if (action === 'place') ensureSeatFillSession(currentSeatingCanvas());
    else pushSeatingUndo();
    state.seating.fillDrag = {
      action,
      elementId: element.id,
      startKey: cell.dataset.seatKey,
      filled: new Set(),
    };
  }

  function applySeatDragRange(cell) {
    const seating = currentSeatingCanvas();
    const element = findCanvasElement(cell.dataset.elementId);
    if (!element) return;
    if (!state.seating.fillDrag) beginSeatFillDrag(cell);
    const drag = state.seating.fillDrag;
    const keys = drag?.elementId === element.id
      ? seatKeysInRange(drag.startKey, cell.dataset.seatKey)
      : [cell.dataset.seatKey];
    let changed = false;
    keys.forEach((key) => {
      changed = (drag.action === 'clear' ? clearSeatValue(element, key) : placeSeatValue(seating, element, key, drag)) || changed;
    });
    if (changed) {
      saveDatabase();
      renderSeating();
    }
  }

  function seatKeysInRange(startKey, endKey) {
    const [startRow, startCol] = startKey.split('-').map(Number);
    const [endRow, endCol] = endKey.split('-').map(Number);
    const minRow = Math.min(startRow, endRow);
    const maxRow = Math.max(startRow, endRow);
    const minCol = Math.min(startCol, endCol);
    const maxCol = Math.max(startCol, endCol);
    const keys = [];
    for (let row = minRow; row <= maxRow; row += 1) {
      for (let col = minCol; col <= maxCol; col += 1) {
        keys.push(`${row}-${col}`);
      }
    }
    return keys;
  }

  function placeSeatValue(seating, element, key, drag = null) {
    ensureSeatFillSession(seating);
    const sessionKey = `${element.id}:${key}`;
    if (drag?.filled?.has(sessionKey)) return false;
    const item = nextSeatFillItem(seating, state.seating.fillSession.cursor);
    if (!item) return false;
    const seat = ensureSeat(element, key);
    if (seat.inactive) return false;
    seat.assignments = {};
    seat.assignments[item.mode] = item.value;
    state.seating.fillSession.cursor += 1;
    drag?.filled?.add(sessionKey);
    return true;
  }

  function clearSeatValue(element, key) {
    const seat = ensureSeat(element, key);
    if (!seat.assignments || (!seat.assignments.student && !seat.assignments.staff)) return false;
    seat.assignments = {};
    return true;
  }

  function ensureSeatFillSession(seating) {
    if (state.seating.fillSession) return;
    state.seating.fillSession = { mode: seating.mode, cursor: 0 };
    pushSeatingUndo();
  }

  function nextSeatFillItem(seating, cursor) {
    return seatFillSequence(seating)[cursor] || null;
  }

  function seatFillSequence(seating) {
    return [
      ...expectedSeatValues(seating, 'student').map((value) => ({ mode: 'student', value })),
      ...expectedSeatValues(seating, 'staff').map((value) => ({ mode: 'staff', value })),
    ];
  }

  function openTranslationEditor(term) {
    const camp = currentCamp();
    const current = t(term);
    els.translationEditor.hidden = false;
    els.translationEditor.innerHTML = `
      <form class="translation-form">
        <label>번역변경
          <select name="term">
            ${translationTermOptions(term)}
          </select>
        </label>
        <label class="wide-field">텍스트
          <input name="value" value="${escapeAttr(current)}">
        </label>
        <label>현재 언어
          <input value="${escapeAttr(languageLabel(state.language))}" disabled>
        </label>
        <div class="inline-row">
          <button type="button" class="blue-button" data-action="save-translation">저장</button>
          <button type="button" class="ghost-button" data-action="close-translation">닫기</button>
        </div>
        <span class="muted">${escapeHtml(campListLabel(camp))}</span>
      </form>
    `;
  }

  function hideTranslationEditor() {
    els.translationEditor.hidden = true;
    els.translationEditor.innerHTML = '';
  }

  function onTranslationEditorClick(event) {
    const action = event.target.dataset.action;
    if (!action) return;
    if (action === 'close-translation') {
      hideTranslationEditor();
      return;
    }
    if (action === 'save-translation') {
      const form = els.translationEditor.querySelector('form');
      const key = form.term.value;
      const value = form.value.value.trim();
      const camp = currentCamp();
      camp.customTranslations[state.language] = camp.customTranslations[state.language] || {};
      camp.customTranslations[state.language][key] = value;
      saveDatabase();
      hideTranslationEditor();
      renderViews();
    }
  }

  function showContextMenu(x, y, items) {
    els.contextMenu.classList.remove('text-mini-popover');
    els.contextMenu.classList.remove('seating-layout-popover');
    els.contextMenu.innerHTML = items.map((item, index) => `
      <button type="button" class="${item.danger ? 'is-danger' : ''}" data-menu-index="${index}">${escapeHtml(item.label)}</button>
    `).join('');
    els.contextMenu.style.left = `${x}px`;
    els.contextMenu.style.top = `${y}px`;
    els.contextMenu.hidden = false;
    els.contextMenu.onclick = (event) => {
      const button = event.target.closest('[data-menu-index]');
      if (!button) return;
      hideContextMenu();
      items[Number(button.dataset.menuIndex)].action();
    };
  }

  function hideContextMenu() {
    els.contextMenu.hidden = true;
    els.contextMenu.classList.remove('text-mini-popover');
    els.contextMenu.classList.remove('seating-layout-popover');
    els.contextMenu.innerHTML = '';
    els.contextMenu.onclick = null;
    els.contextMenu.onkeydown = null;
  }

  function undoCurrentView() {
    if (state.view === 'schedule' && state.scheduleUndo.length) {
      currentCamp().schedule = state.scheduleUndo.pop();
      saveDatabase();
      renderSchedule();
    }
    if (state.view === 'seating' && state.seatingUndo.length) {
      const layout = currentSeatingLayout();
      layout.orientations[layout.orientation] = state.seatingUndo.pop();
      saveDatabase();
      renderSeating();
    }
  }

  function pushSeatingUndo() {
    state.seatingUndo.push(clone(currentSeatingCanvas()));
    state.seatingUndo = state.seatingUndo.slice(-30);
  }

  async function exportReportClipboard() {
    const languages = checkedValues('.report-export-lang', els.reportView);
    try {
      const blob = await reportSelectionToPngBlob(currentCamp(), languages);
      await copyReportPngBlob(blob, `${fileBaseName(currentCamp())}-report.png`);
    } catch (error) {
      console.error(error);
      notify('소그룹보고서 이미지 복사에 실패했습니다.', 'error');
    }
  }

  async function exportReportPng() {
    const camp = currentCamp();
    const languages = checkedValues('.report-export-lang', els.reportView);
    try {
      for (const lang of languages) {
        const blob = await reportSelectionToPngBlob(camp, [lang]);
        downloadBlob(blob, `${fileBaseName(camp)}-report-${languageFilePart(lang)}.png`);
        await waitFrame();
      }
      notify('PNG 저장을 시작했습니다.');
    } catch (error) {
      console.error(error);
      notify('PNG 저장에 실패했습니다.', 'error');
    }
  }

  function exportReportPdf() {
    const languages = checkedValues('.report-export-lang', els.reportView);
    const element = createReportExportElement(languages, 'pdf');
    printElement(element);
  }

  async function copyReportPngBlob(blob, fallbackFilename) {
    if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
      try {
        await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
        notify('소그룹보고서 이미지를 클립보드에 복사했습니다.');
        return;
      } catch (error) {
        console.warn(error);
      }
    }
    downloadBlob(blob, fallbackFilename);
    notify('현재 주소에서는 이미지 클립보드가 제한되어 PNG로 저장했습니다.');
  }

  function reportSelectionToPngBlob(camp, languages) {
    const docs = languages.map((lang) => ({ camp, lang, width: 794, height: 1123 }));
    if (!docs.length) throw new Error('No report export languages');
    const gap = 28;
    const width = 794;
    const height = docs.reduce((sum, doc) => sum + doc.height, 0) + Math.max(0, docs.length - 1) * gap;
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const context = canvas.getContext('2d');
    context.scale(scale, scale);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    let y = 0;
    docs.forEach((doc) => {
      drawReportCanvasDocument(context, doc.camp, doc.lang, 0, y, doc.width, doc.height);
      y += doc.height + gap;
    });
    return canvasToBlob(canvas);
  }

  function drawReportCanvasDocument(context, camp, lang, offsetX, offsetY, width, height) {
    const report = migrateReport(camp.report);
    const margin = Math.max(0, Math.min(80, Number(report.printMargin) || 0));
    const fonts = report.fontSizes;
    const titleHeight = 34;
    const gridX = offsetX + margin;
    const gridY = offsetY + margin + titleHeight;
    const gridW = width - margin * 2;
    const gridH = height - margin * 2 - titleHeight;
    const colLabel = 120;
    const colValue = Math.max(80, (gridW - colLabel * 2) / 2);
    const colWidths = [colLabel, colValue, colLabel, colValue];
    const rows = reportRows(camp, lang);
    const rowHeights = reportCanvasRowHeights(rows, report, gridH);

    context.fillStyle = '#ffffff';
    context.fillRect(offsetX, offsetY, width, height);
    context.fillStyle = '#050505';
    context.font = `700 ${Number(fonts.title) || 18}px "Malgun Gothic", Arial, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillText(reportTitleText(lang), offsetX + width / 2, offsetY + margin + titleHeight / 2);

    let y = gridY;
    rows.forEach((row, rowIndex) => {
      let x = gridX;
      let colIndex = 0;
      const rowHeight = rowHeights[rowIndex];
      row.cells.forEach((cell) => {
        const span = reportCellSpan(cell);
        const cellW = colWidths.slice(colIndex, colIndex + span).reduce((sum, item) => sum + item, 0);
        drawReportCanvasCell(context, cell, x, y, cellW, rowHeight, fonts, lang);
        x += cellW;
        colIndex += span;
      });
      y += rowHeight;
    });
  }

  function reportCanvasRowHeights(rows, report, gridHeight) {
    const custom = report.layout.rowHeights || {};
    let fixed = 0;
    let flexBasis = 0;
    let flexWeight = 0;
    rows.forEach((row) => {
      const customHeight = Number(custom[row.id]);
      if (customHeight) fixed += Math.max(24, customHeight);
      else if (row.flex) {
        flexBasis += row.minHeight || 40;
        flexWeight += row.flex;
      } else {
        fixed += row.fixedHeight || row.minHeight || 40;
      }
    });
    const extra = Math.max(0, gridHeight - fixed - flexBasis);
    const heights = rows.map((row) => {
      const customHeight = Number(custom[row.id]);
      if (customHeight) return Math.max(24, customHeight);
      if (row.flex) return (row.minHeight || 40) + (flexWeight ? extra * row.flex / flexWeight : 0);
      return row.fixedHeight || row.minHeight || 40;
    });
    const total = heights.reduce((sum, item) => sum + item, 0);
    if (heights.length && total !== gridHeight) heights[heights.length - 1] += gridHeight - total;
    return heights;
  }

  function reportCellSpan(cell) {
    const className = cell.className || '';
    if (className.includes('report-span-4')) return 4;
    if (className.includes('report-span-3')) return 3;
    if (className.includes('report-span-2')) return 2;
    return 1;
  }

  function drawReportCanvasCell(context, cell, x, y, width, height, fonts, lang) {
    const className = cell.className || '';
    const isLabel = className.includes('report-label');
    const isFooter = className.includes('report-footer-camp');
    context.fillStyle = isLabel ? '#e6e6e6' : '#ffffff';
    context.fillRect(x, y, width, height);
    context.strokeStyle = '#222222';
    context.lineWidth = 1;
    context.strokeRect(x, y, width, height);
    context.fillStyle = '#050505';
    context.textBaseline = 'middle';
    context.font = `${isLabel || isFooter ? '700' : '500'} ${isFooter ? Number(fonts.campName) || 16 : Number(fonts.item) || 13}px "Malgun Gothic", Arial, sans-serif`;

    if (className.includes('report-role-cell')) {
      drawReportRoleCanvasCell(context, x, y, width, height, fonts, lang);
      return;
    }

    const alignCenter = isLabel || isFooter || className.includes('report-date-entry');
    context.textAlign = alignCenter ? 'center' : 'left';
    const padding = alignCenter ? 0 : 8;
    const lines = String(cell.text || '').split('\n');
    const lineHeight = Math.ceil((isFooter ? Number(fonts.campName) || 16 : Number(fonts.item) || 13) * 1.25);
    const totalHeight = lines.length * lineHeight;
    const startY = y + height / 2 - totalHeight / 2 + lineHeight / 2;
    lines.forEach((line, index) => {
      context.fillText(line, alignCenter ? x + width / 2 : x + padding, startY + index * lineHeight);
    });
  }

  function drawReportRoleCanvasCell(context, x, y, width, height, fonts, lang) {
    const fontSize = Number(fonts.item) || 13;
    context.font = `500 ${fontSize}px "Malgun Gothic", Arial, sans-serif`;
    context.textAlign = 'left';
    context.textBaseline = 'middle';
    context.fillStyle = '#050505';
    const labelWidth = 120;
    const valueWidth = Math.max(80, (width - labelWidth) / 2);
    const positions = [
      { text: `${t('writing', lang)} :`, x: x + 8, y: y + height * 0.32 },
      { text: `${t('praising', lang)} :`, x: x + valueWidth + 8, y: y + height * 0.32 },
      { text: `${t('timeKeeper', lang)} :`, x: x + 8, y: y + height * 0.68 },
      { text: `${t('prayer', lang)} :`, x: x + valueWidth + 8, y: y + height * 0.68 },
    ];
    positions.forEach((item) => context.fillText(item.text, item.x, item.y));
  }

  async function exportSeatingClipboard() {
    const languages = checkedValues('.seating-export-lang', els.seatingView);
    try {
      const blob = await seatingSelectionToPngBlob(languages);
      await copySeatingPngBlob(blob, `${fileBaseName(currentCamp())}-seating.png`);
    } catch (error) {
      console.error(error);
      notify('좌석배치도 이미지 복사에 실패했습니다.', 'error');
    }
  }

  async function exportSeatingPng() {
    const camp = currentCamp();
    const languages = checkedValues('.seating-export-lang', els.seatingView);
    try {
      for (const lang of languages) {
        const blob = await seatingSelectionToPngBlob([lang]);
        downloadBlob(blob, `${fileBaseName(camp)}-seating-${languageFilePart(lang)}.png`);
        await waitFrame();
      }
      notify('PNG 저장을 시작했습니다.');
    } catch (error) {
      console.error(error);
      notify('PNG 저장에 실패했습니다.', 'error');
    }
  }

  function exportSeatingPdf() {
    const languages = checkedValues('.seating-export-lang', els.seatingView);
    const element = createSeatingExportElement(languages, 'pdf');
    printElement(element);
  }

  async function copySeatingPngBlob(blob, fallbackFilename) {
    try {
      if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
        await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
        notify('좌석배치도 이미지를 클립보드에 복사했습니다.');
        return;
      }
      downloadBlob(blob, fallbackFilename);
      notify('현재 브라우저에서 이미지 클립보드가 제한되어 PNG로 저장했습니다.');
    } catch (error) {
      console.warn(error);
      downloadBlob(blob, fallbackFilename);
      notify('클립보드 복사가 제한되어 PNG로 저장했습니다.');
    }
  }

  function seatingSelectionToPngBlob(languages) {
    const docs = languages.map((lang) => seatingCanvasDocument(lang));
    if (!docs.length) throw new Error('No seating export languages');
    const gap = 28;
    const width = Math.max(...docs.map((doc) => doc.width));
    const height = docs.reduce((sum, doc) => sum + doc.height, 0) + Math.max(0, docs.length - 1) * gap;
    const maxCanvasSide = 16000;
    const scale = Math.min(2, maxCanvasSide / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(width * scale));
    canvas.height = Math.max(1, Math.ceil(height * scale));
    const context = canvas.getContext('2d');
    context.scale(scale, scale);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    let y = 0;
    docs.forEach((doc) => {
      drawSeatingCanvasDocument(context, doc, (width - doc.width) / 2, y);
      y += doc.height + gap;
    });
    return canvasToBlob(canvas);
  }

  function seatingCanvasDocument(lang) {
    const layout = currentSeatingLayout();
    const seating = currentSeatingCanvas();
    const size = seatingPageSize(layout.orientation);
    return { lang, layout, seating, width: size.width, height: size.height };
  }

  function seatingPageSize(orientation = currentSeatingLayout().orientation) {
    return orientation === 'portrait' ? { width: 794, height: 1123 } : { width: 1123, height: 794 };
  }

  function drawSeatingCanvasDocument(context, doc, offsetX, offsetY) {
    context.save();
    context.translate(offsetX, offsetY);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, doc.width, doc.height);
    context.strokeStyle = '#111111';
    context.lineWidth = 2;
    context.strokeRect(1, 1, doc.width - 2, doc.height - 2);
    doc.seating.elements.forEach((element) => drawSeatingCanvasElement(context, doc.seating, element, doc.lang));
    drawSeatingMarginOverlay(context, doc.width, doc.height, doc.seating.printMargin);
    context.restore();
  }

  function drawSeatingCanvasElement(context, seating, element, lang) {
    if (element.type === 'chairGroup') {
      drawSeatingChairGroup(context, seating, element);
      return;
    }
    if (element.type === 'arrow') {
      drawSeatingArrow(context, seating, element);
      return;
    }
    const width = Number(element.width) || 40;
    const height = Number(element.height) || 24;
    const x = Number(element.x) || 0;
    const y = Number(element.y) || 0;
    const rotation = Number(element.rotation) || 0;
    const color = element.type === 'stage' ? '#41516a' : element.type === 'door' ? '#e5f1df' : element.type === 'box' ? (element.color || '#ffffff') : 'transparent';
    const textColor = element.type === 'stage' ? '#ffffff' : readableTextColor(color);
    withSeatingRotation(context, x + width / 2, y + height / 2, rotation, () => {
      context.fillStyle = color;
      context.fillRect(x, y, width, height);
      if (element.type !== 'text') {
        context.strokeStyle = '#111111';
        context.lineWidth = element.type === 'stage' ? 0 : 1;
        if (element.type !== 'stage') context.strokeRect(x + 0.5, y + 0.5, width - 1, height - 1);
      }
      drawSeatingText(context, elementLabelForLanguage(element, lang), x + 4, y + 2, width - 8, height - 4, {
        size: Number(element.fontSize) || (element.type === 'stage' ? 24 : 18),
        weight: 900,
        color: textColor,
        maxLines: element.type === 'text' ? 3 : 2,
      });
    });
  }

  function drawSeatingChairGroup(context, seating, element) {
    const chairSize = Number(seating.chairSize) || 22;
    for (let row = 0; row < element.rows; row += 1) {
      for (let col = 0; col < element.cols; col += 1) {
        const key = `${row}-${col}`;
        const seat = element.seats?.[key] || {};
        const x = (Number(element.x) || 0) + col * chairSize;
        const y = (Number(element.y) || 0) + row * chairSize;
        const value = seat.inactive ? 'X' : seatDisplayValue(seat);
        context.fillStyle = seat.inactive ? '#050505' : '#f7fbff';
        context.fillRect(x, y, chairSize, chairSize);
        context.save();
        context.setLineDash([1, 2]);
        context.strokeStyle = '#111111';
        context.lineWidth = 1;
        context.strokeRect(x + 0.5, y + 0.5, chairSize - 1, chairSize - 1);
        context.restore();
        drawSeatingText(context, value, x + 1, y, chairSize - 2, chairSize, {
          size: 11,
          weight: 800,
          color: seat.inactive ? '#ffffff' : '#050505',
          maxLines: 1,
        });
      }
    }
  }

  function drawSeatingArrow(context, seating, element) {
    const scale = clamp(Number(seating.arrowSize) || 1, 0.6, 2.4);
    const width = Number(element.width) || 120;
    const bodyHeight = Math.round((Number(element.height) || 16) * scale);
    const headWidth = Math.round(28 * scale);
    const headHeight = Math.round(18 * scale);
    const x = Number(element.x) || 0;
    const y = Number(element.y) || 0;
    const color = element.color || '#d92727';
    withSeatingRotation(context, x + width / 2, y + bodyHeight / 2, Number(element.rotation) || 0, () => {
      context.fillStyle = color;
      context.fillRect(x, y, width, bodyHeight);
      context.beginPath();
      context.moveTo(x + width + headWidth, y + bodyHeight / 2);
      context.lineTo(x + width, y + bodyHeight / 2 - headHeight);
      context.lineTo(x + width, y + bodyHeight / 2 + headHeight);
      context.closePath();
      context.fill();
    });
  }

  function withSeatingRotation(context, centerX, centerY, degrees, callback) {
    context.save();
    if (degrees) {
      context.translate(centerX, centerY);
      context.rotate((degrees * Math.PI) / 180);
      context.translate(-centerX, -centerY);
    }
    callback();
    context.restore();
  }

  function elementLabelForLanguage(element, lang) {
    return element.labels?.[lang] || t(element.textKey || 'entrance', lang);
  }

  function drawSeatingText(context, text, x, y, width, height, options) {
    const fontSize = Number(options.size) || 12;
    const lineHeight = Math.ceil(fontSize * 1.18);
    context.font = `${options.weight || 700} ${fontSize}px "Malgun Gothic", Arial, sans-serif`;
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = options.color || '#050505';
    const lines = wrapCanvasText(context, String(text || ''), Math.max(4, width), options.maxLines || 2);
    const totalHeight = lines.length * lineHeight;
    const firstY = y + height / 2 - totalHeight / 2 + lineHeight / 2;
    lines.forEach((line, index) => context.fillText(line, x + width / 2, firstY + index * lineHeight));
  }

  function drawSeatingMarginOverlay(context, width, height, rawMargin) {
    const margin = clamp(Number(rawMargin) || 0, 0, 80);
    if (!margin) return;
    context.save();
    context.beginPath();
    context.rect(0, 0, width, margin);
    context.rect(0, height - margin, width, margin);
    context.rect(0, margin, margin, height - margin * 2);
    context.rect(width - margin, margin, margin, height - margin * 2);
    context.clip();
    context.fillStyle = 'rgba(100, 116, 139, 0.08)';
    context.fillRect(0, 0, width, margin);
    context.fillRect(0, height - margin, width, margin);
    context.fillRect(0, margin, margin, height - margin * 2);
    context.fillRect(width - margin, margin, margin, height - margin * 2);
    context.strokeStyle = 'rgba(100, 116, 139, 0.32)';
    context.lineWidth = 1;
    for (let i = -height; i < width + height; i += 12) {
      context.beginPath();
      context.moveTo(i, height);
      context.lineTo(i + height, 0);
      context.stroke();
    }
    context.restore();
  }

  async function exportScheduleClipboard() {
    const camp = currentCamp();
    const targets = checkedValues('.schedule-export-target', els.scheduleView);
    const languages = checkedValues('.schedule-export-lang', els.scheduleView);
    try {
      const blob = await scheduleSelectionToPngBlob(camp, targets, languages);
      await copyPngBlob(blob, `${fileBaseName(camp)}-schedule.png`);
    } catch (error) {
      console.error(error);
      notify('시간표 이미지 생성에 실패했습니다.', 'error');
    }
  }

  async function exportSchedulePng() {
    const camp = currentCamp();
    const targets = checkedValues('.schedule-export-target', els.scheduleView);
    const languages = checkedValues('.schedule-export-lang', els.scheduleView);
    try {
      for (const lang of languages) {
        for (const target of targets) {
          const blob = await scheduleSelectionToPngBlob(camp, [target], [lang]);
          downloadBlob(blob, `${fileBaseName(camp)}-schedule-${languageFilePart(lang)}-${scheduleTargetFilePart(target)}.png`);
          await waitFrame();
        }
      }
      notify('PNG 저장을 시작했습니다.');
    } catch (error) {
      console.error(error);
      notify('PNG 저장에 실패했습니다.', 'error');
    }
  }

  function exportSchedulePdf() {
    const targets = checkedValues('.schedule-export-target', els.scheduleView);
    const languages = checkedValues('.schedule-export-lang', els.scheduleView);
    const element = createScheduleExportElement(targets, languages, 'pdf');
    printElement(element);
  }

  function createScheduleExportElement(targets, languages, mode) {
    const camp = currentCamp();
    const wrapper = document.createElement('div');
    wrapper.className = `export-compose schedule-export-compose ${mode}`;
    wrapper.innerHTML = languages
      .flatMap((lang) => targets.map((target) => scheduleDocumentHtml(camp, lang, target)))
      .join('');
    return wrapper;
  }

  async function copyPngBlob(blob, fallbackFilename) {
    if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
      await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
      notify('시간표 이미지를 클립보드에 복사했습니다.');
      return;
    }
    downloadBlob(blob, fallbackFilename);
    notify('현재 주소에서는 이미지 클립보드가 제한되어 PNG로 저장했습니다.');
  }

  function scheduleSelectionToPngBlob(camp, targets, languages) {
    const docs = languages.flatMap((lang) => targets.map((target) => scheduleCanvasDocument(camp, lang, target)));
    if (!docs.length) throw new Error('No schedule export targets');
    const gap = 28;
    const width = Math.max(...docs.map((doc) => doc.width));
    const height = docs.reduce((sum, doc) => sum + doc.height, 0) + Math.max(0, docs.length - 1) * gap;
    const maxCanvasSide = 16000;
    const scale = Math.min(2, maxCanvasSide / Math.max(width, height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.ceil(width * scale));
    canvas.height = Math.max(1, Math.ceil(height * scale));
    const context = canvas.getContext('2d');
    context.scale(scale, scale);
    context.fillStyle = '#ffffff';
    context.fillRect(0, 0, width, height);
    let y = 0;
    docs.forEach((doc) => {
      drawScheduleCanvasDocument(context, doc, (width - doc.width) / 2, y);
      y += doc.height + gap;
    });
    return canvasToBlob(canvas);
  }

  function scheduleCanvasDocument(camp, lang, target) {
    const isFull = target === 'all';
    const size = isFull ? scheduleLandscapeSize() : schedulePortraitSize();
    return {
      camp,
      lang,
      target,
      dayIndexes: isFull ? camp.schedule.days.map((day, index) => index) : [Number(target)],
      width: size.width,
      height: size.height,
    };
  }

  function drawScheduleCanvasDocument(context, doc, offsetX, offsetY) {
    const { camp, lang, target, dayIndexes, width, height } = doc;
    const mode = scheduleColorMode(camp);
    const typography = mergeScheduleTypography(camp.schedule.typography);
    const lectureNumbers = getLectureNumbers(camp);
    const borderColor = mode === 'mode2' ? '#111111' : 'transparent';
    const borderWidth = mode === 'mode2' ? 2 : 0;
    const titleHeight = target === 'all' ? 54 : 62;
    const dayHeight = scheduleHeaderCanvasHeight(typography.day, target === 'all' ? 30 : 36);
    const dateHeight = scheduleHeaderCanvasHeight(typography.date, target === 'all' ? 30 : 36);
    const subheadHeight = scheduleHeaderCanvasHeight(typography.event, target === 'all' ? 32 : 36);
    const bodyHeight = height - titleHeight - dayHeight - dateHeight - subheadHeight;
    const days = dayIndexes.map((index) => ({ day: camp.schedule.days[index], index })).filter((entry) => entry.day);
    const minutePx = scheduleMinutePixel(days, camp, lang, lectureNumbers, bodyHeight);
    const targetLabel = target === 'all' ? t('fullSchedule', lang) : dayLabel(Number(target) + 1, lang);

    drawCanvasRect(context, offsetX, offsetY, width, height, '#ffffff');
    drawCanvasRect(context, offsetX, offsetY, width, titleHeight, mode === 'mode2' ? '#37a428' : '#ffffff', borderColor, borderWidth);
    drawCanvasText(
      context,
      `${scheduleTitle(camp)} ${scheduleLanguageSuffixFor(lang)} · ${targetLabel}`,
      offsetX + 8,
      offsetY,
      width - 16,
      titleHeight,
      typography.title,
      mode === 'mode2' ? '#ffffff' : '#090909',
      2
    );

    const gridY = offsetY + titleHeight;
    const columnWidth = width / Math.max(1, days.length);
    days.forEach(({ day, index: dayIndex }, dayOffset) => {
      const x = offsetX + dayOffset * columnWidth;
      const dayColor = scheduleDayColor(dayIndex, mode);
      const dayText = textColorForBackground(dayColor);
      drawCanvasCell(context, dayLabel(dayIndex + 1, lang), x, gridY, columnWidth, dayHeight, dayColor, dayText, typography.day, borderColor, borderWidth, 2);
      drawCanvasCell(context, scheduleDayDateLabel(camp, dayIndex, lang), x, gridY + dayHeight, columnWidth, dateHeight, dayColor, dayText, typography.date, borderColor, borderWidth, 2);

      const subY = gridY + dayHeight + dateHeight;
      const timeW = columnWidth * 0.32;
      const minW = columnWidth * 0.1;
      const contentW = columnWidth - timeW - minW;
      const subBg = mode === 'mode2' ? '#ffc000' : '#9fc5e8';
      drawCanvasCell(context, t('time', lang), x, subY, timeW, subheadHeight, subBg, '#050505', typography.event, borderColor, borderWidth, 1);
      drawCanvasCell(context, t('min', lang), x + timeW, subY, minW, subheadHeight, subBg, '#050505', typography.event, borderColor, borderWidth, 1);
      drawCanvasCell(context, t('content', lang), x + timeW + minW, subY, contentW, subheadHeight, subBg, '#050505', typography.event, borderColor, borderWidth, 1);

      let rowY = subY + subheadHeight;
      day.items.forEach((item, itemIndex) => {
        const label = scheduleContentLabel(camp, item, lectureNumbers[item.id], lang);
        const visual = scheduleItemVisual(camp, item, dayIndex);
        const rowHeight = scheduleEventHeight(item.min, minutePx, label, typography.event);
        drawCanvasCell(context, timeRange(day, itemIndex), x, rowY, timeW, rowHeight, visual.background, visual.color, typography.event, borderColor, borderWidth, 2);
        drawCanvasCell(context, String(item.min), x + timeW, rowY, minW, rowHeight, visual.background, visual.color, typography.event, borderColor, borderWidth, 1);
        drawCanvasCell(context, label, x + timeW + minW, rowY, contentW, rowHeight, visual.background, visual.color, typography.event, borderColor, borderWidth, 4);
        rowY += rowHeight;
      });
    });
  }

  function drawCanvasCell(context, text, x, y, width, height, background, color, typography, borderColor, borderWidth, maxLines = 2) {
    drawCanvasRect(context, x, y, width, height, background, borderColor, borderWidth);
    drawCanvasText(context, text, x + 4, y, width - 8, height, typography, color, maxLines);
  }

  function scheduleHeaderCanvasHeight(typography, minimum) {
    return Math.max(minimum, Math.ceil((Number(typography.size) || 16) * 1.35 + 10));
  }

  function drawCanvasRect(context, x, y, width, height, background, borderColor = 'transparent', borderWidth = 0) {
    context.fillStyle = background || '#ffffff';
    context.fillRect(x, y, width, height);
    if (borderWidth > 0 && borderColor !== 'transparent') {
      context.strokeStyle = borderColor;
      context.lineWidth = borderWidth;
      context.strokeRect(x + borderWidth / 2, y + borderWidth / 2, width - borderWidth, height - borderWidth);
    }
  }

  function drawCanvasText(context, text, x, y, width, height, typography, color, maxLines = 2) {
    const fontSize = Number(typography.size) || 16;
    const lineHeight = Math.ceil(fontSize * 1.22);
    context.font = scheduleCanvasFont(typography);
    context.textAlign = 'center';
    context.textBaseline = 'middle';
    context.fillStyle = color || '#050505';
    const lines = wrapCanvasText(context, String(text || ''), Math.max(8, width), maxLines);
    const totalHeight = lines.length * lineHeight;
    const firstLineY = y + height / 2 - totalHeight / 2 + lineHeight / 2;
    lines.forEach((line, index) => {
      context.fillText(line, x + width / 2, firstLineY + index * lineHeight);
    });
  }

  function scheduleCanvasFont(typography) {
    const style = typography.italic ? 'italic ' : '';
    const weight = typography.bold ? '900 ' : '500 ';
    const size = `${Number(typography.size) || 16}px`;
    const family = typography.family || 'Malgun Gothic';
    return `${style}${weight}${size} "${family}", "Malgun Gothic", Arial, sans-serif`;
  }

  function wrapCanvasText(context, text, maxWidth, maxLines) {
    if (!text) return [''];
    const hasSpaces = /\s/.test(text);
    const tokens = hasSpaces ? text.split(/(\s+)/).filter(Boolean) : Array.from(text);
    const lines = [];
    let line = '';
    tokens.forEach((token) => {
      const next = line + token;
      if (line && context.measureText(next).width > maxWidth) {
        lines.push(line.trim());
        line = token.trimStart();
      } else {
        line = next;
      }
    });
    if (line) lines.push(line.trim());
    const clipped = lines.slice(0, maxLines);
    if (lines.length > maxLines && clipped.length) {
      let last = clipped[clipped.length - 1];
      while (last.length > 1 && context.measureText(`${last}...`).width > maxWidth) {
        last = last.slice(0, -1);
      }
      clipped[clipped.length - 1] = `${last}...`;
    }
    return clipped.length ? clipped : [''];
  }

  function canvasToBlob(canvas, type = 'image/png') {
    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas blob failed'));
      }, type);
    });
  }

  function waitFrame() {
    return new Promise((resolve) => setTimeout(resolve, 0));
  }

  async function waitForElementImages(element) {
    const imagePromises = Array.from(element.querySelectorAll('img')).map((image) => {
      if (image.complete && image.naturalWidth) return Promise.resolve();
      if (image.decode) return image.decode().catch(() => undefined);
      return new Promise((resolve) => {
        image.addEventListener('load', resolve, { once: true });
        image.addEventListener('error', resolve, { once: true });
      });
    });
    const backgroundUrls = new Set();
    element.querySelectorAll('*').forEach((node) => {
      const background = getComputedStyle(node).backgroundImage || '';
      const matches = background.matchAll(/url\(["']?([^"')]+)["']?\)/g);
      for (const match of matches) {
        if (match[1]) backgroundUrls.add(match[1]);
      }
    });
    backgroundUrls.forEach((url) => imagePromises.push(loadImageUrl(url)));
    await Promise.all(imagePromises);
    await waitFrame();
  }

  function loadImageUrl(url) {
    return new Promise((resolve) => {
      const image = new Image();
      image.onload = resolve;
      image.onerror = resolve;
      image.src = url;
      if (image.complete) resolve();
    });
  }

  function languageFilePart(lang) {
    return String(lang || 'lang').replace(/[^a-z0-9-]+/gi, '-').toLowerCase();
  }

  function scheduleTargetFilePart(target) {
    return target === 'all' ? 'all' : `day-${Number(target) + 1}`;
  }

  function scheduleDocumentHtml(camp, lang, target) {
    const dayIndexes = target === 'all' ? null : [Number(target)];
    const dayCount = dayIndexes ? dayIndexes.length : camp.schedule.days.length;
    const targetLabel = target === 'all' ? t('fullSchedule', lang) : dayLabel(Number(target) + 1, lang);
    const orientationClass = target === 'all' ? 'schedule-page-landscape schedule-print-landscape' : 'schedule-page-portrait schedule-print-portrait';
    return `
      <div class="schedule-wrap ${scheduleColorMode(camp)} export-schedule-document ${orientationClass}" style="--schedule-page-width:${schedulePageWidth(dayCount)}px;${scheduleTypographyVars(camp)}">
        <div class="schedule-title">
          ${escapeHtml(scheduleTitle(camp))}
          <small>${escapeHtml(scheduleLanguageSuffixFor(lang))} · ${escapeHtml(targetLabel)}</small>
        </div>
        ${scheduleTableHtml(camp, { lang, dayIndexes, staticExport: true })}
      </div>
    `;
  }

  function createReportExportElement(languages, mode) {
    const camp = currentCamp();
    const wrapper = document.createElement('div');
    wrapper.className = `export-compose report-export-compose ${mode}`;
    wrapper.innerHTML = languages.map((lang) => reportPageHtml(camp, lang, { staticExport: true })).join('');
    return wrapper;
  }

  function createSeatingExportElement(languages, mode) {
    const wrapper = document.createElement('div');
    wrapper.className = `export-compose seating-export-compose ${mode}`;
    wrapper.innerHTML = languages.map((lang) => seatingCanvasHtmlForLanguage(lang)).join('');
    return wrapper;
  }

  function seatingCanvasHtmlForLanguage(lang) {
    const previous = state.language;
    const previousEditMode = state.editMode;
    const previousSelectedIds = [...state.seating.selectedIds];
    state.language = lang;
    state.editMode = false;
    state.seating.selectedIds = [];
    const layout = currentSeatingLayout();
    const seating = currentSeatingCanvas();
    const printClass = `export-seating-document seating-print-${layout.orientation}`;
    const html = `
      <div class="seating-canvas ${layout.orientation} ${printClass}" style="${seatingCanvasStyleVars(seating)}">
        ${seatingElementsHtml(seating)}
        <div class="print-margin-overlay" style="clip-path:polygon(0 0,100% 0,100% ${seating.printMargin}px,${seating.printMargin}px ${seating.printMargin}px,${seating.printMargin}px calc(100% - ${seating.printMargin}px),calc(100% - ${seating.printMargin}px) calc(100% - ${seating.printMargin}px),calc(100% - ${seating.printMargin}px) ${seating.printMargin}px,100% ${seating.printMargin}px,100% 100%,0 100%)"></div>
      </div>
    `;
    state.language = previous;
    state.editMode = previousEditMode;
    state.seating.selectedIds = previousSelectedIds;
    return html;
  }

  async function withTemporaryExportElement(element, callback) {
    const host = document.createElement('div');
    host.className = 'temporary-export-host';
    host.appendChild(element);
    document.body.appendChild(host);
    try {
      return await callback(element);
    } finally {
      host.remove();
    }
  }

  function exportScheduleExcel() {
    const camp = currentCamp();
    const targets = checkedValues('.schedule-export-target', els.scheduleView);
    const languages = checkedValues('.schedule-export-lang', els.scheduleView);
    const sheets = [];
    languages.forEach((lang) => {
      targets.forEach((target) => {
        sheets.push(scheduleWorksheetXml(camp, lang, target));
      });
    });
    const workbook = `<?xml version="1.0" encoding="UTF-8"?>
      <Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"
        xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:x="urn:schemas-microsoft-com:office:excel"
        xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
        ${scheduleWorkbookStyles(camp)}
        ${sheets.join('')}
      </Workbook>`;
    downloadBlob(new Blob([workbook], { type: 'application/vnd.ms-excel;charset=utf-8' }), `${fileBaseName(camp)}-schedule.xls`);
  }

  function scheduleWorkbookStyles(camp) {
    const colors = new Set(['#ffffff', '#ffc000', '#9fc5e8', '#37a428']);
    camp.schedule.days.forEach((day, dayIndex) => {
      colors.add(scheduleDayColor(dayIndex, scheduleColorMode(camp)));
      day.items.forEach((item) => colors.add(scheduleItemVisual(camp, item, dayIndex).background));
    });
    const border = '<Borders><Border ss:Position="Bottom" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Left" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Right" ss:LineStyle="Continuous" ss:Weight="1"/><Border ss:Position="Top" ss:LineStyle="Continuous" ss:Weight="1"/></Borders>';
    const colorStyles = Array.from(colors).map((color) => `
      <Style ss:ID="${excelStyleId(color)}">
        <Font ss:FontName="Malgun Gothic" ss:Size="10" ss:Bold="1" ss:Color="${isDarkColor(color) ? '#FFFFFF' : '#000000'}"/>
        <Interior ss:Color="${xmlEscape(color)}" ss:Pattern="Solid"/>
        ${border}
        <Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/>
      </Style>
    `).join('');
    return `
      <Styles>
        <Style ss:ID="Default" ss:Name="Normal"><Font ss:FontName="Malgun Gothic" ss:Size="11"/></Style>
        <Style ss:ID="title"><Font ss:FontName="Malgun Gothic" ss:Size="18" ss:Bold="1" ss:Color="${scheduleColorMode(camp) === 'mode2' ? '#FFFFFF' : '#000000'}"/><Interior ss:Color="${scheduleColorMode(camp) === 'mode2' ? '#37A428' : '#FFFFFF'}" ss:Pattern="Solid"/>${border}<Alignment ss:Horizontal="Center" ss:Vertical="Center"/></Style>
        <Style ss:ID="subhead"><Font ss:FontName="Malgun Gothic" ss:Size="10" ss:Bold="1"/><Interior ss:Color="${scheduleColorMode(camp) === 'mode2' ? '#FFC000' : '#9FC5E8'}" ss:Pattern="Solid"/>${border}<Alignment ss:Horizontal="Center" ss:Vertical="Center" ss:WrapText="1"/></Style>
        ${colorStyles}
      </Styles>
    `;
  }

  function scheduleWorksheetXml(camp, lang, target) {
    const days = target === 'all'
      ? camp.schedule.days.map((day, index) => ({ day, index }))
      : [{ day: camp.schedule.days[Number(target)], index: Number(target) }];
    const maxRows = Math.max(...days.map((entry) => entry.day.items.length));
    const lectureNumbers = getLectureNumbers(camp);
    const rows = [];
    rows.push(`<Row ss:Height="34"><Cell ss:StyleID="title" ss:MergeAcross="${days.length * 3 - 1}"><Data ss:Type="String">${xmlEscape(scheduleTitle(camp))}</Data></Cell></Row>`);
    rows.push(`<Row ss:Height="30">${days.map((entry) => `<Cell ss:StyleID="${excelStyleId(scheduleDayColor(entry.index, scheduleColorMode(camp)))}" ss:MergeAcross="2"><Data ss:Type="String">${xmlEscape(dayLabel(entry.index + 1, lang))}</Data></Cell>`).join('')}</Row>`);
    rows.push(`<Row ss:Height="38">${days.map((entry) => `<Cell ss:StyleID="${excelStyleId(scheduleDayColor(entry.index, scheduleColorMode(camp)))}" ss:MergeAcross="2"><Data ss:Type="String">${xmlEscape(scheduleDayDateLabel(camp, entry.index, lang))}</Data></Cell>`).join('')}</Row>`);
    rows.push(`<Row ss:Height="24">${days.map(() => `<Cell ss:StyleID="subhead"><Data ss:Type="String">${xmlEscape(t('time', lang))}</Data></Cell><Cell ss:StyleID="subhead"><Data ss:Type="String">${xmlEscape(t('min', lang))}</Data></Cell><Cell ss:StyleID="subhead"><Data ss:Type="String">${xmlEscape(t('content', lang))}</Data></Cell>`).join('')}</Row>`);
    for (let row = 0; row < maxRows; row += 1) {
      const rowHeight = excelScheduleRowHeight(days, row, camp, lang, lectureNumbers);
      rows.push(`<Row ss:Height="${rowHeight}">${days.map((entry) => {
        const item = entry.day.items[row];
        if (!item) return '<Cell/><Cell/><Cell/>';
        const styleId = excelStyleId(scheduleItemVisual(camp, item, entry.index).background);
        return `<Cell ss:StyleID="${styleId}"><Data ss:Type="String">${xmlEscape(timeRange(entry.day, row))}</Data></Cell><Cell ss:StyleID="${styleId}"><Data ss:Type="Number">${item.min}</Data></Cell><Cell ss:StyleID="${styleId}"><Data ss:Type="String">${xmlEscape(scheduleContentLabel(camp, item, lectureNumbers[item.id], lang))}</Data></Cell>`;
      }).join('')}</Row>`);
    }
    const name = target === 'all' ? `${languageShort(lang)} ${t('fullSchedule', lang)}` : `${languageShort(lang)} ${dayLabel(Number(target) + 1, lang)}`;
    const orientation = target === 'all' ? 'Landscape' : 'Portrait';
    return `<Worksheet ss:Name="${xmlEscape(name).slice(0, 31)}">
      <Table>${days.map(() => '<Column ss:Width="74"/><Column ss:Width="32"/><Column ss:Width="188"/>').join('')}${rows.join('')}</Table>
      <WorksheetOptions xmlns="urn:schemas-microsoft-com:office:excel">
        <PageSetup><Layout x:Orientation="${orientation}"/></PageSetup>
        <FitToPage/>
        <Print><FitWidth>1</FitWidth><FitHeight>1</FitHeight></Print>
      </WorksheetOptions>
    </Worksheet>`;
  }

  function excelScheduleRowHeight(days, row, camp, lang, lectureNumbers) {
    let height = 24;
    days.forEach((entry) => {
      const item = entry.day.items[row];
      if (!item) return;
      const label = scheduleContentLabel(camp, item, lectureNumbers[item.id], lang);
      const textLines = Math.ceil(String(label || '').length / 13);
      const textHeight = Math.min(96, Math.max(24, textLines * 17 + 8));
      const durationHeight = Math.min(88, Math.max(22, Number(item.min || 0) * 0.42));
      height = Math.max(height, textHeight, durationHeight);
    });
    return Math.ceil(height);
  }

  async function downloadElementPng(element, filename) {
    try {
      const blob = await elementToPngBlob(element);
      downloadBlob(blob, filename);
      notify('PNG 저장을 시작했습니다.');
    } catch (error) {
      console.error(error);
      notify('PNG 저장에 실패했습니다. 브라우저에서 다시 시도해주세요.', 'error');
    }
  }

  async function copyElementImage(element, fallbackFilename = 'document.png') {
    let blob = null;
    try {
      blob = await elementToPngBlob(element);
      if (navigator.clipboard && window.ClipboardItem && window.isSecureContext) {
        await navigator.clipboard.write([new ClipboardItem({ [blob.type]: blob })]);
        notify('클립보드에 복사되었습니다.');
      } else {
        downloadBlob(blob, fallbackFilename);
        notify('브라우저가 이미지 복사를 막아 PNG로 저장했습니다.');
      }
    } catch (error) {
      console.warn(error);
      try {
        if (blob) {
          downloadBlob(blob, fallbackFilename);
          notify('클립보드 복사가 막혀 PNG로 저장했습니다.');
          return;
        }
        if (navigator.clipboard?.writeText) {
          await navigator.clipboard.writeText(element.innerText || '');
          notify('이미지 복사를 지원하지 않아 텍스트로 복사했습니다.');
          return;
        }
        notify('클립보드 복사에 실패했습니다.', 'error');
      } catch {
        notify('클립보드 복사에 실패했습니다.', 'error');
      }
    }
  }

  function elementToPngBlob(element) {
    return new Promise((resolve, reject) => {
      const rect = element.getBoundingClientRect();
      const width = Math.ceil(rect.width);
      const height = Math.ceil(rect.height);
      const cloneNode = element.cloneNode(true);
      inlineComputedStyles(element, cloneNode);
      cloneNode.setAttribute('xmlns', 'http://www.w3.org/1999/xhtml');
      cloneNode.style.margin = '0';
      cloneNode.style.boxShadow = 'none';
      const serialized = new XMLSerializer().serializeToString(cloneNode);
      const svg = `
        <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">
          <foreignObject width="100%" height="100%">${serialized}</foreignObject>
        </svg>`;
      const blob = new Blob([svg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const image = new Image();
      image.onload = () => {
        const scale = 2;
        const canvas = document.createElement('canvas');
        canvas.width = width * scale;
        canvas.height = height * scale;
        const context = canvas.getContext('2d');
        context.scale(scale, scale);
        context.drawImage(image, 0, 0);
        URL.revokeObjectURL(url);
        canvas.toBlob((pngBlob) => {
          if (pngBlob) resolve(pngBlob);
          else reject(new Error('Canvas blob failed'));
        }, 'image/png');
      };
      image.onerror = reject;
      image.src = url;
    });
  }

  function inlineComputedStyles(source, target) {
    if (source.nodeType !== 1 || target.nodeType !== 1) return;
    const computed = getComputedStyle(source);
    Array.from(computed).forEach((property) => {
      target.style.setProperty(property, computed.getPropertyValue(property), computed.getPropertyPriority(property));
    });
    Array.from(source.children).forEach((child, index) => {
      inlineComputedStyles(child, target.children[index]);
    });
  }

  function printElement(element) {
    els.printArea.innerHTML = '';
    els.printArea.appendChild(element.cloneNode(true));
    document.body.classList.add('is-printing');
    const cleanup = () => {
      document.body.classList.remove('is-printing');
      els.printArea.innerHTML = '';
      window.removeEventListener('afterprint', cleanup);
    };
    window.addEventListener('afterprint', cleanup);
    setTimeout(() => window.print(), 80);
    setTimeout(cleanup, 3000);
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  }

  function currentSeatingLayout() {
    const seating = currentCamp().seating;
    return seating.layouts.find((layout) => layout.id === seating.activeLayoutId) || seating.layouts[0];
  }

  function currentSeatingCanvas() {
    const layout = currentSeatingLayout();
    return layout?.orientations[layout.orientation];
  }

  function findCanvasElement(id) {
    return currentSeatingCanvas()?.elements.find((element) => element.id === id);
  }

  function cloneCanvasElement(element) {
    const copy = clone(element);
    copy.id = uid('el');
    copy.x += 18;
    copy.y += 18;
    if (copy.seats) copy.seats = clone(copy.seats);
    return copy;
  }

  function deleteSelectedElements() {
    const seating = currentSeatingCanvas();
    if (!state.seating.selectedIds.length) return;
    pushSeatingUndo();
    seating.elements = seating.elements.filter((element) => !state.seating.selectedIds.includes(element.id));
    state.seating.selectedIds = [];
    saveDatabase();
    renderSeating();
  }

  function keepElementInsideCanvas(element) {
    const bounds = seatingMovementBounds();
    const box = elementBox(element);
    let dx = 0;
    let dy = 0;
    if (box.x < bounds.left) dx = bounds.left - box.x;
    if (box.x + box.width > bounds.right) dx = bounds.right - (box.x + box.width);
    if (box.y < bounds.top) dy = bounds.top - box.y;
    if (box.y + box.height > bounds.bottom) dy = bounds.bottom - (box.y + box.height);
    element.x = Math.round(element.x + dx);
    element.y = Math.round(element.y + dy);
  }

  function seatingMovementBounds() {
    const layout = currentSeatingLayout();
    const width = layout.orientation === 'landscape' ? 1123 : 794;
    const height = layout.orientation === 'landscape' ? 794 : 1123;
    const margin = clamp(Number(currentSeatingCanvas().printMargin) || 0, 0, 80);
    return {
      left: margin,
      top: margin,
      right: width - margin,
      bottom: height - margin,
      width,
      height,
    };
  }

  function drawMarquee() {
    const canvas = document.getElementById('seatingCanvas');
    let rectNode = canvas.querySelector('.selection-rect');
    if (!rectNode) {
      rectNode = document.createElement('div');
      rectNode.className = 'selection-rect';
      canvas.appendChild(rectNode);
    }
    const box = marqueeBox();
    Object.assign(rectNode.style, {
      left: `${box.x}px`,
      top: `${box.y}px`,
      width: `${box.width}px`,
      height: `${box.height}px`,
    });
  }

  function selectElementsInMarquee() {
    const box = marqueeBox();
    state.seating.selectedIds = currentSeatingCanvas().elements
      .filter((element) => boxesOverlap(box, elementBox(element)))
      .map((element) => element.id);
  }

  function marqueeBox() {
    const marquee = state.seating.marquee;
    const x = Math.min(marquee.startX, marquee.currentX);
    const y = Math.min(marquee.startY, marquee.currentY);
    return {
      x,
      y,
      width: Math.abs(marquee.currentX - marquee.startX),
      height: Math.abs(marquee.currentY - marquee.startY),
    };
  }

  function elementBox(element) {
    const seating = currentSeatingCanvas();
    const arrowScale = element.type === 'arrow' ? clamp(Number(seating.arrowSize) || 1, 0.6, 2.4) : 1;
    if (element.type === 'arrow') {
      const bodyHeight = (element.height || 16) * arrowScale;
      const headHeight = arrowHeadHeight();
      return {
        x: element.x,
        y: element.y + bodyHeight / 2 - headHeight,
        width: (element.width || 40) + arrowHeadWidth(),
        height: headHeight * 2,
      };
    }
    return {
      x: element.x,
      y: element.y,
      width: element.type === 'chairGroup' ? element.cols * seating.chairSize : element.width || 40,
      height: element.type === 'chairGroup' ? element.rows * seating.chairSize : (element.height || 24) * arrowScale,
    };
  }

  function arrowHeadWidth() {
    const scale = clamp(Number(currentSeatingCanvas().arrowSize) || 1, 0.6, 2.4);
    return Math.round(28 * scale);
  }

  function arrowHeadHeight() {
    const scale = clamp(Number(currentSeatingCanvas().arrowSize) || 1, 0.6, 2.4);
    return Math.round(18 * scale);
  }

  function boxesOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
  }

  function ensureSeat(element, key) {
    element.seats[key] = element.seats[key] || { assignments: {} };
    element.seats[key].assignments = element.seats[key].assignments || {};
    return element.seats[key];
  }

  function updateSeatingNumber(key, delta, min, max) {
    const seating = currentSeatingCanvas();
    seating[key] = clamp((Number(seating[key]) || 0) + delta, min, max);
    if (key === 'arrowSize') seating[key] = Math.round(seating[key] * 10) / 10;
    saveDatabase();
    renderSeating();
  }

  function seatingPlacementSummary(seating) {
    return ['student', 'staff'].reduce((summary, mode) => {
      const expectedCounts = countBy(expectedSeatValues(seating, mode));
      const placedCounts = countBy(placedSeatValues(seating, mode));
      Object.entries(expectedCounts).forEach(([value, count]) => {
        const placed = placedCounts[value] || 0;
        const label = seatingSummaryLabel(seating, mode, value);
        if (placed < count) summary.missing.push(`${label}(${count - placed})`);
        if (placed === count && count > 0) summary.matched.push(label);
      });
      Object.entries(placedCounts).forEach(([value, count]) => {
        const expected = expectedCounts[value] || 0;
        if (count > expected) summary.excess.push(`${seatingSummaryLabel(seating, mode, value)}(${count - expected})`);
      });
      return summary;
    }, { missing: [], matched: [], excess: [] });
  }

  function missingSeatValues(seating) {
    return seatingPlacementSummary(seating).missing;
  }

  function expectedSeatValues(seating, mode) {
    if (mode === 'staff') {
      return [...(seating.staffCounts || []), ...(seating.customRoles || [])]
        .flatMap((role) => Array.from({ length: Number(role.count) || 0 }, () => role.short || role.name || role.id));
    }
    return (seating.studentCounts || [])
      .flatMap((count, groupIndex) => Array.from({ length: Number(count) || 0 }, () => String(groupIndex + 1)));
  }

  function placedSeatValues(seating, mode) {
    const placed = [];
    seating.elements.forEach((element) => {
      if (element.type !== 'chairGroup') return;
      Object.values(element.seats || {}).forEach((seat) => {
        const occupant = seatOccupant(seat);
        if (occupant.mode === mode && occupant.value) placed.push(occupant.value);
      });
    });
    return placed;
  }

  function seatModeLabel(mode) {
    return mode === 'staff' ? '간사' : '학생';
  }

  function seatingSummaryLabel(seating, mode, value) {
    if (mode === 'student') return `${value}조`;
    const role = [...(seating.staffCounts || []), ...(seating.customRoles || [])]
      .find((item) => [item.short, item.name, item.id].includes(value));
    return role?.name || (role?.id ? t(role.id) : '') || value;
  }

  function countBy(values) {
    return values.reduce((map, value) => {
      map[value] = (map[value] || 0) + 1;
      return map;
    }, {});
  }

  function findScheduleItem(camp, id) {
    return camp.schedule.contentItems.find((item) => item.id === id) || seed.DEFAULT_SCHEDULE_ITEMS.find((item) => item.id === id);
  }

  function scheduleContentLabel(camp, eventItem, lectureNo, lang = state.language) {
    const scheduleItem = findScheduleItem(camp, eventItem.contentId);
    if (eventItem.contentId === 'lecture') return `${scheduleBaseLabel(camp, scheduleItem, lang)}${lectureNo || ''}`;
    return scheduleBaseLabel(camp, scheduleItem, lang);
  }

  function scheduleBaseLabel(camp, item, lang = state.language) {
    if (!item) return '';
    return item.labels?.[lang] || t(item.id, lang, camp);
  }

  function scheduleBaseLabelFromItem(item) {
    return item.labels?.[state.language] || t(item.id);
  }

  function getLectureNumbers(camp) {
    let count = 0;
    const map = {};
    camp.schedule.days.forEach((day) => {
      day.items.forEach((item) => {
        if (item.contentId === 'lecture') {
          count += 1;
          map[item.id] = count;
        }
      });
    });
    return map;
  }

  function scheduleColorMode(camp = currentCamp()) {
    return camp?.schedule?.colorMode === 'mode2' ? 'mode2' : 'mode1';
  }

  function schedulePageWidth(dayCount) {
    return Number(dayCount) === 1 ? schedulePortraitSize().width : scheduleLandscapeSize().width;
  }

  function scheduleLandscapeSize() {
    return { width: 1560, height: 1103 };
  }

  function schedulePortraitSize() {
    return { width: 794, height: 1123 };
  }

  function scheduleDayColor(index, mode = scheduleColorMode()) {
    if (mode === 'mode2') {
      return ['#e60000', '#1f4e79', '#651960', '#9b3f0d', '#355c7d', '#6b8e23'][index % 6];
    }
    return seed.DAY_HEADER_COLORS[index % seed.DAY_HEADER_COLORS.length];
  }

  function scheduleItemVisual(camp, eventItem, dayIndex = 0) {
    const mode = scheduleColorMode(camp);
    const item = findScheduleItem(camp, eventItem.contentId);
    if (mode !== 'mode2') {
      const background = item?.color || '#ffffff';
      return { background, color: textColorForBackground(background) };
    }
    const background = item?.mode2Color || defaultScheduleMode2Color(eventItem.contentId) || item?.color || '#ffffff';
    return { background, color: textColorForBackground(background) };
  }

  function defaultScheduleMode2Color(contentId) {
    const map = {
      breakfast: '#ffffff',
      staffWorship: '#f5ded2',
      teamPreparation: '#ffffff',
      welcomeRegistration: '#ffffff',
      worship: '#4b9bd7',
      lecture: '#fff200',
      break: '#ffffff',
      flowingTime: '#9800d8',
      lunch: '#ffffff',
      orientation: '#ffffff',
      groupMeeting: '#93c47d',
      dispatch: '#ffffff',
      staffDebriefing: '#ffffff',
      dinner: '#ffffff',
      redHeart: '#d83a24',
      fiveKOrientation: '#d83a24',
      my5K: '#d83a24',
      fiveKOutreach: '#d83a24',
      fiveKFlag: '#ffffff',
      testimony: '#ffffff',
      jordanDeclaration: '#ffc000',
      completionCeremony: '#ffc000',
    };
    return map[contentId];
  }

  function scheduleMinutePixel(days, camp = currentCamp(), lang = state.language, lectureNumbers = getLectureNumbers(camp), bodyHeight = 870) {
    const typography = mergeScheduleTypography(camp.schedule.typography);
    let low = 0.15;
    let high = 2.2;
    for (let step = 0; step < 20; step += 1) {
      const mid = (low + high) / 2;
      const fits = days.every(({ day }) =>
        day.items.reduce((sum, item) => {
          const label = scheduleContentLabel(camp, item, lectureNumbers[item.id], lang);
          return sum + scheduleEventHeight(item.min, mid, label, typography.event);
        }, 0) <= bodyHeight
      );
      if (fits) low = mid;
      else high = mid;
    }
    return low;
  }

  function scheduleEventHeight(min, minutePx, label = '', typography = defaultScheduleTypography().event) {
    const fontSize = Number(typography.size) || 16;
    const contentChars = Math.max(String(label || '').length, 4);
    const estimatedLines = Math.ceil(contentChars / 11);
    const textHeight = Math.ceil(Math.min(4, estimatedLines) * fontSize * 1.25 + 12);
    const minHeight = Math.max(24, textHeight);
    return Math.max(minHeight, Math.round((Number(min) || 0) * minutePx));
  }

  function timeRange(day, index) {
    let minutes = timeToMinutes(day.start || '07:00');
    for (let i = 0; i < index; i += 1) minutes += Number(day.items[i].min) || 0;
    const end = minutes + (Number(day.items[index].min) || 0);
    return `${minutesToTime(minutes)} ~ ${minutesToTime(end)}`;
  }

  function timeToMinutes(value) {
    const [hour, minute] = String(value).split(':').map(Number);
    return (hour || 0) * 60 + (minute || 0);
  }

  function minutesToTime(value) {
    const hour = Math.floor(value / 60) % 24;
    const minute = value % 60;
    return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
  }

  function translationTermOptions(selected) {
    const keys = [
      'entrance',
      'exit',
      'administration',
      'work',
      'smallGroup',
      'decoWelcome',
      'intercession',
      'fiveK',
      'worship',
      'progress',
      'hospitality',
      'media',
      'student',
      'stage',
      'door',
      'lecture',
      'groupMeeting',
      'staffFeedback',
    ];
    return keys.map((key) => optionHtml(key, `${t(key)} (${key})`, key === selected)).join('');
  }

  function t(key, lang = state.language, camp = currentCamp()) {
    const baseLang = String(lang || '').split('-')[0];
    return camp?.customTranslations?.[lang]?.[key]
      || camp?.customTranslations?.[baseLang]?.[key]
      || seed.TRANSLATIONS[lang]?.[key]
      || seed.TRANSLATIONS[baseLang]?.[key]
      || seed.TRANSLATIONS.en[key]
      || seed.TRANSLATIONS.ko[key]
      || key;
  }

  function elementText(element) {
    return element.labels?.[state.language] || t(element.textKey || 'entrance');
  }

  function officialCampName(camp) {
    const country = getCountry(camp.countryCode);
    return `${ordinal(camp.generation)} The King's Finance ${country?.en || ''} Camp`;
  }

  function scheduleTitle(camp) {
    return `${ordinal(camp.generation)} The King's Finance ${getCountry(camp.countryCode)?.en || ''} Camp Timetable`;
  }

  function scheduleLanguageSuffix() {
    return scheduleLanguageSuffixFor(state.language);
  }

  function scheduleLanguageSuffixFor(lang) {
    const language = seed.LANGUAGES.find((item) => item.code === lang);
    if (!language) return '';
    if (lang === 'ko') return '(한글)';
    if (lang === 'en') return '(영어/English)';
    return `(${language.ko}/${language.native})`;
  }

  function campListLabel(camp) {
    const country = getCountry(camp.countryCode);
    return `[${missionDateRangeLabel(camp)}] ${officialCampName(camp)} / ${camp.generation}기 ${country?.ko || ''}`;
  }

  function missionDateRangeLabel(camp) {
    if (camp.missionStartDate && camp.missionEndDate) {
      return dateRangeFromDates(camp.missionStartDate, camp.missionEndDate);
    }
    return dateRangeLabel(camp.campStartDate, camp.campDays);
  }

  function dateRangeFromDates(startDate, endDate) {
    const start = new Date(`${startDate}T00:00:00`);
    const end = new Date(`${endDate}T00:00:00`);
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return '';
    const endText = start.getFullYear() === end.getFullYear() && start.getMonth() === end.getMonth()
      ? pad2(end.getDate())
      : `${end.getFullYear()}.${pad2(end.getMonth() + 1)}.${pad2(end.getDate())}`;
    return `${start.getFullYear()}.${pad2(start.getMonth() + 1)}.${pad2(start.getDate())}~${endText}`;
  }

  function dateRangeLabel(date, days) {
    const start = new Date(`${date}T00:00:00`);
    if (Number.isNaN(start.getTime())) return '';
    const end = new Date(start);
    end.setDate(start.getDate() + Number(days || 1) - 1);
    return `${start.getFullYear()}.${pad2(start.getMonth() + 1)}.${pad2(start.getDate())}~${pad2(end.getDate())}`;
  }

  function dayLabel(dayNumber, lang = state.language) {
    const baseLang = String(lang || '').split('-')[0];
    const pattern = seed.TRANSLATIONS[lang]?.dayPattern || seed.TRANSLATIONS[baseLang]?.dayPattern;
    if (pattern?.includes('{n}')) return pattern.replace('{n}', String(dayNumber));
    const base = t('dayLabel', lang);
    if (lang === 'ko' || lang === 'ja') return `${dayNumber}${base}`;
    if (lang === 'zh' || lang === 'zh-TW') return `第${dayNumber}${base}`;
    if (lang === 'th') return `วันที่ ${dayNumber}`;
    if (lang === 'tr') return `${dayNumber}. ${base}`;
    if (lang === 'uz') return `${dayNumber}-${String(base).toLowerCase()}`;
    return `${base} ${dayNumber}`;
  }

  function scheduleDayDateLabel(camp, dayIndex, lang = state.language) {
    const base = new Date(`${camp.campStartDate || todayIso()}T00:00:00`);
    if (Number.isNaN(base.getTime())) return '';
    base.setDate(base.getDate() + dayIndex);
    const baseLang = String(lang || '').split('-')[0];
    const format = seed.DATE_FORMATS?.[lang] || seed.DATE_FORMATS?.[baseLang];
    if (format) {
      const localizedNumber = (value) => String(value).split('')
        .map((digit) => format.digits[Number(digit)] ?? digit)
        .join('');
      return format.pattern
        .replace('{year}', localizedNumber(base.getFullYear()))
        .replace('{month}', format.months[base.getMonth()] || localizedNumber(base.getMonth() + 1))
        .replace('{day}', localizedNumber(base.getDate()))
        .replace('{weekday}', format.weekdays[base.getDay()] || '');
    }
    try {
      return new Intl.DateTimeFormat(lang || 'en', {
        calendar: 'gregory',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        weekday: 'long',
      }).format(base);
    } catch {
      const year = base.getFullYear();
      const month = base.getMonth() + 1;
      const date = base.getDate();
      return `${year}.${pad2(month)}.${pad2(date)} ${localizedWeekday(base, lang)}`;
    }
  }

  function localizedWeekday(date, lang) {
    try {
      return new Intl.DateTimeFormat(lang || 'en', { weekday: 'long' }).format(date);
    } catch {
      return ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][date.getDay()];
    }
  }

  function languageLabel(code) {
    const language = seed.LANGUAGES.find((item) => item.code === code);
    return language ? `${language.native} (${language.ko})` : code;
  }

  function languageShort(code) {
    const language = seed.LANGUAGES.find((item) => item.code === code);
    return language?.native || code;
  }

  function languageCheckboxes(camp, className) {
    return orderLanguages(camp.languages).map((code) => `
      <label class="check-pill">
        <input type="checkbox" class="${className}" value="${escapeAttr(code)}" ${code === state.language ? 'checked' : ''}>
        ${escapeHtml(languageLabel(code))}
      </label>
    `).join('');
  }

  function scheduleTargetCheckboxes(camp) {
    const dayTargets = camp.schedule.days.map((day, index) => `
      <label class="check-pill"><input type="checkbox" class="schedule-export-target" value="${index}">${index + 1}일차</label>
    `).join('');
    return `<label class="check-pill"><input type="checkbox" class="schedule-export-target" value="all" checked>전체일정</label>${dayTargets}`;
  }

  function checkedValues(selector, root = document) {
    const values = Array.from(root.querySelectorAll(selector)).filter((input) => input.checked).map((input) => input.value);
    return values.length ? values : Array.from(root.querySelectorAll(selector)).slice(0, 1).map((input) => input.value);
  }

  function toggleAll(selector, root = document) {
    const inputs = Array.from(root.querySelectorAll(selector));
    const shouldCheck = inputs.some((input) => !input.checked);
    inputs.forEach((input) => { input.checked = shouldCheck; });
  }

  function getCountry(code) {
    return seed.COUNTRIES.find((country) => country.code === code);
  }

  function parseCountryInput(value) {
    const raw = String(value || '').trim();
    const lowered = raw.toLowerCase();
    const uppered = raw.toUpperCase();
    return seed.COUNTRIES.find((country) => (
      raw === `${country.ko} / ${country.en}` ||
      raw === country.ko ||
      raw === country.en ||
      lowered === country.en.toLowerCase() ||
      uppered === country.code
    ));
  }

  function parseLanguageInput(value) {
    const raw = String(value || '').trim();
    return seed.LANGUAGES.find((language) => raw === `${language.native} (${language.ko})` || raw === language.native || raw === language.ko || raw === language.code);
  }

  function defaultLanguagesForCountry(countryCode) {
    const country = getCountry(countryCode);
    return orderLanguages(['ko', ...(country?.languages || []), 'en']);
  }

  function orderLanguages(languages) {
    const unique = Array.from(new Set((languages || []).filter(Boolean)));
    const middle = unique
      .filter((code) => code !== 'ko' && code !== 'en')
      .sort((a, b) => languageLabel(a).localeCompare(languageLabel(b), 'ko'));
    return ['ko', ...middle, 'en'].filter((code, index, array) => array.indexOf(code) === index);
  }

  function getCampYear(camp) {
    return camp?.campStartDate ? String(new Date(`${camp.campStartDate}T00:00:00`).getFullYear()) : '';
  }

  function nextGeneration() {
    return Math.max(0, ...state.db.camps.map((camp) => Number(camp.generation) || 0)) + 1;
  }

  function ordinal(number) {
    const value = Number(number) || 1;
    const mod100 = value % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${value}th`;
    const mod10 = value % 10;
    if (mod10 === 1) return `${value}st`;
    if (mod10 === 2) return `${value}nd`;
    if (mod10 === 3) return `${value}rd`;
    return `${value}th`;
  }

  function optionHtml(value, label, selected) {
    return `<option value="${escapeAttr(value)}" ${selected ? 'selected' : ''}>${escapeHtml(label)}</option>`;
  }

  function normalizeView(value) {
    return ['schedule', 'report', 'seating', 'jordan'].includes(value) ? value : '';
  }

  function fileBaseName(camp) {
    const country = getCountry(camp.countryCode);
    return `${camp.generation}th-${country?.en || 'camp'}`.replace(/[^a-z0-9-]+/gi, '-').replace(/-+/g, '-').toLowerCase();
  }

  function todayIso() {
    return new Date().toISOString().slice(0, 10);
  }

  function pad2(value) {
    return String(value).padStart(2, '0');
  }

  function uid(prefix) {
    return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
  }

  function clone(value) {
    return JSON.parse(JSON.stringify(value));
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function escapeHtml(value) {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function escapeAttr(value) {
    return escapeHtml(value);
  }

  function cssString(value) {
    return String(value ?? '').replace(/["'\\]/g, '');
  }

  function xmlEscape(value) {
    return escapeHtml(value);
  }

  function excelStyleId(color) {
    return `c_${String(color || '#ffffff').replace(/[^a-zA-Z0-9]/g, '').toUpperCase()}`;
  }

  function isDarkColor(color) {
    const hex = String(color || '#ffffff').replace('#', '');
    if (hex.length !== 6) return false;
    const red = parseInt(hex.slice(0, 2), 16);
    const green = parseInt(hex.slice(2, 4), 16);
    const blue = parseInt(hex.slice(4, 6), 16);
    return (red * 0.299 + green * 0.587 + blue * 0.114) < 145;
  }

  function textColorForBackground(color) {
    return isDarkColor(color) ? '#ffffff' : '#050505';
  }
})();
