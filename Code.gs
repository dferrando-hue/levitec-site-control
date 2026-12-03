/* =========================================================
   LEVITEC SITE CONTROL
   CORE BACKEND v1.8.0 · Control Horario JSON Bridge
   Global Admin + Project Purchases
   ========================================================= */

const SPREADSHEET_ID =
  '1yAZj3KXPYerlOcZFs3hASbVTPbgAbEuPoK8HSEsDRBA';

const GOOGLE_CLIENT_ID =
  '125715939878-v29u8atv0k8g6smekk6lfuhrtqob4c1b.apps.googleusercontent.com';

const FRONTEND_ORIGIN =
  'https://dferrando-hue.github.io';

const APP = {
  NAME: 'LEVITEC SITE CONTROL',
  VERSION: '1.12.4-purchase-multifile',
  MESSAGE_SOURCE: 'LEVITEC_SITE_CONTROL'
};

const SHEETS = {
  USERS: 'USUARIOS',
  PROJECTS: 'PROYECTOS',
  USER_PROJECT: 'USUARIO_PROYECTO',
  ROLES: 'ROLES',
  PERMISSIONS: 'PERMISOS',
  ROLE_PERMISSION: 'ROL_PERMISO',
  CONFIG: 'CONFIG',
  PURCHASE_REQUESTS: 'SOLICITUDES_PEDIDO',
  DELIVERY_HISTORY: 'HISTORIAL_ENTREGAS',
  DELIVERY_COMMENTS: 'COMENTARIOS_ENTREGAS',
  CONSTRUCTION_MILESTONES: 'HITOS_CONSTRUCTIVOS',
  SUBMITTAL_PACKAGES: 'SUBMITTAL_PACKAGES',
  MECHANICAL_SUBMITTALS: 'MECHANICAL_SUBMITTALS',
  MILESTONE_SUBMITTALS: 'HITO_SUBMITTAL',
  FOK_MASTER: 'FOK_MASTER',
  FOK_PROJECT: 'FOK_PROJECT',
  MILESTONE_FOK: 'HITO_FOK',
  DRAWINGS: 'MECHANICAL_PLANOS',
  DRAWING_HISTORY: 'MECHANICAL_PLANOS_HISTORIAL',
  MILESTONE_DRAWINGS: 'HITO_PLANO',

  WAREHOUSES: 'ALMACENES',
  USER_WAREHOUSE: 'USUARIO_ALMACEN',
  WAREHOUSE_ZONES: 'ZONAS_ALMACEN',
  MATERIALS: 'MATERIALES',
  WAREHOUSE_STOCK: 'STOCK_ALMACEN',
  MATERIAL_REQUESTS: 'SOLICITUDES_MATERIAL'
};

const PURCHASE_HEADERS = [
  'REQUEST_ID',
  'CLIENT_REQUEST_ID',
  'PROYECTO_ID',
  'FECHA_CREACION',
  'CREADO_POR',
  'SOLICITANTE',
  'PROVEEDOR',
  'FAMILIA',
  'DESTINO_TIPO',
  'DESTINO',
  'DIRECCION_ENTREGA',
  'CONTACTO_OBRA',
  'FECHA_REQUERIDA',
  'OFERTA_REF',
  'MATERIALES_JSON',
  'OBSERVACIONES',
  'ESTADO',
  'PO_NUMERO',
  'FECHA_ENTREGA_PREVISTA',
  'HITO_ID',
  'RECEPCION_ESTADO',
  'FECHA_RECEPCION',
  'RECIBIDO_POR',
  'RECEPCION_NOTAS',
  'FECHA_ACTUALIZACION',
  'TRAMITADO_POR',
  'FECHA_INICIO_TRAMITACION',
  'EMAIL_ESTADO',
  'EMAIL_FECHA_ENVIO',
  'EMAIL_ERROR',
  'EMAIL_DESTINATARIOS',
  'EMAIL_ADJUNTOS'
];


/* =========================================================
   WEB APP
   ========================================================= */

function doGet() {
  return ContentService
    .createTextOutput(JSON.stringify({
      ok: true,
      app: APP.NAME,
      version: APP.VERSION
    }))
    .setMimeType(ContentService.MimeType.JSON);
}


function doPost(e) {
  try {
    const p = getRequestParams_(e);
    const action = cleanText_(p.action);

    if (!action) {
      return postMessageHtml_({
        ok: false,
        error: 'ACTION_REQUIRED',
        message: 'No se ha indicado ninguna acción.'
      }, 'error');
    }

    switch (action) {
      case 'bootstrap':
        return postMessageHtml_(bootstrap_(p), 'bootstrap');

      case 'adminProjectsList':
        return postMessageHtml_(adminProjectsList_(p), 'adminProjectsList');

      case 'adminProjectCreate':
        return postMessageHtml_(adminProjectCreate_(p), 'adminProjectCreate');

      case 'adminProjectUpdate':
        return postMessageHtml_(adminProjectUpdate_(p), 'adminProjectUpdate');

      case 'purchaseList':
        return postMessageHtml_(purchaseList_(p), 'purchaseList');

      case 'globalPurchaseSearch':
        return postMessageHtml_(globalPurchaseSearch_(p), 'globalPurchaseSearch');

      case 'purchaseSuggestions':
        return postMessageHtml_(purchaseSuggestions_(p), 'purchaseSuggestions');

      case 'purchaseCreate':
        return postMessageHtml_(purchaseCreate_(p), 'purchaseCreate');

      case 'purchaseNotify':
        try {
          return postMessageHtml_(purchaseNotify_(p), 'purchaseNotify');
        } catch (error) {
          return postMessageHtml_({ok:false,
            message:error && error.message ? error.message : String(error)},
            'purchaseNotify');
        }

      case 'purchaseUpdateStatus':
        return postMessageHtml_(purchaseUpdateStatus_(p), 'purchaseUpdateStatus');

      case 'warehouseSyncConfirmedOrders':
        return warehouseModuleReply_(p, warehouseSyncConfirmedOrders_, 'warehouseSyncConfirmedOrders');

      case 'warehouseReceiptDestinations':
        return warehouseModuleReply_(p,warehouseReceiptDestinationsRC13_,'warehouseReceiptDestinations');

      case 'warehouseOrderProgress':
        return warehouseModuleReply_(p, warehouseOrderProgress_, 'warehouseOrderProgress');

      case 'purchaseStartProcessing':
        return postMessageHtml_(purchaseStartProcessing_(p), 'purchaseStartProcessing');

      case 'deliveryList':
        return warehouseModuleReply_(p, deliveryList_, 'deliveryList');

      case 'deliveryCommentsList':
        return postMessageHtml_(deliveryCommentsList_(p), 'deliveryCommentsList');

      case 'deliveryCommentAdd':
        return postMessageHtml_(deliveryCommentAdd_(p), 'deliveryCommentAdd');

      case 'deliveryUpdateDate':
        return postMessageHtml_(deliveryUpdateDate_(p), 'deliveryUpdateDate');

      case 'deliveryConfirmReceipt':
        return postMessageHtml_({ok:false,message:'La recepción se registra en Warehouse. Abre allí el pedido para recibirlo.'}, 'deliveryConfirmReceipt');

      case 'subcontractWorkSave':
        return postMessageHtml_(subcontractWorkSave_(p), 'subcontractWorkSave');

      case 'subcontractWorkDelete':
        return postMessageHtml_(subcontractWorkDelete_(p), 'subcontractWorkDelete');

      case 'deliveryLinkMilestone':
        return postMessageHtml_(deliveryLinkMilestone_(p), 'deliveryLinkMilestone');

      case 'constructionMilestoneSave':
        return postMessageHtml_(constructionMilestoneSave_(p), 'constructionMilestoneSave');

      case 'constructionMilestoneDelete':
        return postMessageHtml_(constructionMilestoneDelete_(p), 'constructionMilestoneDelete');

      case 'mechanicalDrawingHistory':
        return postMessageHtml_(mechanicalDrawingHistory_(p), 'mechanicalDrawingHistory');
      case 'mechanicalDrawingList':
        return postMessageHtml_(mechanicalDrawingList_(p), 'mechanicalDrawingList');
      case 'mechanicalDrawingSave':
        return postMessageHtml_(mechanicalDrawingSave_(p), 'mechanicalDrawingSave');
      case 'mechanicalDrawingMilestonesSave':
        return postMessageHtml_(mechanicalDrawingMilestonesSave_(p), 'mechanicalDrawingMilestonesSave');
      case 'mechanicalMilestoneDrawingsSaveBatch':
        return postMessageHtml_(mechanicalMilestoneDrawingsSaveBatch_(p), 'mechanicalMilestoneDrawingsSaveBatch');
      case 'mechanicalReadiness':
        return postMessageHtml_(mechanicalReadiness_(p), 'mechanicalReadiness');
      case 'mechanicalSubmittalSave':
        return postMessageHtml_(mechanicalSubmittalSave_(p), 'mechanicalSubmittalSave');

      case 'mechanicalSubmittalDelete':
        return postMessageHtml_(mechanicalSubmittalDelete_(p), 'mechanicalSubmittalDelete');

      case 'milestoneSubmittalLinksSaveBatch':
        return postMessageHtml_(milestoneSubmittalLinksSaveBatch_(p), 'milestoneSubmittalLinksSaveBatch');

      case 'fokProjectSave':
        return postMessageHtml_(fokProjectSave_(p), 'fokProjectSave');

      case 'fokCopyDocumentation':
        return postMessageHtml_(fokCopyDocumentation_(p), 'fokCopyDocumentation');

      case 'milestoneFokLinksSaveBatch':
        return postMessageHtml_(milestoneFokLinksSaveBatch_(p), 'milestoneFokLinksSaveBatch');

      case 'workControlBootstrap':
        return postMessageHtml_(workControlBootstrap_(p), 'workControlBootstrap');

      case 'workControlMonth':
        return postMessageHtml_(workControlMonth_(p), 'workControlMonth');

      case 'workControlDay':
        return postMessageHtml_(workControlDay_(p), 'workControlDay');

      case 'workControlPresence':
        return postMessageHtml_(workControlPresence_(p), 'workControlPresence');

      case 'workControlUpdate':
        return postMessageHtml_(workControlUpdate_(p), 'workControlUpdate');

      case 'workControlBulkValidate':
        return postMessageHtml_(workControlBulkValidate_(p), 'workControlBulkValidate');

      case 'workControlIncidentUpdate':
        return postMessageHtml_(workControlIncidentUpdate_(p), 'workControlIncidentUpdate');

      case 'workControlIncidentCorrect':
        return postMessageHtml_(workControlIncidentCorrect_(p), 'workControlIncidentCorrect');

      case 'workControlIncidentDiscard':
        return postMessageHtml_(workControlIncidentDiscard_(p), 'workControlIncidentDiscard');

      case 'equipmentLocationsGlobal':
        return postMessageHtml_(equipmentLocationsGlobal_(p), 'equipmentLocationsGlobal');

      case 'warehouseBootstrap':
        return warehouseModuleReply_(p, warehouseBootstrap_, 'warehouseBootstrap');

      case 'warehouseStockList':
        return warehouseModuleReply_(p, warehouseStockList_, 'warehouseStockList');

      case 'warehouseRequestCreate':
        return warehouseModuleReply_(p, warehouseRequestCreate_, 'warehouseRequestCreate');

      case 'warehouseRequestList':
        return warehouseModuleReply_(p, warehouseRequestList_, 'warehouseRequestList');

      case 'warehouseZoneCreate':
        return warehouseModuleReply_(p, warehouseZoneCreate_, 'warehouseZoneCreate');

      default:
        return postMessageHtml_({
          ok: false,
          error: 'UNKNOWN_ACTION',
          message: 'La acción solicitada no existe.'
        }, 'error');
    }

  } catch (err) {
    return postMessageHtml_({
      ok: false,
      error: 'SERVER_ERROR',
      message: err && err.message ? err.message : String(err)
    }, 'error');
  }
}


/* =========================================================
   AUTH / BOOTSTRAP
   ========================================================= */

function bootstrap_(p) {
  const session = requireAuthenticatedUser_(p, 'CORE_VIEW');

  return {
    ok: true,

    app: {
      name: APP.NAME,
      version: APP.VERSION
    },

    user: {
      email: session.user.email,
      name: session.user.name || session.identity.name || session.user.email,
      role: session.user.role,
      discipline: session.user.discipline
    },

    projects: getUserProjects_(
      session.user.email,
      session.user.role
    ),

    permissions: session.permissions,

    modules: buildModuleAccess_(
      session.permissions,
      session.user.role
    )
  };
}


function requireAuthenticatedUser_(p, requiredPermission) {
  const identity = verifyGoogleIdToken_(p.credential);
  const email = cleanEmail_(identity.email);

  const user = getUserProfile_(email);

  if (!user) {
    throw new Error('Tu cuenta no está autorizada en LEVITEC SITE CONTROL.');
  }

  if (!isYes_(user.active)) {
    throw new Error('Tu usuario está desactivado.');
  }

  const permissions = getUserPermissions_(user.role);

  if (
    requiredPermission &&
    !permissions.includes(requiredPermission)
  ) {
    throw new Error('No tienes permiso para realizar esta acción.');
  }

  return {
    identity: identity,
    user: user,
    permissions: permissions
  };
}


function requireProjectAccess_(session, projectId) {
  projectId = cleanKey_(projectId);

  const projects = getUserProjects_(
    session.user.email,
    session.user.role
  );

  const project = projects.find(
    item => cleanKey_(item.id) === projectId
  );

  if (!project) {
    throw new Error('No tienes acceso al proyecto ' + projectId + '.');
  }

  return project;
}


/* =========================================================
   GOOGLE IDENTITY
   ========================================================= */

function verifyGoogleIdToken_(idToken) {
  idToken = cleanText_(idToken);

  if (!idToken) {
    throw new Error('Google ID token requerido.');
  }

  const url =
    'https://oauth2.googleapis.com/tokeninfo?id_token=' +
    encodeURIComponent(idToken);

  const response = UrlFetchApp.fetch(url, {
    method: 'get',
    muteHttpExceptions: true
  });

  if (response.getResponseCode() !== 200) {
    throw new Error('El token de Google no es válido.');
  }

  let payload;

  try {
    payload = JSON.parse(response.getContentText());
  } catch (err) {
    throw new Error('No se pudo interpretar la respuesta de Google.');
  }

  if (cleanText_(payload.aud) !== GOOGLE_CLIENT_ID) {
    throw new Error('El token pertenece a otro cliente OAuth.');
  }

  const issuer = cleanText_(payload.iss);

  if (
    issuer !== 'accounts.google.com' &&
    issuer !== 'https://accounts.google.com'
  ) {
    throw new Error('Emisor del token no válido.');
  }

  if (String(payload.email_verified).toLowerCase() !== 'true') {
    throw new Error('El correo de Google no está verificado.');
  }

  const expiresAt = Number(payload.exp || 0);
  const now = Math.floor(Date.now() / 1000);

  if (!expiresAt || expiresAt <= now) {
    throw new Error('El token de Google ha caducado.');
  }

  const email = cleanEmail_(payload.email);

  if (!email) {
    throw new Error('Google no ha devuelto un correo válido.');
  }

  return {
    email: email,
    name: cleanText_(payload.name),
    picture: cleanText_(payload.picture),
    subject: cleanText_(payload.sub)
  };
}


/* =========================================================
   USERS / ACCESS
   ========================================================= */

function getUserProfile_(email) {
  email = cleanEmail_(email);

  const users = readTable_(SHEETS.USERS);

  const user = users.find(
    row => cleanEmail_(row.EMAIL) === email
  );

  if (!user) return null;

  return {
    email: cleanEmail_(user.EMAIL),
    name: cleanText_(user.NOMBRE),
    role: cleanKey_(user.ROL),
    discipline: cleanKey_(user.DISCIPLINA),
    active: user.ACTIVO
  };
}


/**
 * Lee las asignaciones de proyectos con validación de encabezados.
 * Compatibilidad: algunas hojas antiguas utilizan PROYECTO_I
 * en lugar de PROYECTO_ID. No se modifica la hoja original.
 */
function readUserProjectAssignments_() {
  const sh = getSheet_(SHEETS.USER_PROJECT);
  const headers = sh.getRange(1, 1, 1, sh.getLastColumn())
    .getDisplayValues()[0].map(cleanKey_);

  const projectColumn = headers.includes('PROYECTO_ID')
    ? 'PROYECTO_ID'
    : (headers.includes('PROYECTO_I') ? 'PROYECTO_I' : '');

  if (!projectColumn) {
    throw new Error(
      'La hoja USUARIO_PROYECTO debe contener la columna PROYECTO_ID. ' +
      'Encabezados detectados: ' + headers.join(' | ')
    );
  }
  ['EMAIL', 'ACTIVO'].forEach(column => {
    if (!headers.includes(column)) {
      throw new Error('Falta la columna ' + column + ' en USUARIO_PROYECTO.');
    }
  });

  return readTable_(SHEETS.USER_PROJECT).map(row => ({
    ...row,
    PROYECTO_ID: cleanKey_(row[projectColumn])
  }));
}


function getUserProjects_(email, globalRole) {
  email = cleanEmail_(email);
  globalRole = cleanKey_(globalRole);

  const projects = readTable_(SHEETS.PROJECTS);

  const activeProjects = projects
    .filter(project =>
      cleanKey_(project.PROYECTO_ID) &&
      isYes_(project.ACTIVO)
    )
    .map(project => ({
      id: cleanKey_(project.PROYECTO_ID),
      name:
        cleanText_(project.NOMBRE) ||
        cleanKey_(project.PROYECTO_ID),
      campus: cleanText_(project.CAMPUS)
    }));

  if (globalRole === 'ADMIN') {
    return activeProjects.map(project => ({
      id: project.id,
      name: project.name,
      campus: project.campus,
      projectRole: 'ADMIN'
    }));
  }

  const assignments = readUserProjectAssignments_();
  const projectMap = {};

  activeProjects.forEach(project => {
    projectMap[project.id] = project;
  });

  const result = [];

  assignments.forEach(assignment => {
    if (cleanEmail_(assignment.EMAIL) !== email) return;
    if (!isYes_(assignment.ACTIVO)) return;

    const projectId = cleanKey_(assignment.PROYECTO_ID);
    const project = projectMap[projectId];

    if (!project) return;

    result.push({
      id: project.id,
      name: project.name,
      campus: project.campus,
      projectRole:
        cleanKey_(assignment.ROL_PROYECTO) ||
        globalRole
    });
  });

  const unique = {};
  result.forEach(project => {
    unique[project.id] = project;
  });

  return Object.values(unique);
}


/* =========================================================
   GLOBAL ADMIN > PROJECTS
   ========================================================= */

function adminProjectsList_(p) {
  requireAuthenticatedUser_(p, 'ADMIN_PROJECTS');

  const projects = readTable_(SHEETS.PROJECTS)
    .filter(row => cleanKey_(row.PROYECTO_ID))
    .map(row => ({
      id: cleanKey_(row.PROYECTO_ID),
      name: cleanText_(row.NOMBRE),
      campus: cleanText_(row.CAMPUS),
      active: isYes_(row.ACTIVO)
    }))
    .sort((a, b) => a.id.localeCompare(b.id));

  return {
    ok: true,
    projects: projects
  };
}


function adminProjectCreate_(p) {
  requireAuthenticatedUser_(p, 'ADMIN_PROJECTS');

  const payload = parsePayload_(p.payload);

  const projectId = cleanKey_(payload.projectId);
  const name = cleanText_(payload.name) || projectId;
  const campus = cleanText_(payload.campus);
  const active = payload.active === false ? 'NO' : 'SI';

  if (!projectId) {
    throw new Error('El ID del proyecto es obligatorio.');
  }

  if (!/^[A-Z0-9_-]{2,30}$/.test(projectId)) {
    throw new Error(
      'El ID de proyecto solo puede contener letras, números, guion y guion bajo.'
    );
  }

  const sh = getSheet_(SHEETS.PROJECTS);
  const data = sh.getDataRange().getDisplayValues();

  for (let i = 1; i < data.length; i++) {
    if (cleanKey_(data[i][0]) === projectId) {
      throw new Error('Ya existe un proyecto con ID ' + projectId + '.');
    }
  }

  sh.appendRow([
    projectId,
    name,
    campus,
    active
  ]);

  SpreadsheetApp.flush();

  return {
    ok: true,
    message: 'Proyecto creado correctamente.',
    project: {
      id: projectId,
      name: name,
      campus: campus,
      active: active === 'SI'
    }
  };
}


function adminProjectUpdate_(p) {
  requireAuthenticatedUser_(p, 'ADMIN_PROJECTS');

  const payload = parsePayload_(p.payload);

  const projectId = cleanKey_(payload.projectId);
  const name = cleanText_(payload.name);
  const campus = cleanText_(payload.campus);
  const active = payload.active === true ? 'SI' : 'NO';

  if (!projectId) {
    throw new Error('El ID del proyecto es obligatorio.');
  }

  const sh = getSheet_(SHEETS.PROJECTS);
  const data = sh.getDataRange().getDisplayValues();

  let foundRow = 0;

  for (let i = 1; i < data.length; i++) {
    if (cleanKey_(data[i][0]) === projectId) {
      foundRow = i + 1;
      break;
    }
  }

  if (!foundRow) {
    throw new Error('No existe el proyecto ' + projectId + '.');
  }

  sh.getRange(foundRow, 2, 1, 3).setValues([[
    name || projectId,
    campus,
    active
  ]]);

  SpreadsheetApp.flush();

  return {
    ok: true,
    message: 'Proyecto actualizado correctamente.'
  };
}


/* =========================================================
   PROJECT > PURCHASES / ADMINISTRATION
   ========================================================= */


function purchaseCreatedAtValue_(value) {
  const text = cleanText_(value);
  const m = text.match(/^(\d{4})-(\d{2})-(\d{2})[ T](\d{1,2}):(\d{2})(?::(\d{2}))?$/);

  if (!m) return 0;

  return Date.UTC(
    Number(m[1]),
    Number(m[2]) - 1,
    Number(m[3]),
    Number(m[4]),
    Number(m[5]),
    Number(m[6] || 0)
  );
}



function purchaseSearchNormalize_(value) {
  return String(value || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}


function globalPurchaseSearch_(p) {
  const session = requireAuthenticatedUser_(p, 'CORE_VIEW');
  const payload = parsePayload_(p.payload);

  const query = cleanText_(payload.query);
  const normalizedQuery = purchaseSearchNormalize_(query);

  if (normalizedQuery.length < 2) {
    throw new Error('Introduce al menos 2 caracteres para buscar.');
  }

  ensurePurchaseSheet_();
  repairMalformedPurchaseRows_();

  const accessibleProjects = getUserProjects_(
    session.user.email,
    session.user.role
  );

  const projectMap = {};
  accessibleProjects.forEach(project => {
    projectMap[cleanKey_(project.id)] = project;
  });

  const allowedProjectIds = new Set(Object.keys(projectMap));

  const userNameMap = {};
  readTable_(SHEETS.USERS).forEach(row => {
    const email = cleanEmail_(row.EMAIL);
    if (!email) return;
    userNameMap[email] = cleanText_(row.NOMBRE) || email;
  });

  const tokens = normalizedQuery
    .split(/\s+/)
    .map(x => x.trim())
    .filter(Boolean);

  const results = [];

  readTable_(SHEETS.PURCHASE_REQUESTS).forEach(row => {
    const projectId = cleanKey_(row.PROYECTO_ID);
    if (!allowedProjectIds.has(projectId)) return;

    const materials = safeJsonParse_(row.MATERIALES_JSON, []);
    const createdBy = cleanEmail_(row.CREADO_POR);
    const creatorName =
      userNameMap[createdBy] ||
      cleanText_(row.SOLICITANTE) ||
      createdBy;

    const fields = [
      row.REQUEST_ID,
      row.PO_NUMERO,
      row.CLIENT_REQUEST_ID,
      row.PROYECTO_ID,
      row.PROVEEDOR,
      row.FAMILIA,
      row.DESTINO,
      row.DESTINO_TIPO,
      row.OFERTA_REF,
      row.OBSERVACIONES,
      row.SOLICITANTE,
      row.CREADO_POR,
      creatorName
    ];

    materials.forEach(item => {
      fields.push(
        item.reference,
        item.description,
        item.quantity
      );
    });

    const haystack = purchaseSearchNormalize_(fields.join(' '));

    if (!tokens.every(token => haystack.includes(token))) {
      return;
    }

    const poNumber = cleanText_(row.PO_NUMERO);
    const requestId = cleanText_(row.REQUEST_ID);

    let score = 10;

    if (purchaseSearchNormalize_(poNumber) === normalizedQuery) score = 100;
    else if (purchaseSearchNormalize_(requestId) === normalizedQuery) score = 95;
    else if (purchaseSearchNormalize_(poNumber).startsWith(normalizedQuery)) score = 80;
    else if (purchaseSearchNormalize_(requestId).startsWith(normalizedQuery)) score = 75;
    else if (purchaseSearchNormalize_(poNumber).includes(normalizedQuery)) score = 65;
    else if (purchaseSearchNormalize_(requestId).includes(normalizedQuery)) score = 60;

    results.push({
      requestId: requestId,
      projectId: projectId,
      projectName: projectMap[projectId] ? projectMap[projectId].name : projectId,
      campus: projectMap[projectId] ? projectMap[projectId].campus : '',
      createdAt: cleanText_(row.FECHA_CREACION),
      createdBy: createdBy,
      creatorName: creatorName,
      requester: cleanText_(row.SOLICITANTE),
      supplier: cleanText_(row.PROVEEDOR),
      family: cleanText_(row.FAMILIA),
      destinationType: cleanText_(row.DESTINO_TIPO),
      destination: cleanText_(row.DESTINO),
      requiredDate: cleanText_(row.FECHA_REQUERIDA),
      quoteRef: cleanText_(row.OFERTA_REF),
      materials: materials,
      notes: cleanText_(row.OBSERVACIONES),
      status: cleanKey_(row.ESTADO),
      poNumber: poNumber,
      expectedDeliveryDate: cleanText_(row.FECHA_ENTREGA_PREVISTA),
      score: score
    });
  });

  results.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;

    const byDate =
      purchaseCreatedAtValue_(b.createdAt) -
      purchaseCreatedAtValue_(a.createdAt);

    if (byDate !== 0) return byDate;

    return String(b.requestId).localeCompare(
      String(a.requestId),
      undefined,
      {numeric:true}
    );
  });

  return {
    ok: true,
    query: query,
    total: results.length,
    results: results.slice(0, 50)
  };
}


function purchaseList_(p) {
  const session = requireAuthenticatedUser_(p, 'CORE_VIEW');
  const payload = parsePayload_(p.payload);

  const projectId = cleanKey_(payload.projectId);
  requireProjectAccess_(session, projectId);

  ensurePurchaseSheet_();
  repairMalformedPurchaseRows_();

  const purchaseUserNames = {};
  readTable_(SHEETS.USERS).forEach(row => {
    const email = cleanEmail_(row.EMAIL);
    if (email) purchaseUserNames[email] = cleanText_(row.NOMBRE) || email;
  });

  const rows = readTable_(SHEETS.PURCHASE_REQUESTS)
    .filter(row => cleanKey_(row.PROYECTO_ID) === projectId)
    .map(row => ({
      requestId: cleanText_(row.REQUEST_ID),
      projectId: cleanKey_(row.PROYECTO_ID),
      createdAt: cleanText_(row.FECHA_CREACION),
      createdBy: cleanEmail_(row.CREADO_POR),
      requester: cleanText_(row.SOLICITANTE),
      supplier: cleanText_(row.PROVEEDOR),
      family: cleanText_(row.FAMILIA),
      destinationType: cleanText_(row.DESTINO_TIPO),
      destination: cleanText_(row.DESTINO),
      deliveryAddress: cleanText_(row.DIRECCION_ENTREGA),
      siteContact: cleanText_(row.CONTACTO_OBRA),
      requiredDate: cleanText_(row.FECHA_REQUERIDA),
      quoteRef: cleanText_(row.OFERTA_REF),
      materials: safeJsonParse_(row.MATERIALES_JSON, []),
      notes: cleanText_(row.OBSERVACIONES),
      status: cleanKey_(row.ESTADO),
      poNumber: cleanText_(row.PO_NUMERO),
      expectedDeliveryDate: cleanText_(row.FECHA_ENTREGA_PREVISTA),
      receiptStatus: cleanKey_(row.RECEPCION_ESTADO),
      receivedAt: cleanText_(row.FECHA_RECEPCION),
      receivedBy: cleanText_(row.RECIBIDO_POR),
      receiptNotes: cleanText_(row.RECEPCION_NOTAS),
      updatedAt: cleanText_(row.FECHA_ACTUALIZACION),
      processingBy: cleanEmail_(row.TRAMITADO_POR),
      processingByName: purchaseUserNames[cleanEmail_(row.TRAMITADO_POR)] || cleanEmail_(row.TRAMITADO_POR),
      processingStartedAt: cleanText_(row.FECHA_INICIO_TRAMITACION),
      emailStatus: cleanKey_(row.EMAIL_ESTADO)
    }))
    .sort((a, b) => {
      const byDate =
        purchaseCreatedAtValue_(b.createdAt) -
        purchaseCreatedAtValue_(a.createdAt);

      if (byDate !== 0) return byDate;

      return String(b.requestId).localeCompare(
        String(a.requestId),
        undefined,
        {numeric:true}
      );
    });

  return {
    ok: true,
    projectId: projectId,
    requests: rows
  };
}



function purchaseAdministrationRecipients_(projectId) {
  // El rol determina permisos, no quién recibe avisos de pedidos.
  // Solo se notifican usuarios activos, asignados al proyecto y con
  // NOTIFICAR_PEDIDOS = SI. EMAIL_EMPRESA es el destinatario real.
  const assignedEmails = new Set(
    readUserProjectAssignments_()
      .filter(row =>
        isYes_(row.ACTIVO) &&
        cleanKey_(row.PROYECTO_ID) === cleanKey_(projectId)
      )
      .map(row => cleanEmail_(row.EMAIL))
      .filter(Boolean)
  );

  const users = readTable_(SHEETS.USERS);
  const missingColumn = users.length &&
    !Object.prototype.hasOwnProperty.call(users[0], 'NOTIFICAR_PEDIDOS');
  if (missingColumn) {
    throw new Error('Falta la columna NOTIFICAR_PEDIDOS en USUARIOS. ' +
      'Añádela y marca SI para los destinatarios de avisos.');
  }

  const recipientsUsers = users.filter(row =>
    isYes_(row.ACTIVO) &&
    isYes_(row.NOTIFICAR_PEDIDOS) &&
    assignedEmails.has(cleanEmail_(row.EMAIL))
  );
  if (!recipientsUsers.length) return [];

  const missing = recipientsUsers.filter(row => !cleanEmail_(row.EMAIL_EMPRESA));
  if (missing.length) {
    throw new Error('Falta EMAIL_EMPRESA para los usuarios que tienen ' +
      'NOTIFICAR_PEDIDOS = SI: ' +
      missing.map(row => cleanEmail_(row.EMAIL)).join(', '));
  }

  const recipients = [...new Set(
    recipientsUsers.map(row => cleanEmail_(row.EMAIL_EMPRESA))
  )];
  const invalid = recipients.filter(email =>
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  );
  if (invalid.length) {
    throw new Error('EMAIL_EMPRESA contiene direcciones no válidas: ' + invalid.join(', '));
  }

  // Canal de Microsoft Teams para avisos de pedidos de ZAZ081 y ZAZ091.
  // No se registra como usuario en USUARIOS ni USUARIO_PROYECTO.
  const teamsChannelEmail = 'e229c993.levitec.es@emea.teams.ms';
  if (['ZAZ081', 'ZAZ091'].includes(cleanKey_(projectId)) &&
      !recipients.includes(teamsChannelEmail)) {
    recipients.push(teamsChannelEmail);
  }

  return recipients;
}

function purchaseProjectName_(projectId) {
  const row = readTable_(SHEETS.PROJECTS).find(project =>
    cleanKey_(project.PROYECTO_ID) === cleanKey_(projectId)
  );

  return row
    ? cleanText_(row.NOMBRE) || cleanKey_(projectId)
    : cleanKey_(projectId);
}


// Adjuntos: compatibilidad con quotePdf legado y attachments nuevo.
const PURCHASE_ATTACHMENT_TYPES_ = {
  pdf:'application/pdf',jpg:'image/jpeg',jpeg:'image/jpeg',
  png:'image/png',webp:'image/webp',doc:'application/msword',
  docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  xls:'application/vnd.ms-excel',
  xlsx:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  csv:'text/csv',txt:'text/plain'
};
function purchaseAttachments_(payload) {
  const input = Array.isArray(payload.attachments) ? payload.attachments :
    (payload.quotePdf && payload.quotePdf.base64 ? [payload.quotePdf] : []);
  if (input.length > 10) throw new Error('Máximo 10 archivos por solicitud.');
  const output = [];
  let total = 0;
  input.forEach((file, index) => {
    if (!file || typeof file !== 'object') throw new Error('Adjunto no válido.');
    const name = cleanText_(file.name);
    if (!name || name.length > 180 || /[\/\\\x00-\x1f]/.test(name))
      throw new Error('Nombre de adjunto no válido en archivo ' + (index + 1) + '.');
    const ext = name.split('.').pop().toLowerCase();
    const mime = PURCHASE_ATTACHMENT_TYPES_[ext];
    if (!mime) throw new Error('Formato no admitido: ' + name);
    if (cleanText_(file.mimeType) && cleanText_(file.mimeType) !== mime &&
        cleanText_(file.mimeType) !== 'application/octet-stream')
      throw new Error('Tipo de archivo incompatible: ' + name);
    const base64 = String(file.base64 || '');
    if (!base64 || !/^[A-Za-z0-9+/]*={0,2}$/.test(base64) || base64.length % 4 !== 0)
      throw new Error('Contenido adjunto inválido: ' + name);
    // Evitar decodificar un archivo que excede el límite.
    if (base64.length > Math.ceil(8 * 1024 * 1024 / 3) * 4)
      throw new Error('El archivo ' + name + ' supera 8 MB.');
    const bytes = Utilities.base64Decode(base64);
    if (bytes.length > 8 * 1024 * 1024)
      throw new Error('El archivo ' + name + ' supera 8 MB.');
    total += bytes.length;
    if (total > 15 * 1024 * 1024)
      throw new Error('Los adjuntos superan 15 MB en total.');
    output.push(Utilities.newBlob(bytes, mime, name));
  });
  return output;
}


function purchaseEmailEscape_(value) {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}


function purchaseRequestEmailHtml_(request) {
  const materials = Array.isArray(request.materials) ? request.materials : [];

  const materialRows = materials.map(item => `
    <tr>
      <td style="padding:7px 8px;border-bottom:1px solid #e7ecef">${purchaseEmailEscape_(item.reference)}</td>
      <td style="padding:7px 8px;border-bottom:1px solid #e7ecef">${purchaseEmailEscape_(item.description)}</td>
      <td style="padding:7px 8px;border-bottom:1px solid #e7ecef;text-align:right">${purchaseEmailEscape_(item.quantity)}</td>
      <td style="padding:7px 8px;border-bottom:1px solid #e7ecef;text-align:right">${purchaseEmailEscape_(item.unitPrice)}</td>
    </tr>
  `).join('');

  const line = (label, value) => `
    <tr>
      <td style="width:190px;padding:6px 8px;color:#60727d"><b>${purchaseEmailEscape_(label)}</b></td>
      <td style="padding:6px 8px">${purchaseEmailEscape_(value) || '—'}</td>
    </tr>`;

  return `
    <div style="font-family:Arial,sans-serif;color:#173042;max-width:920px">
      <div style="border-left:5px solid #008b87;padding-left:14px;margin-bottom:18px">
        <h2 style="margin:0 0 4px;color:#087f7b">Nueva solicitud de pedido</h2>
        <div style="color:#60727d">LEVITEC Site Control</div>
      </div>

      <table style="border-collapse:collapse;width:100%;margin-bottom:20px;font-size:13px">
        ${line('Solicitud', request.requestId)}
        ${line('Proyecto', request.projectId + ' · ' + request.projectName)}
        ${line('Creado por', request.creatorName + ' · ' + request.createdBy)}
        ${line('Fecha de creación', request.createdAt)}
        ${line('Proveedor', request.supplier)}
        ${line('Familia / imputación', request.family)}
        ${line('Fecha requerida', request.requiredDate)}
        ${line('Tipo de destino', request.destinationType)}
        ${line('Destino', request.destination)}
        ${line('Dirección de entrega', request.deliveryAddress)}
        ${line('Contacto en obra', request.siteContact)}
        ${line('Oferta / presupuesto', request.quoteRef)}
        ${line('Observaciones', request.notes)}
      </table>

      <h3 style="font-size:15px;margin:0 0 8px">Materiales</h3>
      <table style="border-collapse:collapse;width:100%;font-size:12px">
        <thead>
          <tr style="background:#eef7f6">
            <th style="text-align:left;padding:7px 8px">Referencia</th>
            <th style="text-align:left;padding:7px 8px">Descripción</th>
            <th style="text-align:right;padding:7px 8px">Cantidad</th>
            <th style="text-align:right;padding:7px 8px">Precio unit.</th>
          </tr>
        </thead>
        <tbody>${materialRows || '<tr><td colspan="4" style="padding:8px">Sin líneas de material.</td></tr>'}</tbody>
      </table>

      <p style="margin-top:20px;font-size:11px;color:#72838d">
        Los documentos seleccionados se adjuntan a este correo. Los archivos no se almacenan permanentemente en Site Control ni en Google Drive.
      </p>
    </div>`;
}


function notifyAdministrationPurchaseRequest_(request, attachments, recipients) {
  const subject =
    '[Site Control] ' + request.requestId +
    ' · ' + request.projectId +
    ' · ' + request.supplier;

  const options = {
    htmlBody: purchaseRequestEmailHtml_(request),
    name: 'LEVITEC Site Control'
  };

  if (attachments && attachments.length) {
    options.attachments = attachments;
  }

  MailApp.sendEmail(
    recipients.join(','),
    subject,
    'Nueva solicitud ' + request.requestId + ' para ' + request.projectId,
    options
  );
}


function purchaseCreate_(p) {
  const session = requireAuthenticatedUser_(p, 'CORE_VIEW');
  const payload = parsePayload_(p.payload);
  const projectId = cleanKey_(payload.projectId);
  requireProjectAccess_(session, projectId);

  const administrationRecipients = purchaseAdministrationRecipients_(projectId);
  if (!administrationRecipients.length) {
    throw new Error(
      'No hay destinatarios de pedidos activos asignados a ' +
      projectId + '. Marca NOTIFICAR_PEDIDOS = SI en USUARIOS y revisa USUARIO_PROYECTO.'
    );
  }

  const clientRequestId = cleanText_(payload.clientRequestId);
  const supplier = cleanText_(payload.supplier);
  const family = cleanText_(payload.family);
  const destinationType = cleanText_(payload.destinationType);
  const destination = cleanText_(payload.destination);
  const deliveryAddress = cleanText_(payload.deliveryAddress);
  const siteContact = cleanText_(payload.siteContact);
  const requiredDate = cleanText_(payload.requiredDate);
  const quoteRef = cleanText_(payload.quoteRef);
  const notes = cleanText_(payload.notes);

  const materials =
    Array.isArray(payload.materials)
      ? payload.materials
          .map(item => ({
            reference: cleanText_(item.reference),
            description: cleanText_(item.description),
            quantity: cleanText_(item.quantity),
            unitPrice: cleanText_(item.unitPrice)
          }))
          .filter(item =>
            item.reference ||
            item.description ||
            item.quantity ||
            item.unitPrice
          )
      : [];

  if (!clientRequestId) {
    throw new Error('Identificador de solicitud requerido.');
  }

  if (!supplier) {
    throw new Error('El proveedor es obligatorio.');
  }

  if (!requiredDate) {
    throw new Error('La fecha requerida es obligatoria.');
  }

  validateBusinessDateSC3_(requiredDate, 'La fecha requerida');

  if (!materials.length && !notes) {
    throw new Error(
      'Indica al menos una línea de material o una observación de pedido.'
    );
  }

  const createLock = LockService.getScriptLock();
  if (!createLock.tryLock(20000)) {
    throw new Error('Hay otra solicitud en proceso. Espera unos segundos y vuelve a intentarlo.');
  }

  try {
    ensurePurchaseSheet_();

    const existing = readTable_(SHEETS.PURCHASE_REQUESTS)
      .find(row => cleanText_(row.CLIENT_REQUEST_ID) === clientRequestId);

    if (existing) {
      // SC-A01: un identificador no acredita proyecto ni propietario.
      const previousProject = cleanKey_(existing.PROYECTO_ID);
      requireProjectAccess_(session, previousProject);
      if (previousProject !== projectId ||
          !cleanEmail_(existing.CREADO_POR) ||
          cleanEmail_(existing.CREADO_POR) !== cleanEmail_(session.user.email)) {
        throw new Error('El identificador de solicitud ya existe para otro usuario o proyecto.');
      }
      return {
        ok: true,
        duplicate: true,
        message: 'La solicitud ya había sido registrada.',
        requestId: cleanText_(existing.REQUEST_ID)
      };
    }

    const sh = getSheet_(SHEETS.PURCHASE_REQUESTS);
    const requestId = nextPurchaseRequestId_(projectId);
    const now = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || 'Europe/Madrid',
      'yyyy-MM-dd HH:mm:ss'
    );

    appendRowByHeaders_(sh, {
      REQUEST_ID: requestId,
      CLIENT_REQUEST_ID: clientRequestId,
      PROYECTO_ID: projectId,
      FECHA_CREACION: now,
      CREADO_POR: session.user.email,
      SOLICITANTE: session.user.name || session.identity.name || session.user.email,
      PROVEEDOR: supplier,
      FAMILIA: family,
      DESTINO_TIPO: destinationType,
      DESTINO: destination,
      DIRECCION_ENTREGA: deliveryAddress,
      CONTACTO_OBRA: siteContact,
      FECHA_REQUERIDA: requiredDate,
      OFERTA_REF: quoteRef,
      MATERIALES_JSON: JSON.stringify(materials),
      OBSERVACIONES: notes,
      ESTADO: 'PENDIENTE_ADMINISTRACION',
      PO_NUMERO: '',
      FECHA_ENTREGA_PREVISTA: '',
      RECEPCION_ESTADO: '',
      FECHA_RECEPCION: '',
      RECIBIDO_POR: '',
      RECEPCION_NOTAS: '',
      FECHA_ACTUALIZACION: now,
      EMAIL_ESTADO: 'PENDIENTE'
    });

    return {
      ok: true,
      duplicate: false,
      emailPending: true,
      message: 'Solicitud guardada. Enviando aviso a Administración…',
      requestId: requestId
    };
  } finally {
    createLock.releaseLock();
  }

}


function purchaseNotify_(p) {
  const session = requireAuthenticatedUser_(p, 'CORE_VIEW');
  const payload = parsePayload_(p.payload);
  const requestId = cleanText_(payload.requestId);
  if (!requestId) throw new Error('Identificador de solicitud requerido.');

  // Validar los adjuntos antes de bloquear y marcar el envío.
  const attachments = purchaseAttachments_(payload);
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) {
    throw new Error('Hay otra notificación en curso. Vuelve a intentarlo.');
  }

  try {
    ensurePurchaseSheet_();
    const sh = getSheet_(SHEETS.PURCHASE_REQUESTS);
    const values = sh.getDataRange().getDisplayValues();
    const headers = headerMap_(values[0]);
    const index = values.findIndex((row, i) =>
      i > 0 && cleanText_(row[headers.REQUEST_ID]) === requestId
    );
    if (index < 1) throw new Error('Solicitud no encontrada.');
    const row = values[index];
    const val = key => cleanText_(row[headers[key]]);
    const projectId = cleanKey_(val('PROYECTO_ID'));
    requireProjectAccess_(session, projectId);
    if (cleanEmail_(val('CREADO_POR')) !== cleanEmail_(session.user.email) &&
        cleanKey_(session.user.role) !== 'ADMIN') {
      throw new Error('Solo el solicitante o un administrador puede notificar esta solicitud.');
    }
    if (cleanKey_(val('EMAIL_ESTADO')) === 'ENVIADO') {
      return {ok:true, alreadySent:true, requestId,
        message:'El correo ya había sido enviado a Administración.'};
    }
    if (['ENVIANDO','REVISAR_ENVIO','ERROR'].includes(cleanKey_(val('EMAIL_ESTADO')))) {
      return {ok:false, emailSent:null, emailUncertain:true, requestId,
        message:'El resultado del envío anterior está pendiente de comprobar. Revisa el correo con Administración antes de autorizar otro envío.'};
    }
    const recipients = purchaseAdministrationRecipients_(projectId);
    if (!recipients.length) {
      throw new Error('No hay destinatarios con NOTIFICAR_PEDIDOS = SI asignados a ' + projectId + '.');
    }
    let materials=[];
    try { materials=JSON.parse(val('MATERIALES_JSON')||'[]'); }
    catch(e) { throw new Error('No se pueden leer las líneas de la solicitud.'); }
    const request = {
      requestId,
      projectId,
      projectName: purchaseProjectName_(projectId),
      createdAt: val('FECHA_CREACION'),
      createdBy: val('CREADO_POR'),
      creatorName: val('SOLICITANTE'),
      supplier: val('PROVEEDOR'),
      family: val('FAMILIA'),
      destinationType: val('DESTINO_TIPO'),
      destination: val('DESTINO'),
      deliveryAddress: val('DIRECCION_ENTREGA'),
      siteContact: val('CONTACTO_OBRA'),
      requiredDate: val('FECHA_REQUERIDA'),
      quoteRef: val('OFERTA_REF'),
      notes: val('OBSERVACIONES'),
      materials
    };
    ['EMAIL_ESTADO','EMAIL_FECHA_ENVIO','EMAIL_ERROR','EMAIL_DESTINATARIOS','EMAIL_ADJUNTOS'].forEach(key => {
      if (headers[key] === undefined) throw new Error('Falta la columna ' + key + ' para registrar el envío.');
    });
    const r = index + 1;
    // Auditoría de destinatarios y archivos antes de llamar a MailApp.
    sh.getRange(r,headers.EMAIL_DESTINATARIOS+1).setValue(recipients.join(', '));
    sh.getRange(r,headers.EMAIL_ADJUNTOS+1).setValue(
      attachments.map(blob => blob.getName()).join(' | ').slice(0,40000));
    // SC-A02: persistir la intención antes del correo; un resultado incierto no se reenvía.
    sh.getRange(r,headers.EMAIL_ESTADO+1).setValue('ENVIANDO');
    SpreadsheetApp.flush();
    let emailAcknowledged = false;
    try {
      notifyAdministrationPurchaseRequest_(request, attachments, recipients);
      emailAcknowledged = true;
      sh.getRange(r,headers.EMAIL_FECHA_ENVIO+1).setValue(
        Utilities.formatDate(new Date(),Session.getScriptTimeZone()||'Europe/Madrid','yyyy-MM-dd HH:mm:ss')
      );
      sh.getRange(r,headers.EMAIL_ERROR+1).clearContent();
      // ENVIADO cierra el registro; una interrupción anterior mantiene ENVIANDO.
      sh.getRange(r,headers.EMAIL_ESTADO+1).setValue('ENVIADO');
      SpreadsheetApp.flush();
      return {ok:true, emailSent:true, requestId,
        message:'Solicitud ' + requestId + ' enviada a ' + recipients.length + ' correo(s) corporativo(s).'};
    } catch (err) {
      const message = err && err.message ? err.message : 'Resultado de envío no confirmado';
      try {
        sh.getRange(r,headers.EMAIL_ESTADO+1).setValue('REVISAR_ENVIO');
        sh.getRange(r,headers.EMAIL_ERROR+1).setValue(message.slice(0,500));
        SpreadsheetApp.flush();
      } catch (recordError) {
        // La intención persistida sigue bloqueando el reenvío automático.
      }
      return {ok:emailAcknowledged, emailSent:emailAcknowledged ? true : null,
        emailUncertain:true, requestId,
        message:emailAcknowledged
          ? 'Google ha aceptado el correo, pero no se ha podido cerrar su registro. Comprueba el envío con Administración; no lo reenvíes.'
          : 'No se puede confirmar el resultado del correo. Comprueba el envío con Administración antes de autorizar otro envío.'};
    }
  } finally {
    lock.releaseLock();
  }
}


function purchaseSuggestions_(p) {
  const session = requireAuthenticatedUser_(p, 'CORE_VIEW');
  const payload = parsePayload_(p.payload);

  const projectId = cleanKey_(payload.projectId);
  requireProjectAccess_(session, projectId);

  ensurePurchaseSheet_();
  repairMalformedPurchaseRows_();

  const accessibleProjects = new Set(
    getUserProjects_(session.user.email, session.user.role)
      .map(project => cleanKey_(project.id))
  );

  const rows = readTable_(SHEETS.PURCHASE_REQUESTS)
    .filter(row => accessibleProjects.has(cleanKey_(row.PROYECTO_ID)));

  const suppliers = new Map();
  const materials = new Map();
  const destinations = new Map();
  const families = new Set();

  rows.forEach(row => {
    const supplier = cleanText_(row.PROVEEDOR);
    if (supplier) {
      suppliers.set(supplier.toUpperCase(), supplier);
    }

    const family = cleanText_(row.FAMILIA);
    if (family) families.add(family);

    const destination = cleanText_(row.DESTINO);
    const destinationType = cleanText_(row.DESTINO_TIPO);
    const deliveryAddress = cleanText_(row.DIRECCION_ENTREGA);
    const siteContact = cleanText_(row.CONTACTO_OBRA);

    if (destination) {
      const key = (destinationType + '|' + destination).toUpperCase();

      destinations.set(key, {
        type: destinationType,
        destination: destination,
        address: deliveryAddress,
        contact: siteContact,
        family: family
      });
    }

    const rowMaterials = safeJsonParse_(row.MATERIALES_JSON, []);

    rowMaterials.forEach(item => {
      const reference = cleanText_(item.reference);
      const description = cleanText_(item.description);
      const unitPrice = cleanText_(item.unitPrice);

      if (!reference && !description) return;

      const key = (reference || description).toUpperCase();

      materials.set(key, {
        reference: reference,
        description: description,
        unitPrice: unitPrice,
        supplier: supplier,
        family: family
      });
    });
  });

  return {
    ok: true,
    suppliers: Array.from(suppliers.values()).sort(),
    families: Array.from(families.values()).sort(),
    destinations: Array.from(destinations.values()),
    materials: Array.from(materials.values())
  };
}


function purchaseStartProcessing_(p) {
  const session = requireAuthenticatedUser_(p, 'CORE_VIEW');
  const payload = parsePayload_(p.payload);
  const role = cleanKey_(session.user.role);
  const canManage =
    ['ADMIN', 'PROJECT_MANAGER', 'SITE_MANAGER', 'ADMINISTRATION'].includes(role) ||
    session.permissions.includes('PURCHASE_MANAGE');

  if (!canManage) throw new Error('No tienes permiso para tramitar pedidos.');

  const requestId = cleanText_(payload.requestId);
  if (!requestId) throw new Error('Identificador de solicitud requerido.');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(15000)) {
    throw new Error('Hay otra operación en curso. Actualiza y vuelve a intentarlo.');
  }

  try {
    ensurePurchaseSheet_();
    const sh = getSheet_(SHEETS.PURCHASE_REQUESTS);
    const data = sh.getDataRange().getDisplayValues();
    const h = headerMap_(data[0]);
    const rowIndex = data.findIndex((row, i) =>
      i > 0 && cleanText_(row[h.REQUEST_ID]) === requestId
    );
    if (rowIndex < 1) throw new Error('No existe la solicitud.');

    const row = data[rowIndex];
    requireProjectAccess_(session, cleanKey_(row[h.PROYECTO_ID]));

    const currentStatus = cleanKey_(row[h.ESTADO]);
    const processingBy = cleanEmail_(row[h.TRAMITADO_POR]);

    if (currentStatus !== 'PENDIENTE_ADMINISTRACION') {
      return {
        ok: false,
        message: 'Esta solicitud ya no está pendiente. Actualiza el listado para ver quién la tramita.'
      };
    }

    if (processingBy) {
      return {
        ok: false,
        message: 'La solicitud ya tiene un administrativo que inició la tramitación.'
      };
    }

    const now = Utilities.formatDate(
      new Date(), Session.getScriptTimeZone() || 'Europe/Madrid',
      'yyyy-MM-dd HH:mm:ss'
    );

    const rowNumber = rowIndex + 1;
    sh.getRange(rowNumber, h.ESTADO + 1).setValue('EN_TRAMITACION');
    sh.getRange(rowNumber, h.TRAMITADO_POR + 1).setValue(session.user.email);
    sh.getRange(rowNumber, h.FECHA_INICIO_TRAMITACION + 1).setValue(now);
    sh.getRange(rowNumber, h.FECHA_ACTUALIZACION + 1).setValue(now);
    SpreadsheetApp.flush();

    return {
      ok: true,
      requestId: requestId,
      message: 'Tramitación iniciada por ' +
        (session.user.name || session.user.email) + '.'
    };
  } finally {
    lock.releaseLock();
  }
}


function purchaseUpdateStatus_(p) {
  const session = requireAuthenticatedUser_(p, 'CORE_VIEW');
  const payload = parsePayload_(p.payload);

  const canManagePurchases =
    ['ADMIN', 'PROJECT_MANAGER', 'SITE_MANAGER', 'ADMINISTRATION'].includes(
      cleanKey_(session.user.role)
    ) ||
    session.permissions.includes('PURCHASE_MANAGE');

  if (!canManagePurchases) {
    throw new Error('No tienes permiso para tramitar pedidos.');
  }

  const requestId = cleanText_(payload.requestId);
  const status = cleanKey_(payload.status);
  const poNumber = cleanText_(payload.poNumber);
  const family = cleanText_(payload.family);
  const expectedDeliveryDate = cleanText_(payload.expectedDeliveryDate);

  const allowedStatuses = [
    'PENDIENTE_ADMINISTRACION',
    'EN_TRAMITACION',
    'PEDIDO_EMITIDO',
    'CONFIRMADO_PROVEEDOR',
    'CANCELADO'
  ];

  if (!requestId) {
    throw new Error('REQUEST_ID requerido.');
  }

  if (!allowedStatuses.includes(status)) {
    throw new Error('Estado no válido.');
  }

  if (
    ['PEDIDO_EMITIDO', 'CONFIRMADO_PROVEEDOR'].includes(status) &&
    !family
  ) {
    throw new Error(
      'La familia / imputación es obligatoria antes de emitir el pedido.'
    );
  }

  if (
    ['PEDIDO_EMITIDO', 'CONFIRMADO_PROVEEDOR'].includes(status) &&
    !poNumber
  ) {
    throw new Error(
      'El número de PO / Sage es obligatorio antes de emitir el pedido.'
    );
  }

  if (
    status === 'CONFIRMADO_PROVEEDOR' &&
    !expectedDeliveryDate
  ) {
    throw new Error(
      'La fecha prevista de entrega es obligatoria para confirmar el pedido con proveedor.'
    );
  }

  if (expectedDeliveryDate) validateBusinessDateSC3_(expectedDeliveryDate, 'La fecha prevista');

  const lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) throw new Error('Hay otra edición en curso. Vuelve a intentar el guardado.');
  try {
    ensurePurchaseSheet_();

    const sh = getSheet_(SHEETS.PURCHASE_REQUESTS);
    const data = sh.getDataRange().getDisplayValues();
    const headers = headerMap_(data[0]);

    let foundRow = 0;

    for (let i = 1; i < data.length; i++) {
      if (cleanText_(data[i][headers.REQUEST_ID]) === requestId) {
        foundRow = i + 1;
        break;
      }
    }

    if (!foundRow) {
      throw new Error('No existe la solicitud ' + requestId + '.');
    }

    const projectId =
      cleanKey_(
        sh
          .getRange(foundRow, headers.PROYECTO_ID + 1)
          .getDisplayValue()
      );

    requireProjectAccess_(session, projectId);

    const currentStatus = cleanKey_(
      sh.getRange(foundRow, headers.ESTADO + 1).getDisplayValue()
    );

    if (
      currentStatus !== 'PENDIENTE_ADMINISTRACION' &&
      status === 'PENDIENTE_ADMINISTRACION'
    ) {
      throw new Error('No se puede devolver a pendiente una solicitud que ya ha iniciado su tramitación.');
    }

    if (
      currentStatus === 'CONFIRMADO_PROVEEDOR' &&
      status !== 'CONFIRMADO_PROVEEDOR'
    ) {
      throw new Error(
        'El pedido ya está confirmado por proveedor. Puedes editar sus datos, pero no volver a tramitarlo.'
      );
    }

    const now = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || 'Europe/Madrid',
      'yyyy-MM-dd HH:mm:ss'
    );

    const existingProcessingBy = cleanEmail_(
      sh.getRange(foundRow, headers.TRAMITADO_POR + 1).getDisplayValue()
    );
    const markProcessing =
      !existingProcessingBy &&
      ['EN_TRAMITACION', 'PEDIDO_EMITIDO', 'CONFIRMADO_PROVEEDOR'].includes(status);

    const updates = {
      FAMILIA: family,
      PO_NUMERO: poNumber,
      FECHA_ENTREGA_PREVISTA: expectedDeliveryDate,
      FECHA_ACTUALIZACION: now
    };

    if (markProcessing) {
      updates.TRAMITADO_POR = session.user.email;
      updates.FECHA_INICIO_TRAMITACION = now;
    }

    updates.ESTADO = status;
    Object.keys(updates).forEach(header => {
      if (headers[header] === undefined) {
        throw new Error('Falta la columna ' + header + ' en SOLICITUDES_PEDIDO.');
      }
    });
    Object.keys(updates).forEach(header => {
      sh.getRange(foundRow, headers[header] + 1).setValue(updates[header]);
    });

    SpreadsheetApp.flush();

    const warehouseSync = status === 'CONFIRMADO_PROVEEDOR' ? {pending:true} : null;
    return {
      ok: true,
      warehouseSync: warehouseSync,
      message: 'Pedido actualizado correctamente.' + (warehouseSync ? ' Envío automático a Warehouse pendiente.' : ''),
      requestId: requestId,
      status: status,
      poNumber: poNumber,
      family: family,
      expectedDeliveryDate: expectedDeliveryDate
    };
  } finally {
    lock.releaseLock();
  }
}


function ensurePurchaseSheet_() {
  const ss = getDb_();
  let sh = ss.getSheetByName(SHEETS.PURCHASE_REQUESTS);

  if (!sh) {
    sh = ss.insertSheet(SHEETS.PURCHASE_REQUESTS);
    sh.getRange(1, 1, 1, PURCHASE_HEADERS.length)
      .setValues([PURCHASE_HEADERS])
      .setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.autoResizeColumns(1, PURCHASE_HEADERS.length);
    return sh;
  }

  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, PURCHASE_HEADERS.length)
      .setValues([PURCHASE_HEADERS])
      .setFontWeight('bold');
    sh.setFrozenRows(1);
    return sh;
  }

  let lastColumn = sh.getLastColumn();

  let currentHeaders = sh
    .getRange(1, 1, 1, lastColumn)
    .getDisplayValues()[0]
    .map(cleanKey_);

  PURCHASE_HEADERS.forEach(header => {
    const normalized = cleanKey_(header);

    if (currentHeaders.includes(normalized)) {
      return;
    }

    const nextColumn = lastColumn + 1;

    if (nextColumn > sh.getMaxColumns()) {
      sh.insertColumnAfter(sh.getMaxColumns());
    }

    sh.getRange(1, nextColumn).setValue(header);

    currentHeaders.push(normalized);
    lastColumn = nextColumn;
  });

  const headers = sh
    .getRange(1, 1, 1, sh.getLastColumn())
    .getDisplayValues()[0];

  const map = headerMap_(headers);

  if (
    map.FECHA_ENTREGA_PREVISTA !== undefined &&
    map.FECHA_ACTUALIZACION !== undefined &&
    sh.getLastRow() > 1
  ) {
    const deliveryRange = sh.getRange(
      2,
      map.FECHA_ENTREGA_PREVISTA + 1,
      sh.getLastRow() - 1,
      1
    );

    const updateRange = sh.getRange(
      2,
      map.FECHA_ACTUALIZACION + 1,
      sh.getLastRow() - 1,
      1
    );

    const deliveryValues = deliveryRange.getDisplayValues();
    const updateValues = updateRange.getDisplayValues();

    let changed = false;

    for (let i = 0; i < deliveryValues.length; i++) {
      const deliveryValue = cleanText_(deliveryValues[i][0]);
      const updateValue = cleanText_(updateValues[i][0]);

      const looksLikeTimestamp =
        /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/.test(deliveryValue);

      if (looksLikeTimestamp && !updateValue) {
        updateValues[i][0] = deliveryValue;
        deliveryValues[i][0] = '';
        changed = true;
      }
    }

    if (changed) {
      deliveryRange.setValues(deliveryValues);
      updateRange.setValues(updateValues);
    }
  }

  sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold');
  sh.setFrozenRows(1);

  return sh;
}


function migratePurchaseSchemaV064_() {
  const sh = ensurePurchaseSheet_();

  Logger.log(
    'Schema SOLICITUDES_PEDIDO correcto. Columnas: ' +
    sh.getRange(1, 1, 1, sh.getLastColumn())
      .getDisplayValues()[0]
      .join(' | ')
  );
}


function nextPurchaseRequestId_(projectId) {
  const rows = readTable_(SHEETS.PURCHASE_REQUESTS);

  let max = 0;

  rows.forEach(row => {
    const id = cleanText_(row.REQUEST_ID);
    const prefix = 'REQ-' + projectId + '-';

    if (!id.startsWith(prefix)) return;

    const n = Number(id.slice(prefix.length));

    if (Number.isFinite(n) && n > max) {
      max = n;
    }
  });

  return (
    'REQ-' +
    projectId +
    '-' +
    String(max + 1).padStart(4, '0')
  );
}



/* =========================================================
   DELIVERIES
   ========================================================= */

function deliveryList_(p) {
  const session = requireAuthenticatedUser_(p, 'DELIVERY_VIEW');
  const payload = parsePayload_(p.payload);
  const projectId = cleanKey_(payload.projectId);

  requireProjectAccess_(session, projectId);
  ensurePurchaseSheet_();
  ensureDeliveryHistorySheet_();
  ensureConstructionMilestonesSheet_();
  ensurePlanningSheet_('ENTREGA_HITOS', ['REQUEST_ID','PROYECTO_ID','HITOS_JSON','ACTUALIZADO_POR','FECHA_ACTUALIZACION']);
  ensurePlanningSheet_('PLAN_SUBCONTRATAS', ['PLAN_ID','PROYECTO_ID','SUBCONTRATA','ACTIVIDAD','INICIO','FIN','PERSONAL_PREVISTO','PERSONAL_REAL','ESTADO','HITOS_JSON','NOTAS','ACTIVO','ACTUALIZADO_POR','FECHA_ACTUALIZACION']);

  const milestones = readTable_(SHEETS.CONSTRUCTION_MILESTONES)
    .filter(row =>
      cleanKey_(row.PROYECTO_ID) === projectId &&
      cleanKey_(row.ACTIVO || 'SI') !== 'NO'
    )
    .map(row => ({
      milestoneId: cleanText_(row.HITO_ID),
      projectId: cleanKey_(row.PROYECTO_ID),
      title: cleanText_(row.TITULO),
      date: cleanText_(row.FECHA_HITO),
      type: cleanText_(row.TIPO),
      discipline: cleanText_(row.DISCIPLINA),
      notes: cleanText_(row.NOTAS)
    }))
    .sort((a, b) => (a.date || '').localeCompare(b.date || '') || a.title.localeCompare(b.title));

  ensureMechanicalSubmittalSheets_();
  const readinessMap = mechanicalReadinessMap_(projectId, milestones);
  milestones.forEach(m => {
    m.documentReadiness = readinessMap[m.milestoneId] || null;
  });

  const milestoneById = {};
  milestones.forEach(m => milestoneById[m.milestoneId] = m);

  const linkMap = {};
  readTable_('ENTREGA_HITOS').filter(r => cleanKey_(r.PROYECTO_ID) === projectId).forEach(r => {
    const ids = safeJsonParse_(r.HITOS_JSON, []);
    linkMap[cleanText_(r.REQUEST_ID)] = Array.isArray(ids) ? ids.map(cleanText_).filter(Boolean) : [];
  });
  const subcontractWorks = readTable_('PLAN_SUBCONTRATAS')
    .filter(r => cleanKey_(r.PROYECTO_ID) === projectId && cleanKey_(r.ACTIVO || 'SI') !== 'NO')
    .map(r => ({id:cleanText_(r.PLAN_ID),projectId:projectId,supplier:cleanText_(r.SUBCONTRATA),activity:cleanText_(r.ACTIVIDAD),start:cleanText_(r.INICIO),end:cleanText_(r.FIN),planned:Number(r.PERSONAL_PREVISTO)||0,actual:r.PERSONAL_REAL === '' ? null : Number(r.PERSONAL_REAL),status:cleanText_(r.ESTADO),milestoneIds:safeJsonParse_(r.HITOS_JSON, []),notes:cleanText_(r.NOTAS)}));

  const deliveries = readTable_(SHEETS.PURCHASE_REQUESTS)
    .filter(row =>
      cleanKey_(row.PROYECTO_ID) === projectId &&
      cleanKey_(row.ESTADO) !== 'CANCELADO'
    )
    .map(row => {
      const milestoneId = cleanText_(row.HITO_ID);
      const milestoneIds = Object.prototype.hasOwnProperty.call(linkMap, cleanText_(row.REQUEST_ID)) ? linkMap[cleanText_(row.REQUEST_ID)] : (milestoneId ? [milestoneId] : []);
      const milestone = milestoneById[milestoneIds[0]] || null;

      return {
        requestId: cleanText_(row.REQUEST_ID),
        projectId: cleanKey_(row.PROYECTO_ID),
        supplier: cleanText_(row.PROVEEDOR),
        family: cleanText_(row.FAMILIA),
        poNumber: cleanText_(row.PO_NUMERO),
        expectedDeliveryDate: cleanText_(row.FECHA_ENTREGA_PREVISTA),
        requiredDate: cleanText_(row.FECHA_REQUERIDA),
        destinationType: cleanText_(row.DESTINO_TIPO),
        destination: cleanText_(row.DESTINO),
        deliveryAddress: cleanText_(row.DIRECCION_ENTREGA),
        siteContact: cleanText_(row.CONTACTO_OBRA),
        materials: safeJsonParse_(row.MATERIALES_JSON, []),
        purchaseStatus: cleanKey_(row.ESTADO),
        milestoneIds: milestoneIds.filter(id => !!milestoneById[id]),
        milestoneId: milestone ? milestone.milestoneId : '',
        milestoneTitle: milestone ? milestone.title : '',
        milestoneDate: milestone ? milestone.date : ''
      };
    })
    .sort((a, b) => (a.expectedDeliveryDate || '9999-12-31').localeCompare(b.expectedDeliveryDate || '9999-12-31'));

  return {
    ok:true,
    projectId:projectId,
    deliveries:deliveries,
    subcontractWorks:subcontractWorks,
    milestones:milestones
  };
}


// Historial de seguimiento independiente del listado general: se consulta solo al abrir un pedido.
function ensureDeliveryCommentsSheet_() {
  const ss = getDb_();
  let sh = ss.getSheetByName(SHEETS.DELIVERY_COMMENTS);
  if (!sh) {
    const lock = LockService.getScriptLock();
    lock.waitLock(15000);
    try {
      sh = ss.getSheetByName(SHEETS.DELIVERY_COMMENTS);
      if (!sh) {
        sh = ss.insertSheet(SHEETS.DELIVERY_COMMENTS);
        sh.getRange(1, 1, 1, 6).setValues([[
          'COMENTARIO_ID','REQUEST_ID','PROYECTO_ID','COMENTARIO','AUTOR','FECHA_COMENTARIO'
        ]]).setFontWeight('bold');
        sh.setFrozenRows(1);
      }
    } finally { lock.releaseLock(); }
  }
  return sh;
}

function deliveryCommentRequest_(session, requestId) {
  if (!requestId) throw new Error('REQUEST_ID requerido.');
  ensurePurchaseSheet_();
  const sh = getSheet_(SHEETS.PURCHASE_REQUESTS);
  const lastRow = sh.getLastRow();
  if (lastRow < 2) throw new Error('No existe el pedido indicado.');
  const headers = headerMap_(sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0]);
  const matches = sh.getRange(2, headers.REQUEST_ID+1, lastRow-1, 1)
    .createTextFinder(requestId).matchEntireCell(true).findAll();
  if (!matches.length) throw new Error('No existe el pedido indicado.');
  const row = matches[0].getRow();
  const projectId = cleanKey_(sh.getRange(row, headers.PROYECTO_ID+1).getDisplayValue());
  requireProjectAccess_(session, projectId);
  return projectId;
}

function deliveryCommentsList_(p) {
  const session = requireAuthenticatedUser_(p, 'DELIVERY_VIEW');
  const payload = parsePayload_(p.payload);
  const requestId = cleanText_(payload.requestId);
  const projectId = deliveryCommentRequest_(session, requestId);
  const sh = ensureDeliveryCommentsSheet_();
  const lastRow = sh.getLastRow();
  if (lastRow < 2) return {ok:true,requestId:requestId,comments:[]};
  const matches = sh.getRange(2,2,lastRow-1,1)
    .createTextFinder(requestId).matchEntireCell(true).findAll();
  // Solo los 50 comentarios más recientes. Sin añadir el historial a deliveryList_.
  const rows = matches.map(r => r.getRow()).sort((a,b)=>b-a).slice(0,50);
  const first = rows.length ? Math.min.apply(null, rows) : 0;
  const last = rows.length ? Math.max.apply(null, rows) : 0;
  const values = rows.length ? sh.getRange(first,1,last-first+1,6).getDisplayValues() : [];
  const comments = rows.map(row => {
    const v = values[row-first];
    return {id:v[0],text:v[3],author:v[4],createdAt:v[5]};
  });
  return {ok:true,requestId:requestId,projectId:projectId,comments:comments,hasMore:matches.length>50};
}

function deliveryCommentAdd_(p) {
  const session = requireAuthenticatedUser_(p, 'DELIVERY_VIEW');
  const payload = parsePayload_(p.payload);
  const requestId = cleanText_(payload.requestId);
  const comment = cleanText_(payload.comment);
  if (!comment || comment.length>1500) throw new Error('Escribe un comentario de hasta 1500 caracteres.');
  const projectId = deliveryCommentRequest_(session, requestId);
  const sh = ensureDeliveryCommentsSheet_();
  const now = Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Europe/Madrid', 'yyyy-MM-dd HH:mm:ss');
  const id = 'COM-' + Utilities.getUuid().replace(/-/g,'').slice(0,12).toUpperCase();
  // Escritura puntual, sin recalcular el resto de entregas ni consultar hitos.
  sh.appendRow([id,requestId,projectId,comment,session.user.email,now]);
  return {ok:true,requestId:requestId,message:'Comentario añadido.',comment:{id:id,text:comment,author:session.user.email,createdAt:now}};
}


function deliveryUpdateDate_(p) {
  const session = requireAuthenticatedUser_(p, 'DELIVERY_VIEW');
  const payload = parsePayload_(p.payload);
  if (!['ADMIN','PROJECT_MANAGER','SITE_MANAGER'].includes(cleanKey_(session.user.role))) {
    throw new Error('No tienes permiso para modificar fechas de entrega.');
  }
  const requestId = cleanText_(payload.requestId);
  const newDate = cleanText_(payload.newDate);
  const reason = cleanText_(payload.reason);
  if (!requestId) throw new Error('REQUEST_ID requerido.');
  validateBusinessDateSC3_(newDate, 'La nueva fecha');
  if (!reason) throw new Error('Indica el motivo del cambio de fecha.');
  const lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw new Error('Hay otro cambio en curso. Espera y vuelve a intentarlo.');
  let result;
  try {
    ensurePurchaseSheet_();
    const sh = getSheet_(SHEETS.PURCHASE_REQUESTS);
    const data = sh.getDataRange().getDisplayValues();
    const headers = headerMap_(data[0] || []);
    deliveryDateHeadersSC4_(headers, ['REQUEST_ID','PROYECTO_ID','FECHA_ENTREGA_PREVISTA','FECHA_ACTUALIZACION']);
    const matches = data.map((r,i)=>i>0 && cleanText_(r[headers.REQUEST_ID])===requestId ? i+1 : 0).filter(Boolean);
    if (matches.length !== 1) throw new Error('La solicitud no existe o su identificador está duplicado.');
    const row = matches[0];
    const projectId = cleanKey_(sh.getRange(row,headers.PROYECTO_ID+1).getDisplayValue());
    requireProjectAccess_(session, projectId);
    let journal = deliveryDateJournalSC4_(false);
    const pending = journal ? deliveryDatePendingSC4_(journal,requestId) : [];
    if (pending.length > 1) throw new Error('Hay varios cambios pendientes para esta solicitud. Requiere conciliación.');
    let recovered = false;
    if (pending.length) {
      if (pending[0].op.projectId !== projectId) throw new Error('El proyecto de la operación pendiente ha cambiado. Requiere conciliación.');
      deliveryDateApplySC4_(sh,row,headers,journal,pending[0]);
      recovered = true;
    }
    const oldDate = deliveryDateCellSC4_(sh.getRange(row,headers.FECHA_ENTREGA_PREVISTA+1).getValue());
    if (oldDate !== newDate) {
      journal = journal || deliveryDateJournalSC4_(true);
      const op = {
        id:'DLV-SC4-'+Utilities.getUuid().replace(/-/g,''), requestId:requestId,
        projectId:projectId, oldDate:oldDate, newDate:newDate, reason:reason,
        changedBy:cleanEmail_(session.user.email),
        changedAt:Utilities.formatDate(new Date(),Session.getScriptTimeZone()||'Europe/Madrid','yyyy-MM-dd HH:mm:ss')
      };
      const json = JSON.stringify(op);
      journal.appendRow([op.id,json,deliveryDateHashSC4_(json),'PREPARED']);
      SpreadsheetApp.flush();
      // Volver a leer evita asumir la posición del append ante otros escritores.
      const saved = deliveryDatePendingSC4_(journal,requestId);
      if (saved.length!==1 || saved[0].op.id!==op.id) throw new Error('No se puede identificar la intención guardada. Reintenta para conciliar.');
      deliveryDateApplySC4_(sh,row,headers,journal,saved[0]);
    }
    result = {ok:true,requestId:requestId,oldDate:recovered && oldDate===newDate ? pending[0].op.oldDate : oldDate,newDate:newDate,recovered:recovered,
      message:recovered ? 'Cambio pendiente recuperado y fecha de entrega comprobada.' : oldDate===newDate ? 'La fecha indicada coincide con la actual.' : 'Fecha de entrega actualizada.'};
  } finally {
    lock.releaseLock();
  }
  result.message += ' Los pedidos confirmados se actualizan automáticamente en Warehouse.';
  return result;
}

// Diario de intención SC-A04. No contiene claves ni acredita entrega remota.
function deliveryDateHeadersSC4_(headers,required) {
  required.forEach(k=>{if (!Number.isInteger(headers[k]) || headers[k]<0) throw new Error('Falta la columna '+k+' para recuperar el cambio de entrega.');});
}
function deliveryDateCellSC4_(value) {
  return Object.prototype.toString.call(value)==='[object Date]'
    ? Utilities.formatDate(new Date(value),Session.getScriptTimeZone()||'Europe/Madrid','yyyy-MM-dd') : cleanText_(value);
}
function deliveryDateHashSC4_(text) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,text,Utilities.Charset.UTF_8)
    .map(b=>('0'+((b+256)%256).toString(16)).slice(-2)).join('');
}
function deliveryDateJournalSC4_(create) {
  const db = getDb_();
  const name = 'SC_DELIVERY_DATE_JOURNAL';
  let sh = db.getSheetByName(name);
  if (!sh && !create) return null;
  if (!sh) sh = db.insertSheet(name);
  if (sh.getLastRow()===0) sh.getRange(1,1,1,4).setValues([['CHANGE_ID','PAYLOAD_JSON','PAYLOAD_SHA256','STATE']]);
  const h = headerMap_(sh.getRange(1,1,1,Math.max(sh.getLastColumn(),4)).getDisplayValues()[0]);
  deliveryDateHeadersSC4_(h,['CHANGE_ID','PAYLOAD_JSON','PAYLOAD_SHA256','STATE']);
  // No adaptar silenciosamente un diario desplazado o con esquema distinto.
  if (h.CHANGE_ID!==0 || h.PAYLOAD_JSON!==1 || h.PAYLOAD_SHA256!==2 || h.STATE!==3) throw new Error('Esquema de diario incompatible; requiere conciliación.');
  return sh;
}
function deliveryDatePendingSC4_(journal,requestId) {
  const rows = journal.getDataRange().getValues();
  const out = [];
  for (let i=1;i<rows.length;i++) {
    const r=rows[i];
    if (r.every(v=>v==='' || v===null)) continue;
    const state = String(r[3]||'');
    if (state==='COMPLETE') continue;
    if (!['PREPARED','DATE_APPLIED'].includes(state)) throw new Error('Estado de diario no válido; requiere conciliación.');
    const json=String(r[1]||'');
    if (deliveryDateHashSC4_(json)!==String(r[2]||'')) throw new Error('El diario no supera la comprobación de integridad.');
    let op;
    try { op=JSON.parse(json); } catch(e) { throw new Error('El diario contiene una intención ilegible.'); }
    if (!op || typeof op!=='object' || Array.isArray(op) || !/^DLV-SC4-[a-f0-9]{32}$/i.test(op.id||'') || op.id!==r[0] ||
        !['requestId','projectId','newDate','reason','changedBy','changedAt'].every(k=>typeof op[k]==='string' && op[k].trim()) || typeof op.oldDate!=='string') {
      throw new Error('La intención del diario está incompleta o es incompatible.');
    }
    validateBusinessDateSC3_(op.newDate,'La fecha del diario');
    if (op.requestId===requestId) out.push({op:op,row:i+1,state:state});
  }
  return out;
}
function deliveryDateApplySC4_(sh,row,h,journal,entry) {
  const op = entry.op;
  const current = deliveryDateCellSC4_(sh.getRange(row,h.FECHA_ENTREGA_PREVISTA+1).getValue());
  if ((entry.state==='DATE_APPLIED' && current!==op.newDate) || (current!==op.oldDate && current!==op.newDate)) {
    throw new Error('La fecha cambió fuera de la operación pendiente. Requiere conciliación; no se sobrescribe.');
  }
  const history = ensureDeliveryHistorySheet_();
  const values = history.getDataRange().getDisplayValues();
  const hh = headerMap_(values[0]||[]);
  const fields = ['CHANGE_ID','REQUEST_ID','PROYECTO_ID','FECHA_ANTERIOR','FECHA_NUEVA','MOTIVO','MODIFICADO_POR','FECHA_CAMBIO'];
  deliveryDateHeadersSC4_(hh,fields);
  const expected = [op.id,op.requestId,op.projectId,op.oldDate,op.newDate,op.reason,op.changedBy,op.changedAt];
  const found = values.slice(1).filter(r=>cleanText_(r[hh.CHANGE_ID])===op.id);
  if (found.length>1 || (found.length===1 && fields.some((k,i)=>String(found[0][hh[k]]||'')!==expected[i]))) {
    throw new Error('El histórico contiene un identificador duplicado o datos distintos. Requiere conciliación.');
  }
  if (entry.state==='PREPARED') {
    sh.getRange(row,h.FECHA_ENTREGA_PREVISTA+1).setValue(op.newDate);
    sh.getRange(row,h.FECHA_ACTUALIZACION+1).setValue(op.changedAt);
    SpreadsheetApp.flush();
    journal.getRange(entry.row,4).setValue('DATE_APPLIED');
    SpreadsheetApp.flush();
  }
  if (!found.length) {
    const width=history.getLastColumn();
    const record=new Array(width).fill('');
    fields.forEach((k,i)=>{record[hh[k]]=/^=/.test(expected[i]) ? "'"+expected[i] : expected[i];});
    const target=history.getRange(history.getLastRow()+1,1,1,width);
    target.setNumberFormat('@');
    target.setValues([record]);
    SpreadsheetApp.flush();
  }
  journal.getRange(entry.row,4).setValue('COMPLETE');
  SpreadsheetApp.flush();
}


function ensurePlanningSheet_(name, headers) {
  const ss = getDb_();
  let sh = ss.getSheetByName(name);
  if (!sh) sh = ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.getRange(1,1,1,headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  return sh;
}

function planningNow_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone() || 'Europe/Madrid', 'yyyy-MM-dd HH:mm:ss');
}

function planningMilestoneIds_(projectId, ids) {
  if (!Array.isArray(ids) || ids.length > 60) throw new Error('Selección de hitos no válida.');
  const unique = [...new Set(ids.map(cleanText_).filter(Boolean))];
  if (unique.length) {
    const valid = new Set(readTable_(SHEETS.CONSTRUCTION_MILESTONES)
      .filter(r => cleanKey_(r.PROYECTO_ID) === projectId && cleanKey_(r.ACTIVO || 'SI') !== 'NO')
      .map(r => cleanText_(r.HITO_ID)));
    if (unique.some(id => !valid.has(id))) throw new Error('Algún hito no pertenece al proyecto.');
  }
  return unique;
}

function deliveryLinkMilestone_(p) {
  const session = requireAuthenticatedUser_(p, 'DELIVERY_VIEW');
  if (!['ADMIN','PROJECT_MANAGER','SITE_MANAGER'].includes(cleanKey_(session.user.role))) throw new Error('Sin permiso para asociar hitos.');
  const payload = parsePayload_(p.payload);
  const requestId = cleanText_(payload.requestId);
  if (!requestId) throw new Error('REQUEST_ID requerido.');
  ensurePurchaseSheet_();
  ensureConstructionMilestonesSheet_();
  const purchase = readTable_(SHEETS.PURCHASE_REQUESTS).find(r => cleanText_(r.REQUEST_ID) === requestId);
  if (!purchase) throw new Error('Pedido no encontrado.');
  const projectId = cleanKey_(purchase.PROYECTO_ID);
  requireProjectAccess_(session, projectId);
  const ids = planningMilestoneIds_(projectId, Array.isArray(payload.milestoneIds) ? payload.milestoneIds : (payload.milestoneId ? [payload.milestoneId] : []));
  const sh = ensurePlanningSheet_('ENTREGA_HITOS', ['REQUEST_ID','PROYECTO_ID','HITOS_JSON','ACTUALIZADO_POR','FECHA_ACTUALIZACION']);
  const data = sh.getDataRange().getDisplayValues();
  const header = headerMap_(data[0]);
  const row = data.findIndex((r,i) => i > 0 && cleanText_(r[header.REQUEST_ID]) === requestId);
  const values = [requestId,projectId,JSON.stringify(ids),session.user.email,planningNow_()];
  if (row >= 0) sh.getRange(row+1,1,1,values.length).setValues([values]);
  else sh.appendRow(values);
  return {ok:true,requestId:requestId,message:'Hitos asociados actualizados.'};
}

function subcontractWorkSave_(p) {
  const session = requireAuthenticatedUser_(p, 'DELIVERY_VIEW');
  if (!['ADMIN','PROJECT_MANAGER','SITE_MANAGER'].includes(cleanKey_(session.user.role))) throw new Error('Sin permiso para planificar subcontratas.');
  const v = parsePayload_(p.payload), projectId = cleanKey_(v.projectId);
  requireProjectAccess_(session,projectId);
  if (!cleanText_(v.supplier) || !cleanText_(v.activity)) throw new Error('Indica subcontrata y actividad.');
  validateBusinessDateSC3_(v.start, 'La fecha de inicio');
  if (v.end) validateBusinessDateSC3_(v.end, 'La fecha de fin');
  if (v.end && v.end < v.start) throw new Error('Fecha de fin anterior al inicio.');
  const planned = Number(v.planned);
  if (!Number.isInteger(planned) || planned < 1 || planned > 10000) throw new Error('Personal previsto no válido.');
  const actual = v.actual === '' || v.actual === null || v.actual === undefined ? '' : Number(v.actual);
  if (actual !== '' && (!Number.isInteger(actual) || actual < 0 || actual > 10000)) throw new Error('Personal real no válido.');
  ensureConstructionMilestonesSheet_();
  const ids = planningMilestoneIds_(projectId,v.milestoneIds || []);
  const sh = ensurePlanningSheet_('PLAN_SUBCONTRATAS', ['PLAN_ID','PROYECTO_ID','SUBCONTRATA','ACTIVIDAD','INICIO','FIN','PERSONAL_PREVISTO','PERSONAL_REAL','ESTADO','HITOS_JSON','NOTAS','ACTIVO','ACTUALIZADO_POR','FECHA_ACTUALIZACION']);
  const data = sh.getDataRange().getDisplayValues(), hdr = headerMap_(data[0]);
  const existing = cleanText_(v.id);
  const index = existing ? data.findIndex((r,i) => i>0 && cleanText_(r[hdr.PLAN_ID])===existing && cleanKey_(r[hdr.PROYECTO_ID])===projectId) : -1;
  if (existing && index < 0) throw new Error('Planificación no encontrada.');
  const id = existing || 'SUB-' + Utilities.getUuid().replace(/-/g,'').slice(0,12).toUpperCase();
  const values = [id,projectId,cleanText_(v.supplier).slice(0,180),cleanText_(v.activity).slice(0,300),v.start,cleanText_(v.end),planned,actual,cleanText_(v.status || 'PLANIFICADO'),JSON.stringify(ids),cleanText_(v.notes).slice(0,2000),'SI',session.user.email,planningNow_()];
  if (index>=0) sh.getRange(index+1,1,1,values.length).setValues([values]); else sh.appendRow(values);
  return {ok:true,message:'Planificación de subcontrata guardada.',id:id};
}

function subcontractWorkDelete_(p) {
  const session = requireAuthenticatedUser_(p,'DELIVERY_VIEW');
  if (!['ADMIN','PROJECT_MANAGER','SITE_MANAGER'].includes(cleanKey_(session.user.role))) throw new Error('Sin permiso.');
  const v = parsePayload_(p.payload), projectId = cleanKey_(v.projectId);
  requireProjectAccess_(session,projectId);
  const sh = ensurePlanningSheet_('PLAN_SUBCONTRATAS', ['PLAN_ID','PROYECTO_ID','SUBCONTRATA','ACTIVIDAD','INICIO','FIN','PERSONAL_PREVISTO','PERSONAL_REAL','ESTADO','HITOS_JSON','NOTAS','ACTIVO','ACTUALIZADO_POR','FECHA_ACTUALIZACION']);
  const data = sh.getDataRange().getDisplayValues(), hdr = headerMap_(data[0]);
  const index = data.findIndex((r,i) => i>0 && cleanText_(r[hdr.PLAN_ID])===cleanText_(v.id) && cleanKey_(r[hdr.PROYECTO_ID])===projectId);
  if (index<0) throw new Error('Planificación no encontrada.');
  sh.getRange(index+1,hdr.ACTIVO+1).setValue('NO');
  return {ok:true,message:'Planificación desactivada.'};
}


function constructionMilestoneSave_(p) {
  const session = requireAuthenticatedUser_(p, 'DELIVERY_VIEW');
  const payload = parsePayload_(p.payload);

  if (!['ADMIN','PROJECT_MANAGER','SITE_MANAGER'].includes(cleanKey_(session.user.role))) {
    throw new Error('No tienes permiso para gestionar hitos constructivos.');
  }

  const projectId = cleanKey_(payload.projectId);
  const milestoneId = cleanText_(payload.milestoneId);
  const title = cleanText_(payload.title);
  const date = cleanText_(payload.date);
  const type = cleanText_(payload.type) || 'CONSTRUCTIVO';
  const discipline = cleanText_(payload.discipline);
  const notes = cleanText_(payload.notes);

  requireProjectAccess_(session, projectId);

  if (!title) throw new Error('Indica el nombre del hito.');
  validateBusinessDateSC3_(date, 'La fecha del hito');

  const sh = ensureConstructionMilestonesSheet_();
  const data = sh.getDataRange().getDisplayValues();
  const headers = headerMap_(data[0]);

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  if (milestoneId) {
    let rowNumber = 0;
    for (let i=1; i<data.length; i++) {
      if (cleanText_(data[i][headers.HITO_ID]) === milestoneId) {
        rowNumber = i + 1;
        break;
      }
    }
    if (!rowNumber) throw new Error('No existe el hito indicado.');

    const storedProject = cleanKey_(sh.getRange(rowNumber, headers.PROYECTO_ID+1).getDisplayValue());
    requireProjectAccess_(session, storedProject);
    if (storedProject !== projectId) throw new Error('El hito no pertenece al proyecto indicado.');

    const updates = {
      TITULO:title,
      FECHA_HITO:date,
      TIPO:type,
      DISCIPLINA:discipline,
      NOTAS:notes,
      ACTIVO:'SI',
      ACTUALIZADO_POR:session.user.email,
      FECHA_ACTUALIZACION:now
    };

    Object.keys(updates).forEach(header => {
      sh.getRange(rowNumber, headers[header]+1).setValue(updates[header]);
    });

    SpreadsheetApp.flush();
    return {ok:true,message:'Hito constructivo actualizado.',milestoneId:milestoneId};
  }

  const newId = 'HITO-' + projectId + '-' +
    Utilities.getUuid().replace(/-/g,'').slice(0,8).toUpperCase();

  sh.appendRow([
    newId,
    projectId,
    title,
    date,
    type,
    discipline,
    notes,
    'SI',
    session.user.email,
    now,
    session.user.email,
    now
  ]);

  SpreadsheetApp.flush();
  return {ok:true,message:'Hito constructivo creado.',milestoneId:newId};
}


function constructionMilestoneDelete_(p) {
  const session = requireAuthenticatedUser_(p, 'DELIVERY_VIEW');
  const payload = parsePayload_(p.payload);

  if (!['ADMIN','PROJECT_MANAGER','SITE_MANAGER'].includes(cleanKey_(session.user.role))) {
    throw new Error('No tienes permiso para eliminar hitos constructivos.');
  }

  const projectId = cleanKey_(payload.projectId);
  const milestoneId = cleanText_(payload.milestoneId);

  requireProjectAccess_(session, projectId);
  if (!milestoneId) throw new Error('HITO_ID requerido.');

  const sh = ensureConstructionMilestonesSheet_();
  const data = sh.getDataRange().getDisplayValues();
  const headers = headerMap_(data[0]);

  let rowNumber = 0;
  for (let i=1; i<data.length; i++) {
    if (
      cleanText_(data[i][headers.HITO_ID]) === milestoneId &&
      cleanKey_(data[i][headers.PROYECTO_ID]) === projectId
    ) {
      rowNumber = i + 1;
      break;
    }
  }
  if (!rowNumber) throw new Error('No existe el hito indicado.');

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  sh.getRange(rowNumber, headers.ACTIVO+1).setValue('NO');
  sh.getRange(rowNumber, headers.ACTUALIZADO_POR+1).setValue(session.user.email);
  sh.getRange(rowNumber, headers.FECHA_ACTUALIZACION+1).setValue(now);

  // Desvincula las entregas que apunten a este hito.
  ensurePurchaseSheet_();
  const purchaseSh = getSheet_(SHEETS.PURCHASE_REQUESTS);
  const purchaseData = purchaseSh.getDataRange().getDisplayValues();
  const purchaseHeaders = headerMap_(purchaseData[0]);

  for (let i=1; i<purchaseData.length; i++) {
    if (
      cleanKey_(purchaseData[i][purchaseHeaders.PROYECTO_ID]) === projectId &&
      cleanText_(purchaseData[i][purchaseHeaders.HITO_ID]) === milestoneId
    ) {
      purchaseSh.getRange(i+1, purchaseHeaders.HITO_ID+1).setValue('');
    }
  }

  SpreadsheetApp.flush();
  return {ok:true,message:'Hito eliminado y entregas desvinculadas.',milestoneId:milestoneId};
}


function ensureConstructionMilestonesSheet_() {
  const ss = getDb_();
  const headers = [
    'HITO_ID','PROYECTO_ID','TITULO','FECHA_HITO','TIPO','DISCIPLINA',
    'NOTAS','ACTIVO','CREADO_POR','FECHA_CREACION','ACTUALIZADO_POR','FECHA_ACTUALIZACION'
  ];

  let sh = ss.getSheetByName(SHEETS.CONSTRUCTION_MILESTONES);

  if (!sh) {
    sh = ss.insertSheet(SHEETS.CONSTRUCTION_MILESTONES);
    sh.getRange(1,1,1,headers.length)
      .setValues([headers])
      .setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.autoResizeColumns(1,headers.length);
    return sh;
  }

  if (sh.getLastRow() === 0) {
    sh.getRange(1,1,1,headers.length)
      .setValues([headers])
      .setFontWeight('bold');
    sh.setFrozenRows(1);
    return sh;
  }

  const currentHeaders = sh.getRange(1,1,1,sh.getLastColumn())
    .getDisplayValues()[0]
    .map(cleanKey_);

  headers.forEach(header => {
    if (currentHeaders.includes(cleanKey_(header))) return;
    sh.insertColumnAfter(sh.getLastColumn());
    sh.getRange(1,sh.getLastColumn()).setValue(header);
    currentHeaders.push(cleanKey_(header));
  });

  sh.getRange(1,1,1,sh.getLastColumn()).setFontWeight('bold');
  sh.setFrozenRows(1);
  return sh;
}


function ensureDeliveryHistorySheet_() {
  const ss = getDb_();
  const headers = [
    'CHANGE_ID','REQUEST_ID','PROYECTO_ID','FECHA_ANTERIOR',
    'FECHA_NUEVA','MOTIVO','MODIFICADO_POR','FECHA_CAMBIO'
  ];

  let sh = ss.getSheetByName(SHEETS.DELIVERY_HISTORY);

  if (!sh) {
    sh = ss.insertSheet(SHEETS.DELIVERY_HISTORY);
    sh.getRange(1,1,1,headers.length)
      .setValues([headers])
      .setFontWeight('bold');
    sh.setFrozenRows(1);
  }

  return sh;
}


function appendDeliveryHistory_(entry) {
  const sh = ensureDeliveryHistorySheet_();
  const changeId = 'DLV-' + Utilities.getUuid().replace(/-/g,'').slice(0,12).toUpperCase();

  sh.appendRow([
    changeId,
    entry.requestId,
    entry.projectId,
    entry.oldDate,
    entry.newDate,
    entry.reason,
    entry.changedBy,
    entry.changedAt
  ]);
}




/* =========================================================
   CONTROL HORARIO / ENCARGADOS BRIDGE
   ========================================================= */

function controlHorarioApiCall_(action, data) {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty('CONTROL_HORARIO_API_URL');
  const apiKey = props.getProperty('CONTROL_HORARIO_API_KEY');

  if (!url) throw new Error('Falta CONTROL_HORARIO_API_URL en propiedades del script.');
  if (!apiKey) throw new Error('Falta CONTROL_HORARIO_API_KEY en propiedades del script.');

  const response = UrlFetchApp.fetch(url, {
    method:'post',
    payload:{
      channel:'SITE_CONTROL',
      apiKey:apiKey,
      action:action,
      data:JSON.stringify(data || {})
    },
    muteHttpExceptions:true,
    followRedirects:true
  });

  const text = response.getContentText();
  let body;
  try {
    body = JSON.parse(text);
  } catch (err) {
    throw new Error('Control Horario no devolvió JSON válido. Revisa que el backend v1.2.1 esté desplegado.');
  }

  if (response.getResponseCode() < 200 || response.getResponseCode() >= 300) {
    throw new Error('Control Horario API HTTP ' + response.getResponseCode() + '.');
  }
  if (!body || !body.ok) throw new Error(body && body.message ? body.message : 'Error de Control Horario.');
  return body;
}


function workControlAccess_(p) {
  const session = requireAuthenticatedUser_(p, 'SITE_VIEW');
  const projects = getUserProjects_(session.user.email, session.user.role);

  if (!projects.length) {
    throw new Error('No tienes proyectos asignados para Control de trabajos.');
  }

  // ADMIN ve todo Control Horario, incluso ubicaciones auxiliares como AWB/ACB.
  // Un responsable con más de un proyecto se considera encargado general
  // y también recibe el ámbito completo. Un encargado de un solo proyecto
  // queda estrictamente limitado a ese proyecto.
  const globalScope =
    cleanKey_(session.user.role) === 'ADMIN' ||
    projects.length > 1;

  const allowedProjects = globalScope
    ? ['*']
    : projects.map(project => cleanKey_(project.id));

  return {
    session:session,
    projects:projects,
    allowedProjects:allowedProjects,
    globalScope:globalScope
  };
}


function workControlBaseData_(access, extra) {
  return Object.assign({
    actorEmail:access.session.user.email,
    allowedProjects:access.allowedProjects
  }, extra || {});
}


function workControlValidateProjectSelection_(selected, allowedProjects) {
  selected = cleanKey_(selected || 'ALL');

  if (selected === 'ALL') return 'ALL';
  if (allowedProjects.includes('*')) return selected;

  if (!allowedProjects.includes(selected)) {
    throw new Error('No tienes acceso al proyecto ' + selected + '.');
  }

  return selected;
}


function workControlBootstrap_(p) {
  const access = workControlAccess_(p);
  const payload = parsePayload_(p.payload);

  const selected = workControlValidateProjectSelection_(
    payload.project || payload.projectId || 'ALL',
    access.allowedProjects
  );

  const remote = controlHorarioApiCall_('workBootstrap', workControlBaseData_(access, {
    project:selected,
    month:cleanText_(payload.month),
    date:cleanText_(payload.date)
  }));

  return {
    ok:true,
    projects:Array.isArray(remote.scopeProjects) && remote.scopeProjects.length
      ? remote.scopeProjects.map(id => ({id:id, name:id, campus:''}))
      : access.projects,
    selectedProject:selected,
    manager:remote.manager || {},
    month:remote.month || {days:[]},
    monthParts:Array.isArray(remote.monthParts) ? remote.monthParts : [],
    monthIncidents:Array.isArray(remote.monthIncidents) ? remote.monthIncidents : [],
    presence:Array.isArray(remote.presence) ? remote.presence : []
  };
}


function workControlMonth_(p) {
  const access = workControlAccess_(p);
  const payload = parsePayload_(p.payload);

  const selected = workControlValidateProjectSelection_(payload.project, access.allowedProjects);
  const remote = controlHorarioApiCall_('workMonth', workControlBaseData_(access, {
    project:selected,
    month:cleanText_(payload.month)
  }));

  return {
    ok:true,
    month:remote.month,
    days:remote.days || [],
    parts:Array.isArray(remote.parts) ? remote.parts : [],
    incidents:Array.isArray(remote.incidents) ? remote.incidents : [],
    scopeProjects:Array.isArray(remote.scopeProjects) ? remote.scopeProjects : []
  };
}


function workControlDay_(p) {
  const access = workControlAccess_(p);
  const payload = parsePayload_(p.payload);

  const selected = workControlValidateProjectSelection_(payload.project, access.allowedProjects);
  const remote = controlHorarioApiCall_('workDay', workControlBaseData_(access, {
    project:selected,
    date:cleanText_(payload.date)
  }));

  return {
    ok:true,
    date:remote.date,
    parts:remote.parts || [],
    incidents:remote.incidents || []
  };
}


function workControlPresence_(p) {
  const access = workControlAccess_(p);
  const payload = parsePayload_(p.payload);

  const selected = workControlValidateProjectSelection_(payload.project, access.allowedProjects);
  const remote = controlHorarioApiCall_('workPresence', workControlBaseData_(access, {
    project:selected
  }));

  return {
    ok:true,
    generatedAt:remote.generatedAt,
    presence:remote.presence || []
  };
}


function workControlUpdate_(p) {
  const access = workControlAccess_(p);
  const payload = parsePayload_(p.payload);

  const remote = controlHorarioApiCall_('workUpdate', workControlBaseData_(access, {
    rowNumber:Number(payload.rowNumber),
    status:cleanKey_(payload.status),
    observation:cleanText_(payload.observation)
  }));

  return Object.assign({ok:true}, remote);
}


function workControlBulkValidate_(p) {
  const access = workControlAccess_(p);
  const payload = parsePayload_(p.payload);

  const rows = Array.isArray(payload.rowNumbers)
    ? payload.rowNumbers.map(Number).filter(Number.isInteger)
    : [];

  const remote = controlHorarioApiCall_('workBulkValidate', workControlBaseData_(access, {
    rowNumbers:rows
  }));

  return Object.assign({ok:true}, remote);
}


function workControlIncidentUpdate_(p) {
  const access = workControlAccess_(p);
  const payload = parsePayload_(p.payload);

  const remote = controlHorarioApiCall_('incidentUpdate', workControlBaseData_(access, {
    incidentRowNumber:Number(payload.incidentRowNumber),
    incidentStatus:cleanKey_(payload.incidentStatus),
    incidentResolution:cleanText_(payload.incidentResolution)
  }));

  return Object.assign({ok:true}, remote);
}


function workControlIncidentCorrect_(p) {
  const access = workControlAccess_(p);
  const payload = parsePayload_(p.payload);

  const remote = controlHorarioApiCall_('incidentCorrect', workControlBaseData_(access, {
    incidentRowNumber:Number(payload.incidentRowNumber),
    correctionBlockId:cleanText_(payload.correctionBlockId),
    correctionProject:cleanKey_(payload.correctionProject),
    correctionEntryTime:cleanText_(payload.correctionEntryTime),
    correctionExitTime:cleanText_(payload.correctionExitTime)
  }));

  return Object.assign({ok:true}, remote);
}


function workControlIncidentDiscard_(p) {
  const access = workControlAccess_(p);
  const payload = parsePayload_(p.payload);

  const remote = controlHorarioApiCall_('incidentDiscard', workControlBaseData_(access, {
    incidentRowNumber:Number(payload.incidentRowNumber)
  }));

  return Object.assign({ok:true}, remote);
}


function equipmentLocationsGlobal_(p) {
  const session = requireAuthenticatedUser_(p, 'EQUIPMENT_VIEW');

  const remote = controlHorarioApiCall_('equipmentLocationsGlobal', {
    actorEmail:session.user.email,
    // La API exige una lista no vacía, aunque maquinaria no se filtra.
    allowedProjects:getUserProjects_(session.user.email, session.user.role).map(project => cleanKey_(project.id))
  });

  return {
    ok:true,
    configured:remote.configured !== false,
    generatedAt:remote.generatedAt || Date.now(),
    message:remote.message || '',
    locations:Array.isArray(remote.locations) ? remote.locations : []
  };
}


/* =========================================================
   WAREHOUSE MULTI-ALMACÉN
   ========================================================= */

function setupWarehouseCore_() {
  const ss = getDb_();

  ensureNamedSheet_(ss, SHEETS.WAREHOUSES, [
    'ALMACEN_ID',
    'NOMBRE',
    'CAMPUS',
    'DISCIPLINA',
    'ACTIVO'
  ]);

  ensureNamedSheet_(ss, SHEETS.USER_WAREHOUSE, [
    'EMAIL',
    'ALMACEN_ID',
    'ROL_ALMACEN',
    'ACTIVO'
  ]);

  ensureNamedSheet_(ss, SHEETS.WAREHOUSE_ZONES, [
    'ALMACEN_ID',
    'ZONA_ID',
    'NOMBRE',
    'TIPO',
    'ACTIVO'
  ]);

  ensureNamedSheet_(ss, SHEETS.MATERIALS, [
    'REFERENCIA',
    'DESCRIPCION',
    'CATEGORIA',
    'PROVEEDOR_HABITUAL',
    'ACTIVO'
  ]);

  ensureNamedSheet_(ss, SHEETS.WAREHOUSE_STOCK, [
    'ALMACEN_ID',
    'ZONA_ID',
    'REFERENCIA',
    'CANTIDAD',
    'UNIDAD',
    'LOTE_ID',
    'ESTADO',
    'FECHA_ACTUALIZACION'
  ]);

  ensureNamedSheet_(ss, SHEETS.MATERIAL_REQUESTS, [
    'SOLICITUD_ID',
    'PROYECTO_ID',
    'ALMACEN_ID',
    'REFERENCIA',
    'DESCRIPCION',
    'CANTIDAD',
    'SOLICITADO_POR',
    'FECHA_SOLICITUD',
    'ESTADO',
    'OBSERVACIONES'
  ]);

  SpreadsheetApp.flush();
}


function ensureNamedSheet_(ss, name, headers) {
  let sh = ss.getSheetByName(name);

  if (!sh) {
    sh = ss.insertSheet(name);
  }

  if (sh.getLastRow() === 0) {
    sh.getRange(1, 1, 1, headers.length)
      .setValues([headers])
      .setFontWeight('bold');
    sh.setFrozenRows(1);
    return sh;
  }

  const current = sh
    .getRange(1, 1, 1, sh.getLastColumn())
    .getDisplayValues()[0]
    .map(cleanKey_);

  let lastColumn = sh.getLastColumn();

  headers.forEach(header => {
    const key = cleanKey_(header);

    if (current.includes(key)) return;

    lastColumn += 1;

    if (lastColumn > sh.getMaxColumns()) {
      sh.insertColumnAfter(sh.getMaxColumns());
    }

    sh.getRange(1, lastColumn).setValue(header);
    current.push(key);
  });

  sh.getRange(1, 1, 1, sh.getLastColumn()).setFontWeight('bold');
  sh.setFrozenRows(1);

  return sh;
}


function getUserWarehouses_(email, globalRole) {
  setupWarehouseCore_();

  const warehouses = readTable_(SHEETS.WAREHOUSES)
    .filter(row =>
      cleanKey_(row.ALMACEN_ID) &&
      isYes_(row.ACTIVO)
    )
    .map(row => ({
      id: cleanKey_(row.ALMACEN_ID),
      name: cleanText_(row.NOMBRE),
      campus: cleanText_(row.CAMPUS),
      discipline: cleanKey_(row.DISCIPLINA)
    }));

  if (cleanKey_(globalRole) === 'ADMIN') {
    return warehouses.map(w => ({
      ...w,
      warehouseRole: 'ADMIN'
    }));
  }

  const assignments = readTable_(SHEETS.USER_WAREHOUSE);
  const byId = {};

  warehouses.forEach(w => {
    byId[w.id] = w;
  });

  const result = [];

  assignments.forEach(row => {
    if (cleanEmail_(row.EMAIL) !== cleanEmail_(email)) return;
    if (!isYes_(row.ACTIVO)) return;

    const warehouseId = cleanKey_(row.ALMACEN_ID);
    const warehouse = byId[warehouseId];

    if (!warehouse) return;

    result.push({
      ...warehouse,
      warehouseRole: cleanKey_(row.ROL_ALMACEN) || 'VIEWER'
    });
  });

  return result;
}


function warehouseApiCall_(action, data) {
  const props = PropertiesService.getScriptProperties();
  const url = props.getProperty('WAREHOUSE_API_URL');
  const apiKey = props.getProperty('WAREHOUSE_API_KEY');

  if (!url) throw new Error('Falta WAREHOUSE_API_URL en las propiedades del script.');
  if (!apiKey) throw new Error('Falta WAREHOUSE_API_KEY en las propiedades del script.');

  const response = UrlFetchApp.fetch(url, {
    method: 'post',
    payload: {
      channel: 'SITE_CONTROL',
      apiKey: apiKey,
      action: action,
      data: JSON.stringify(data || {})
    },
    muteHttpExceptions: true,
    followRedirects: true
  });

  const text = response.getContentText();

  let body;
  try {
    body = JSON.parse(text);
  } catch (_) {
    throw new Error(
      'Warehouse no devolvió JSON válido. Comprueba que el backend Warehouse v1.1 esté desplegado.'
    );
  }

  if (response.getResponseCode() < 200 || response.getResponseCode() >= 300) {
    throw new Error('Warehouse API HTTP ' + response.getResponseCode());
  }

  if (!body || !body.ok) {
    throw new Error(body?.message || 'Error de comunicación con Warehouse.');
  }

  return body.result || {};
}



// Correlación y errores del módulo Warehouse. Conserva autenticación en cada acción.
function warehouseModuleReply_(p, handler, type){
  let context={};
  try{
    const data=parsePayload_(p.payload);
    context={projectId:cleanKey_(data.projectId),warehouseId:cleanKey_(data.warehouseId),
      queryId:cleanText_(data.queryId),clientRequestId:cleanText_(data.clientRequestId)};
    const result=handler(p);
    return postMessageHtml_(Object.assign({},result,context),type);
  }catch(err){
    return postMessageHtml_(Object.assign({ok:false,message:String(err&&err.message||err)},context),type);
  }
}

function warehouseBootstrap_(p) {
  const session = requireAuthenticatedUser_(p, 'WAREHOUSE_VIEW');
  const payload = parsePayload_(p.payload);
  const projectId = cleanKey_(payload.projectId);

  requireProjectAccess_(session, projectId);

  const remote = warehouseApiCall_('bootstrap', {
    projectId: projectId
  });

  return {
    ok: true,
    warehouses: Array.isArray(remote.warehouses) ? remote.warehouses : [],
    zones: Array.isArray(remote.zones) ? remote.zones : [],
    permissions: {
      canReceive: false,
      canConfigure: false,
      canRequest: session.permissions.includes('WAREHOUSE_REQUEST'),
      canViewStock: true
    }
  };
}


function warehouseStockList_(p) {
  const session = requireAuthenticatedUser_(p, 'WAREHOUSE_VIEW');
  const payload = parsePayload_(p.payload);

  const projectId = cleanKey_(payload.projectId);
  const warehouseId = cleanKey_(payload.warehouseId);

  requireProjectAccess_(session, projectId);

  const remote = warehouseApiCall_('stock', {
    projectId: projectId,
    warehouseId: warehouseId
  });

  return {
    ok: true,
    warehouseId: warehouseId,
    stock: Array.isArray(remote.stock) ? remote.stock : []
  };
}


function warehouseRequestCreate_(p) {
  const session = requireAuthenticatedUser_(p, 'WAREHOUSE_REQUEST');
  const payload = parsePayload_(p.payload);

  const projectId = cleanKey_(payload.projectId);
  const warehouseId = cleanKey_(payload.warehouseId);

  requireProjectAccess_(session, projectId);
  const clientRequestId=cleanText_(payload.clientRequestId);
  if(!/^[a-zA-Z0-9_-]{8,100}$/.test(clientRequestId))throw new Error('Falta el identificador estable de la solicitud. Actualiza Site Control.');

  const remote = warehouseApiCall_('createRequest', {
    clientRequestId: clientRequestId,
    projectId: projectId,
    warehouseId: warehouseId,
    reference: cleanText_(payload.reference),
    description: cleanText_(payload.description),
    quantity: cleanText_(payload.quantity),
    notes: cleanText_(payload.notes),
    requestedBy: session.user.email
  });

  return {
    ok: true,
    message: remote.message || 'Solicitud de material enviada al almacén.',
    duplicate: remote.duplicate === true,
    requestId: remote.requestId
  };
}


function warehouseRequestList_(p) {
  const session = requireAuthenticatedUser_(p, 'WAREHOUSE_VIEW');
  const payload = parsePayload_(p.payload);

  const projectId = cleanKey_(payload.projectId);

  requireProjectAccess_(session, projectId);

  const remote = warehouseApiCall_('requests', {
    projectId: projectId
  });

  return {
    ok: true,
    requests: Array.isArray(remote.requests) ? remote.requests : []
  };
}


function warehouseZoneCreate_(p) {
  requireAuthenticatedUser_(p, 'WAREHOUSE_VIEW');

  return {
    ok: false,
    message: 'Las zonas se configuran únicamente desde LEVITEC Warehouse.'
  };
}



/* =========================================================
   MECHANICAL · SUBMITTALS INDIVIDUALES / READINESS POR HITO
   ========================================================= */

function ensureMechanicalSubmittalSheets_() {
  const props = PropertiesService.getScriptProperties();
  const setupKey = 'MECHANICAL_SUBMITTAL_SETUP_V11';
  const ss = getDb_();

  // En operación normal no repetimos migración + seed en cada click.
  if (props.getProperty(setupKey) === 'DONE') {
    return;
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (props.getProperty(setupKey) === 'DONE') return;

    ensureSheetHeaders_(ss, SHEETS.MECHANICAL_SUBMITTALS, [
      'SUBMITTAL_ID','PROYECTO_ID','SUBPAQUETE','TRACKER_NUM',
      'TECHNICAL_NUM','TITULO','ESTADO','REVISION','RESPONSABLE',
      'FECHA_PLANIFICADA','FECHA_PREVISTA_APROBACION','FUENTE',
      'OBSERVACIONES','ACTIVO','CREADO_POR','FECHA_CREACION',
      'ACTUALIZADO_POR','FECHA_ACTUALIZACION'
    ]);

    ensureSheetHeaders_(ss, SHEETS.MILESTONE_SUBMITTALS, [
      'LINK_ID','PROYECTO_ID','HITO_ID','SUBMITTAL_ID',
      'ACTIVO','CREADO_POR','FECHA_CREACION',
      'ACTUALIZADO_POR','FECHA_ACTUALIZACION'
    ]);

    migrateLegacyMilestoneSubmittalSheet_();
    seedZaz091MechanicalSubmittals_();
    seedZaz081MechanicalSubmittals_();
    ensureFokSheets_();

    props.setProperty(setupKey, 'DONE');
  } finally {
    lock.releaseLock();
  }
}


function ensureSheetHeaders_(ss, sheetName, headers) {
  let sh = ss.getSheetByName(sheetName);

  if (!sh) {
    sh = ss.insertSheet(sheetName);
  }

  if (sh.getLastRow() === 0) {
    sh.getRange(1,1,1,headers.length).setValues([headers]).setFontWeight('bold');
    sh.setFrozenRows(1);
    sh.autoResizeColumns(1,headers.length);
    SpreadsheetApp.flush();
    return sh;
  }

  const lastColumn = Math.max(sh.getLastColumn(), 1);
  const currentRaw = sh.getRange(1,1,1,lastColumn).getDisplayValues()[0];
  const current = currentRaw.map(cleanKey_);
  const missing = headers.filter(header => !current.includes(cleanKey_(header)));

  if (missing.length) {
    // Escribe las nuevas cabeceras de una vez. Esto es más robusto que
    // insertColumnAfter() repetido sobre hojas antiguas con esquemas previos.
    const startColumn = sh.getLastColumn() + 1;

    if (startColumn + missing.length - 1 > sh.getMaxColumns()) {
      sh.insertColumnsAfter(
        sh.getMaxColumns(),
        startColumn + missing.length - 1 - sh.getMaxColumns()
      );
    }

    sh.getRange(1,startColumn,1,missing.length).setValues([missing]);
  }

  sh.getRange(1,1,1,Math.max(sh.getLastColumn(),headers.length)).setFontWeight('bold');
  sh.setFrozenRows(1);
  SpreadsheetApp.flush();

  // Verificación explícita para evitar continuar con un esquema incompleto.
  const finalHeaders = sh
    .getRange(1,1,1,sh.getLastColumn())
    .getDisplayValues()[0]
    .map(cleanKey_);

  headers.forEach(header => {
    if (!finalHeaders.includes(cleanKey_(header))) {
      throw new Error(
        'No se ha podido crear la columna ' + header + ' en ' + sheetName + '.'
      );
    }
  });

  return sh;
}


function migrateLegacyMilestoneSubmittalSheet_() {
  const sh = getSheet_(SHEETS.MILESTONE_SUBMITTALS);

  const requiredHeaders = [
    'LINK_ID','PROYECTO_ID','HITO_ID','SUBMITTAL_ID',
    'ACTIVO','CREADO_POR','FECHA_CREACION',
    'ACTUALIZADO_POR','FECHA_ACTUALIZACION'
  ];

  ensureSheetHeaders_(getDb_(), SHEETS.MILESTONE_SUBMITTALS, requiredHeaders);

  if (sh.getLastRow() < 2) return;

  const data = sh.getDataRange().getDisplayValues();
  const h = headerMap_(data[0]);

  // Las asociaciones antiguas eran a PAQUETE_ID. No se convierten
  // automáticamente a un submittal individual porque no existe una
  // equivalencia 1:1 segura. Se conservan en la hoja, pero se desactivan
  // para que no interfieran con el nuevo modelo.
  if (h.PAQUETE_ID === undefined) return;

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  for (let i=1;i<data.length;i++) {
    const oldPackageId = cleanText_(data[i][h.PAQUETE_ID]);
    const submittalId =
      h.SUBMITTAL_ID !== undefined
        ? cleanText_(data[i][h.SUBMITTAL_ID])
        : '';

    if (!oldPackageId || submittalId) continue;

    sh.getRange(i+1, h.ACTIVO+1).setValue('NO');

    if (h.ACTUALIZADO_POR !== undefined) {
      sh.getRange(i+1, h.ACTUALIZADO_POR+1).setValue('MIGRATION_v1.4.2');
    }

    if (h.FECHA_ACTUALIZACION !== undefined) {
      sh.getRange(i+1, h.FECHA_ACTUALIZACION+1).setValue(now);
    }
  }

  SpreadsheetApp.flush();
}


function mechanicalCanEdit_(session) {
  return ['ADMIN','PROJECT_MANAGER','SITE_MANAGER','ENGINEER']
    .includes(cleanKey_(session.user.role));
}


function mechanicalStatusRank_(status) {
  const ranks = {
    'REJECTED':0,
    'PENDING':1,
    'D':1,
    'SUBMITTED':2,
    'C':3,
    'B':4,
    'A':5
  };
  const key = cleanKey_(status);
  return ranks[key] !== undefined ? ranks[key] : 0;
}


function mechanicalIsApproved_(status) {
  return cleanKey_(status) === 'A';
}


function isoDateDays_(iso) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cleanText_(iso))) return null;
  const parts = iso.split('-').map(Number);
  return Math.floor(Date.UTC(parts[0],parts[1]-1,parts[2]) / 86400000);
}


function todayIso_() {
  return Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd'
  );
}


function seedZaz091MechanicalSubmittals_() {
    const sh = getSheet_(SHEETS.MECHANICAL_SUBMITTALS);
    const data = sh.getDataRange().getDisplayValues();
    const headers = headerMap_(data[0]);

    const existingTechnical = new Set();
    const existingTracker = new Set();

    for (let i=1;i<data.length;i++) {
      if (cleanKey_(data[i][headers.PROYECTO_ID]) !== 'ZAZ091') continue;

      const technical = cleanKey_(data[i][headers.TECHNICAL_NUM]);
      const tracker = cleanKey_(data[i][headers.TRACKER_NUM]);

      if (technical) existingTechnical.add(technical);
      if (tracker) existingTracker.add(tracker);
    }

    const rows = [{"trackerNumber":"0001.01","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.01","subpackage":"Industrial Water System","title":"Distribution Pumps","status":"A","revision":"4","plannedDate":"2026-05-18","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.02","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.02","subpackage":"Industrial Water System","title":"External Water Storage Tanks and accesories including ladder","status":"B","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0001.03","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.03","subpackage":"Industrial Water System","title":"Water Meters","status":"A","revision":"1","plannedDate":"2026-06-10","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.04","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.04","subpackage":"Industrial Water System","title":"Safety Valves","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0001.05","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.05","subpackage":"Industrial Water System","title":"Isolation Valves","status":"A","revision":"1","plannedDate":"2026-07-13","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.06","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.06","subpackage":"Industrial Water System","title":"Nonreturen Valves","status":"A","revision":"0","plannedDate":"2026-08-25","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.07","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.07","subpackage":"Industrial Water System","title":"Pressure Gauges","status":"A","revision":"0","plannedDate":"2026-07-23","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.08","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.08","subpackage":"Industrial Water System","title":"Expansion Vessels","status":"A","revision":"0","plannedDate":"2026-08-25","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.09","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.09","subpackage":"Industrial Water System","title":"Water oxidation equipment","status":"B","revision":"2","plannedDate":"2026-08-25","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0001.10","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.10","subpackage":"Industrial Water System","title":"Water Hammer Arrestors","status":"A","revision":"2","plannedDate":"2026-05-19","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.11","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0001.11","subpackage":"Industrial Water System","title":"Insulation HDPE pipes IW Room","status":"A","revision":"1","plannedDate":"2026-06-29","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.12","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0001.12-R","subpackage":"Industrial Water System","title":"Motorized modulating valve","status":"B","revision":"2","plannedDate":"2026-08-25","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0001.13","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0001.13","subpackage":"Industrial Water System","title":"Commissioning Valves","status":"A","revision":"2","plannedDate":"2026-06-09","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.14","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0001.14","subpackage":"Industrial Water System","title":"IW Pipework Pressure Test Method Statement","status":"PENDING","revision":"","plannedDate":"2026-12-31","reviewedBy":"","notes":""},{"trackerNumber":"0001.15","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0001.15","subpackage":"Industrial Water System","title":"Industrial Water Flushing Method Satement","status":"PENDING","revision":"","plannedDate":"2026-12-31","reviewedBy":"","notes":""},{"trackerNumber":"0001.16","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0001.16","subpackage":"Industrial Water System","title":"IW Tanks Cleaning Method Statement","status":"PENDING","revision":"","plannedDate":"2026-12-31","reviewedBy":"","notes":""},{"trackerNumber":"0001.17","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0001.17","subpackage":"Industrial Water System","title":"Method Statement. HYDRAULIC TAB ZAZ071","status":"PENDING","revision":"","plannedDate":"2026-12-31","reviewedBy":"","notes":""},{"trackerNumber":"0001.18","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0001.18","subpackage":"Industrial Water System","title":"IW Tanks Hydrostatic Test Method Statement","status":"PENDING","revision":"","plannedDate":"2026-12-31","reviewedBy":"","notes":""},{"trackerNumber":"0001.19","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0001.19","subpackage":"Industrial Water System","title":"Instrumentation","status":"PENDING","revision":"","plannedDate":"2026-10-30","reviewedBy":"","notes":""},{"trackerNumber":"0001.20","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0001.20","subpackage":"Industrial Water System","title":"Motorized valve","status":"A","revision":"0","plannedDate":"2026-09-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.01","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.01","subpackage":"Pipework","title":"Drains and grids","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0002.02","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.02","subpackage":"Pipework","title":"Interior manholes and covers","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0002.03","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.03","subpackage":"Pipework","title":"Linear drains","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0002.04","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.04","subpackage":"Pipework","title":"Soils & Waste water layout","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0002.05","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.05","subpackage":"Pipework","title":"Industrial, rainwater & sewage pipes","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0002.06","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.06","subpackage":"Pipework","title":"Copper Pipework","status":"A","revision":"0","plannedDate":"2026-08-20","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.07","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.07","subpackage":"Pipework","title":"Coolfit PE 4.0 for HW System","status":"A","revision":"0","plannedDate":"2026-05-19","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.08","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.08","subpackage":"Pipework","title":"HDPE Pipework for Drainage System","status":"A","revision":"1","plannedDate":"2026-08-20","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.09","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.09","subpackage":"Pipework","title":"Pipework/Ductwork Labelling","status":"A","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.10","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.10","subpackage":"Pipework","title":"Valves Labelling_ROMP1-12","status":"PENDING","revision":"","plannedDate":"2026-09-30","reviewedBy":"","notes":""},{"trackerNumber":"0002.11","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.11","subpackage":"Pipework","title":"Water Hammer Arrestors","status":"A","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.12","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.12","subpackage":"Pipework","title":"PPR for Domestic Water","status":"A","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.13","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.13","subpackage":"Pipework","title":"HDPE Pipework IW Room","status":"A","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.14","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.14","subpackage":"Pipework","title":"Penny valves","status":"A","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.15","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.15","subpackage":"Pipework","title":"Underground Fire Main Piping \n","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0002.16","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.16","subpackage":"Pipework","title":"IW Room - Working Drawings","status":"PENDING","revision":"","plannedDate":"2026-09-30","reviewedBy":"","notes":""},{"trackerNumber":"0002.17","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.17","subpackage":"Pipework","title":"IW Pipework Supports","status":"C","revision":"0","plannedDate":"2026-09-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0002.18","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0002.18","subpackage":"Pipework","title":"BMS Reference Pipe & Valves","status":"B","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0003.01","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0003.01","subpackage":"Diesel Fuel System","title":"Seamless Pipe for Fuel Oil System","status":"SUBMITTED","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0003.02","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0003.02","subpackage":"Diesel Fuel System","title":"Diesel System Ball Valve","status":"A","revision":"0","plannedDate":"2026-06-12","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0003.03","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0003.03","subpackage":"Diesel Fuel System","title":"Diesel System Connection Hose_ROMP1-12","status":"A","revision":"1","plannedDate":"2026-09-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0003.04","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0003.04","subpackage":"Diesel Fuel System","title":"Mechanical Diesel Fuel System","status":"C","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0003.05","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0003.05","subpackage":"Diesel Fuel System","title":"Automation Diesel Fuel System","status":"PENDING","revision":"","plannedDate":"2026-08-30","reviewedBy":"","notes":""},{"trackerNumber":"0003.06","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0003.06","subpackage":"Diesel Fuel System","title":"Diesel Pressure Test Method Statement","status":"PENDING","revision":"","plannedDate":"2026-08-30","reviewedBy":"","notes":""},{"trackerNumber":"0003.07","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0003.07","subpackage":"Diesel Fuel System","title":"Diesel Pipe Flushing Method Statement","status":"PENDING","revision":"","plannedDate":"2026-08-30","reviewedBy":"","notes":""},{"trackerNumber":"0004.01","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.1","subpackage":"Fire Suppression System","title":"Sprinkler Piping","status":"SUBMITTED","revision":"0","plannedDate":"2026-09-11","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.02","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.2","subpackage":"Fire Suppression System","title":"Fire Protection Installation Sprinklers","status":"SUBMITTED","revision":"0","plannedDate":"2026-10-05","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.03","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.3","subpackage":"Fire Suppression System","title":"Fire Protection test and Drain Valves","status":"SUBMITTED","revision":"0","plannedDate":"2026-09-11","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.04","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.4","subpackage":"Fire Suppression System","title":"Fire Extinguisher","status":"SUBMITTED","revision":"0","plannedDate":"2026-09-11","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.05","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.5","subpackage":"Fire Suppression System","title":"Sprinkler Fitting","status":"SUBMITTED","revision":"0","plannedDate":"2026-09-11","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.06","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.6","subpackage":"Fire Suppression System","title":"","status":"PENDING","revision":"","plannedDate":"2026-09-11","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.07","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.7","subpackage":"Fire Suppression System","title":"Sprinklers Fittings Accesories","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.08","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.8","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp01","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.09","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.9","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp02","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.10","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.10","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp03","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.11","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.11","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp04","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.12","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.12","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp05","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.13","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.13","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp06","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.14","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.14","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp07","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.15","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.15","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp08","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.16","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.16","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp09","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.17","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.17","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp10","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.18","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.18","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp11","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.19","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.19","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Romp12","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.20","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.20","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System Office","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.21","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.21","subpackage":"Fire Suppression System","title":"Hydaulic calculations por Sprinklers System IW Plant","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.22","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.22","subpackage":"Fire Suppression System","title":"Pressure Switch","status":"SUBMITTED","revision":"0","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.23","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.23","subpackage":"Fire Suppression System","title":"Fire Pipework Support","status":"SUBMITTED","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.24","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.24","subpackage":"Fire Suppression System","title":"Threaded fittings:Romp1-12","status":"A","revision":"0","plannedDate":"2026-09-11","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0004.25","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.25","subpackage":"Fire Suppression System","title":"Alarm valve pre-action System","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.26","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.26","subpackage":"Fire Suppression System","title":"Sprinkler Nitrogen Generator","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.27","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.27","subpackage":"Fire Suppression System","title":"ZAZ101-FIC-XX-XX-DR-F-0006_ Mechanical General Services Fire Fighting Schematic","status":"PENDING","revision":"","plannedDate":"2026-10-23","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.28","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.28","subpackage":"Fire Suppression System","title":"Fire Protection shut-off Valves","status":"SUBMITTED","revision":"0","plannedDate":"2026-10-23","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.29","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.29","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Access Control Building","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.30","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.30","subpackage":"Fire Suppression System","title":"Sprinklers System Layout","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.31","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.31","subpackage":"Fire Suppression System","title":"Iron structure to main fire pipe supporter","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.32","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.32","subpackage":"Fire Suppression System","title":"Pump House & Water tanks Layout","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.33","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.33","subpackage":"Fire Suppression System","title":"Fire Pumps","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.34","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.34","subpackage":"Fire Suppression System","title":"Fire Water Tanks","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.35","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.35","subpackage":"Fire Suppression System","title":"Isolation & Trace Heating pipes","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.36","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.36","subpackage":"Fire Suppression System","title":"Sprinkler Control Valve","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0004.37","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0004.37","subpackage":"Fire Suppression System","title":"Sprinkler room layout","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":""},{"trackerNumber":"0005.01","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.01","subpackage":"Ductwork System","title":"Helicoidal Ducts & insulation","status":"PENDING","revision":"","plannedDate":"2026-08-30","reviewedBy":"","notes":""},{"trackerNumber":"0005.02","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.02","subpackage":"Ductwork System","title":"Pressure relief dampers","status":"B","revision":"0","plannedDate":"2026-08-15","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0005.03","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.03","subpackage":"Ductwork System","title":"Motorized Dampers","status":"C","revision":"0","plannedDate":"2026-08-15","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0005.04","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.04","subpackage":"Ductwork System","title":"Motorized Dampers Actuators","status":"A","revision":"1","plannedDate":"2026-08-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.05","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.05","subpackage":"Ductwork System","title":"Electrical room heat recovery units (HRU)","status":"A","revision":"1","plannedDate":"2026-04-29","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.06","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.06","subpackage":"Ductwork System","title":"External Weather louver","status":"A","revision":"0","plannedDate":"2026-08-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.07","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.07","subpackage":"Ductwork System","title":"CRAC Units","status":"A","revision":"0","plannedDate":"2026-04-22","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.08","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.08","subpackage":"Ductwork System","title":"Air Volume Flow Controller","status":"C","revision":"0","plannedDate":"2026-05-21","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0005.09","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.09","subpackage":"Ductwork System","title":"Rectangular Fibre Glass Rigid Ductwork","status":"SUBMITTED","revision":"0","plannedDate":"2026-07-14","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0005.10","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.10","subpackage":"Ductwork System","title":"TAB Roomp 01","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.11","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.11","subpackage":"Ductwork System","title":"TAB Roomp 02","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.12","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.12","subpackage":"Ductwork System","title":"TAB Roomp 03","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.13","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.13","subpackage":"Ductwork System","title":"TAB Roomp 04","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.14","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.14","subpackage":"Ductwork System","title":"TAB Roomp 05","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.15","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.15","subpackage":"Ductwork System","title":"TAB Roomp 06","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.16","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.16","subpackage":"Ductwork System","title":"TAB Roomp 07","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.17","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.17","subpackage":"Ductwork System","title":"TAB Roomp 08","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.18","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.18","subpackage":"Ductwork System","title":"TAB Roomp 09","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.19","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.19","subpackage":"Ductwork System","title":"TAB Roomp 10","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.20","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.20","subpackage":"Ductwork System","title":"TAB Roomp 11","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.21","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.21","subpackage":"Ductwork System","title":"TAB Roomp 12","status":"PENDING","revision":"","plannedDate":"2027-02-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.22","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.22","subpackage":"Ductwork System","title":"Ductwork access doors","status":"PENDING","revision":"","plannedDate":"2026-08-30","reviewedBy":"","notes":""},{"trackerNumber":"0005.23","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.23","subpackage":"Ductwork System","title":"Office working drawings","status":"PENDING","revision":"","plannedDate":"2026-09-10","reviewedBy":"","notes":""},{"trackerNumber":"0005.24","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.24","subpackage":"Ductwork System","title":"TAB PLAN","status":"PENDING","revision":"","plannedDate":"2026-08-30","reviewedBy":"","notes":""},{"trackerNumber":"0005.25","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0005.25","subpackage":"Ductwork System","title":"TAB PLAN Office area","status":"PENDING","revision":"","plannedDate":"2026-08-30","reviewedBy":"","notes":""},{"trackerNumber":"0005.26","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0005.26","subpackage":"Ductwork System","title":"External HRU Grilles","status":"A","revision":"0","plannedDate":"2026-08-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.27","technicalNumber":"ZAZ091-CAF-10-XX-SU-M-0005.27","subpackage":"Ductwork System","title":"Electrical room HRU supportation","status":"C","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0006.01","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.01","subpackage":"Admin Area","title":"Air Handling Unit","status":"A","revision":"1","plannedDate":"2026-05-21","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.02","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.02","subpackage":"Admin Area","title":"DX Air Conditioning Units","status":"A","revision":"1","plannedDate":"2026-06-22","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.03","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.03","subpackage":"Admin Area","title":"VRF Air Conditioning system","status":"A","revision":"1","plannedDate":"2026-06-17","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0006.04","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.04","subpackage":"Admin Area","title":"Potable Water Pumps","status":"B","revision":"2","plannedDate":"2026-07-15","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0006.05","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.05","subpackage":"Admin Area","title":"Potable Water Storage Tank","status":"B","revision":"2","plannedDate":"2026-07-16","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0006.06","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.06","subpackage":"Admin Area","title":"Potable Water Storage Water Treatment System","status":"A","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.07","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.07","subpackage":"Admin Area","title":"Domestic hot water calorifier","status":"B","revision":"3","plannedDate":"2026-05-22","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0006.08","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.08","subpackage":"Admin Area","title":"Toilets in Office Area","status":"PENDING","revision":"","plannedDate":"2026-09-30","reviewedBy":"","notes":""},{"trackerNumber":"0006.09","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.09","subpackage":"Admin Area","title":"Fire Dampers ","status":"A","revision":"1","plannedDate":"2026-07-16","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.10","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.10","subpackage":"Admin Area","title":"Diffusion in Office Area","status":"PENDING","revision":"","plannedDate":"2026-09-15","reviewedBy":"","notes":""},{"trackerNumber":"0006.11","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.11","subpackage":"Admin Area","title":"Extractor","status":"A","revision":"1","plannedDate":"2026-05-19","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.12","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.12","subpackage":"Admin Area","title":"VRF Support frame","status":"A","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.13","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.13","subpackage":"Admin Area","title":"Domestic Water Meter","status":"A","revision":"0","plannedDate":"2026-08-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.14","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.14","subpackage":"Admin Area","title":"Shut-Off Dampers","status":"C","revision":"0","plannedDate":"2026-07-20","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0006.15","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0006.15","subpackage":"Admin Area","title":"Pressure Reducing Valve","status":"A","revision":"0","plannedDate":"2026-05-20","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0007.01","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0007.01","subpackage":"MV Rooms","title":"MV Rooms - DX Air Conditioning Units","status":"C","revision":"3","plannedDate":"2026-06-15","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0008.01","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0008.01","subpackage":"Materials","title":"EXTERIOR MANHOLE COVER","status":"D","revision":"0","plannedDate":"2026-04-21","reviewedBy":"ARRUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0008.02","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0008.02","subpackage":"Materials","title":"","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"","notes":""},{"trackerNumber":"0008.03","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0008.03","subpackage":"Materials","title":"","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"","notes":""},{"trackerNumber":"0008.04","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0008.04","subpackage":"Materials","title":"","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"","notes":""},{"trackerNumber":"0008.05","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0008.05","subpackage":"Materials","title":"","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"","notes":""},{"trackerNumber":"0008.06","technicalNumber":"ZAZ091-CAF-10-01-SU-M-0008.06","subpackage":"Materials","title":"","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"","notes":""}];

    const pending = rows.filter(item => {
      const technical = cleanKey_(item.technicalNumber);
      const tracker = cleanKey_(item.trackerNumber);

      if (technical && existingTechnical.has(technical)) return false;
      if (tracker && existingTracker.has(tracker)) return false;
      return true;
    });

    if (!pending.length) return;

    const now = Utilities.formatDate(
      new Date(),
      Session.getScriptTimeZone() || 'Europe/Madrid',
      'yyyy-MM-dd HH:mm:ss'
    );

    const headerRow = sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0];

    const matrix = pending.map((item, index) => {
      const record = {
        SUBMITTAL_ID:'M-SUB-ZAZ091-' +
          Utilities.getUuid().replace(/-/g,'').slice(0,10).toUpperCase(),
        PROYECTO_ID:'ZAZ091',
        SUBPAQUETE:cleanText_(item.subpackage),
        TRACKER_NUM:cleanText_(item.trackerNumber),
        TECHNICAL_NUM:cleanText_(item.technicalNumber),
        TITULO:cleanText_(item.title),
        ESTADO:cleanKey_(item.status || 'PENDING'),
        REVISION:cleanText_(item.revision),
        RESPONSABLE:cleanText_(item.reviewedBy),
        FECHA_PLANIFICADA:cleanText_(item.plannedDate),
        FECHA_PREVISTA_APROBACION:'',
        FUENTE:'ZAZ091_Project_Submittal_Tracker_Rev01.xlsx',
        OBSERVACIONES:cleanText_(item.notes),
        ACTIVO:'SI',
        CREADO_POR:'IMPORT_TRACKER',
        FECHA_CREACION:now,
        ACTUALIZADO_POR:'IMPORT_TRACKER',
        FECHA_ACTUALIZACION:now
      };

      return headerRow.map(header => (record[cleanKey_(header)] !== undefined ? record[cleanKey_(header)] : ''));
    });

    sh.getRange(
      sh.getLastRow() + 1,
      1,
      matrix.length,
      headerRow.length
    ).setValues(matrix);

  SpreadsheetApp.flush();
}

function seedZaz081MechanicalSubmittals_() {
  const sh = getSheet_(SHEETS.MECHANICAL_SUBMITTALS);
  const data = sh.getDataRange().getDisplayValues();
  const headers = headerMap_(data[0]);

  const existingTechnical = new Set();
  const existingTracker = new Set();

  for (let i=1;i<data.length;i++) {
    if (cleanKey_(data[i][headers.PROYECTO_ID]) !== 'ZAZ081') continue;

    const technical = cleanKey_(data[i][headers.TECHNICAL_NUM]);
    const tracker = cleanKey_(data[i][headers.TRACKER_NUM]);

    if (technical) existingTechnical.add(technical);
    if (tracker) existingTracker.add(tracker);
  }

  const rows = [{"trackerNumber":"0001.01","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.01","subpackage":"Industrial Water System","title":"Distribution pumps - IW","status":"A","revision":"2","plannedDate":"2026-05-18","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.02","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.02","subpackage":"Industrial Water System","title":"External Water Storage Tanks and accesories including ladder","status":"B","revision":"1","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0001.03","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.03","subpackage":"Industrial Water System","title":"Water Meters","status":"A","revision":"2","plannedDate":"2026-06-04","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0001.04","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.04","subpackage":"Industrial Water System","title":"Safety valves","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0001.05","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.05","subpackage":"Industrial Water System","title":"Isolation Valves","status":"A","revision":"2","plannedDate":"2026-06-16","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.06","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.06","subpackage":"Industrial Water System","title":"Non Return Valves","status":"A","revision":"2","plannedDate":"2026-06-11","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.07","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.07","subpackage":"Industrial Water System","title":"Pressure Gauges","status":"A","revision":"2","plannedDate":"2026-06-16","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.08","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.08","subpackage":"Industrial Water System","title":"Expansion Vessels","status":"A","revision":"1","plannedDate":"2026-06-16","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.09","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.09","subpackage":"Industrial Water System","title":"Water oxidation equipment","status":"A","revision":"1","plannedDate":"2026-06-16","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.10","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.10","subpackage":"Industrial Water System","title":"Water Hammer Arrestors","status":"A","revision":"2","plannedDate":"2026-05-19","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.11","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.11","subpackage":"Industrial Water System","title":"Insulation HDPE pipes IW Room","status":"A","revision":"1","plannedDate":"2026-06-29","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.12","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.12","subpackage":"Industrial Water System","title":"Motorized modulating valve","status":"A","revision":"0","plannedDate":"2026-07-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.13","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.13","subpackage":"Industrial Water System","title":"Commissioning Valves","status":"A","revision":"2","plannedDate":"2026-06-09","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0001.14","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.14","subpackage":"Industrial Water System","title":"IW Pipework Pressure Test Method Statement","status":"PENDING","revision":"","plannedDate":"2026-09-30","reviewedBy":"","notes":""},{"trackerNumber":"0001.15","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.15","subpackage":"Industrial Water System","title":"Industrial Water Flushing Method Satement","status":"PENDING","revision":"","plannedDate":"2026-09-30","reviewedBy":"","notes":""},{"trackerNumber":"0001.16","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0001.16","subpackage":"Industrial Water System","title":"IW Tanks Cleaning Method Statement","status":"PENDING","revision":"","plannedDate":"2026-09-30","reviewedBy":"","notes":""},{"trackerNumber":"0002.06","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.06","subpackage":"Pipework","title":"Copper Pipework","status":"A","revision":"2","plannedDate":"2026-05-29","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.07","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.07","subpackage":"Pipework","title":"Coolfit PE 4.0 for HW System","status":"A","revision":"0","plannedDate":"2026-05-19","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.08","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.08","subpackage":"Pipework","title":"HDPE Pipework for Drainage System","status":"A","revision":"1","plannedDate":"2026-06-19","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.09","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.09","subpackage":"Pipework","title":"Pipework/Ductwork Labelling","status":"A","revision":"2","plannedDate":"2026-07-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.10","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.10","subpackage":"Pipework","title":"Valves Labelling_ROMP1-12","status":"PENDING","revision":"","plannedDate":"2026-09-30","reviewedBy":"","notes":""},{"trackerNumber":"0002.11","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.11","subpackage":"Pipework","title":"Water Storage P&Id diagram","status":"A","revision":"1","plannedDate":"2026-06-25","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.12","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.12","subpackage":"Pipework","title":"PPR for Domestic Water","status":"A","revision":"1","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.13","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.13","subpackage":"Pipework","title":"HDPE Pipework IW Room","status":"A","revision":"1","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.14","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.14","subpackage":"Pipework","title":"Penny valves","status":"A","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0002.15","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.15","subpackage":"Pipework","title":"Underground Fire Main Piping","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0002.16","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.16","subpackage":"Pipework","title":"IW Room - Working Drawings","status":"PENDING","revision":"","plannedDate":"2026-07-30","reviewedBy":"","notes":""},{"trackerNumber":"0002.17","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.17","subpackage":"Pipework","title":"IW Pipework Supports","status":"C","revision":"0","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0002.18","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0002.18","subpackage":"Pipework","title":"BMS Reference Pipe & Valves","status":"B","revision":"1","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0003.01","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0003.01","subpackage":"Diesel Fuel System","title":"Seamless Pipe for Fuel Oil System","status":"A","revision":"1","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0003.02","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0003.02","subpackage":"Diesel Fuel System","title":"Diesel System Ball Valve","status":"A","revision":"0","plannedDate":"2026-06-12","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0003.03","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0003.03","subpackage":"Diesel Fuel System","title":"Diesel System Connection Hose_ROMP1-12","status":"A","revision":"1","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0003.04","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0003.04","subpackage":"Diesel Fuel System","title":"Mechanical Diesel Fuel System","status":"A","revision":"1","plannedDate":"2026-06-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0003.05","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0003.05","subpackage":"Diesel Fuel System","title":"Automation Diesel Fuel System","status":"B","revision":"0","plannedDate":"2026-06-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0003.07","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0003.07","subpackage":"Diesel Fuel System","title":"Diesel Pipe Flushing Method Statement","status":"PENDING","revision":"","plannedDate":"2026-09-30","reviewedBy":"","notes":""},{"trackerNumber":"0004.01","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.01","subpackage":"Fire Suppression System","title":"Sprinkler Piping","status":"A","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0004.02","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.02","subpackage":"Fire Suppression System","title":"Fire Protection Installation Sprinklers","status":"SUBMITTED","revision":"0","plannedDate":"2026-10-02","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.03","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.03","subpackage":"Fire Suppression System","title":"Fire Protection test and Drain Valves","status":"A","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0004.04","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.04","subpackage":"Fire Suppression System","title":"Fire Extinguisher","status":"A","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0004.05","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.05","subpackage":"Fire Suppression System","title":"Sprinkler Fitting","status":"A","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0004.06","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.06","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp01-Zone 02","status":"D","revision":"","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.07","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.07","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp02-Zone 08","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.08","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.08","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp03-Zone 03","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.09","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.09","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp04-Zone 04","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.10","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.10","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp05-Zone 05","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.11","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.11","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp06-Zone 06","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.12","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.12","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp07- Zone 07","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.13","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.13","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp08- Zone 09","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.14","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.14","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp09- Zone 10","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.15","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.15","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp10-Zone 11","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.16","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.16","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp11-Zone 12","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.17","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.17","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Romp12-Zone 13","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.18","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.18","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers Systems Office- Zone 01","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"","notes":""},{"trackerNumber":"0004.19","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.19","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers Systems Office- Zone 14","status":"D","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0004.20","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.20","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers Systems Office- Zone 15","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"","notes":""},{"trackerNumber":"0004.21","technicalNumber":"ZAZ081-CAF-33-XX-SU-M-0004.21","subpackage":"Fire Suppression System","title":"Hydraulic calculations Sprinklers System Access Control Building","status":"PENDING","revision":"","plannedDate":"","reviewedBy":"","notes":""},{"trackerNumber":"0004.22","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.22","subpackage":"Fire Suppression System","title":"Pressure Switch","status":"SUBMITTED","revision":"0","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.23","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.23","subpackage":"Fire Suppression System","title":"Fire Pipework Support","status":"SUBMITTED","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.24","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.24","subpackage":"Fire Suppression System","title":"Threaded fittings:Romp1-12","status":"A","revision":"0","plannedDate":"","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0004.25","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.25","subpackage":"Fire Suppression System","title":"Alarm Valve Doble Interlock Pre-action system","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"","notes":""},{"trackerNumber":"0004.26","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.26","subpackage":"Fire Suppression System","title":"Sprinkler Nitrogen Generator & Fittings","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"","notes":""},{"trackerNumber":"0004.27","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.27","subpackage":"Fire Suppression System","title":"Mechanical General Services Fire Fighting Schematic","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"","notes":""},{"trackerNumber":"0004.28","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.28","subpackage":"Fire Suppression System","title":"Sprinkler Wet Control Valve","status":"SUBMITTED","revision":"0","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.29","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.29","subpackage":"Fire Suppression System","title":"Fire Protection shut-off Valves","status":"SUBMITTED","revision":"0","plannedDate":"2026-10-16","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0004.30","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.30","subpackage":"Fire Suppression System","title":"Sprinklers System Layout","status":"SUBMITTED","revision":"1","plannedDate":"","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0004.31","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.31","subpackage":"Fire Suppression System","title":"Iron structure to main fire pipe supporter","status":"PENDING","revision":"","plannedDate":"2026-09-18","reviewedBy":"","notes":""},{"trackerNumber":"0004.32","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.32","subpackage":"Fire Suppression System","title":"Wet system Air Release Valve","status":"PENDING","revision":"","plannedDate":"2026-10-16","reviewedBy":"","notes":""},{"trackerNumber":"0004.33","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.33","subpackage":"Fire Suppression System","title":"Pre Integration & Integration check list","status":"PENDING","revision":"","plannedDate":"2026-11-13","reviewedBy":"","notes":""},{"trackerNumber":"0004.34","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.34","subpackage":"Fire Suppression System","title":"Fire Pressure Test Procedure","status":"PENDING","revision":"","plannedDate":"2026-11-13","reviewedBy":"","notes":""},{"trackerNumber":"0004.35","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0004.35","subpackage":"Fire Suppression System","title":"PPI´s Sprinklers System Fire Supression System","status":"PENDING","revision":"","plannedDate":"2026-11-13","reviewedBy":"","notes":""},{"trackerNumber":"0005.01","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.01","subpackage":"Ductwork System","title":"Helicoidal Ducts & insulation","status":"A","revision":"3","plannedDate":"2026-07-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.02","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.02","subpackage":"Ductwork System","title":"Pressure relief dampers","status":"A","revision":"0","plannedDate":"2026-07-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.03","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.03","subpackage":"Ductwork System","title":"Motorized Dampers","status":"C","revision":"0","plannedDate":"2026-03-19","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0005.04","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.04","subpackage":"Ductwork System","title":"Motorized Dampers Actuators","status":"A","revision":"1","plannedDate":"2026-03-19","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.05","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.05","subpackage":"Ductwork System","title":"Electrical room heat recovery units (HRU)","status":"A","revision":"1","plannedDate":"2026-04-27","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.06","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.06","subpackage":"Ductwork System","title":"External Weather louver","status":"A","revision":"1","plannedDate":"2026-06-11","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.07","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.07","subpackage":"Ductwork System","title":"CRAC Units","status":"A","revision":"3","plannedDate":"2025-10-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.08","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.08","subpackage":"Ductwork System","title":"Air Volume Flow Controller","status":"B","revision":"1","plannedDate":"2026-05-21","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0005.09","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.09","subpackage":"Ductwork System","title":"Rectangular Fibre Glass Rigid Ductwork","status":"A","revision":"0","plannedDate":"2026-07-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0005.10","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.10","subpackage":"Ductwork System","title":"TAB ROMP 01","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.11","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.11","subpackage":"Ductwork System","title":"TAB ROMP 02","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.12","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.12","subpackage":"Ductwork System","title":"TAB ROMP 03","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.13","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.13","subpackage":"Ductwork System","title":"TAB ROMP 04","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.14","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.14","subpackage":"Ductwork System","title":"TAB ROMP 05","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.15","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.15","subpackage":"Ductwork System","title":"TAB ROMP 06","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.16","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.16","subpackage":"Ductwork System","title":"TAB ROMP 07","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.17","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.17","subpackage":"Ductwork System","title":"TAB ROMP 08","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.18","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.18","subpackage":"Ductwork System","title":"TAB ROMP 09","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.19","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.19","subpackage":"Ductwork System","title":"TAB ROMP 10","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.20","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.20","subpackage":"Ductwork System","title":"TAB ROMP 11","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.21","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.21","subpackage":"Ductwork System","title":"TAB ROMP 12","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0005.22","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.22","subpackage":"Ductwork System","title":"Ductwork access doors","status":"SUBMITTED","revision":"0","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0005.23","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.23","subpackage":"Ductwork System","title":"Office working drawings","status":"SUBMITTED","revision":"1","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0005.24","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.24","subpackage":"Ductwork System","title":"TAB PLAN","status":"SUBMITTED","revision":"0","plannedDate":"2027-01-01","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0005.25","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0005.25","subpackage":"Ductwork System","title":"TAB PLAN Office area","status":"PENDING","revision":"","plannedDate":"2027-01-01","reviewedBy":"","notes":""},{"trackerNumber":"0006.01","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.01","subpackage":"Admin Area","title":"Air Handling Unit","status":"A","revision":"1","plannedDate":"2026-03-20","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.02","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.02","subpackage":"Admin Area","title":"DX Air Conditioning Units","status":"A","revision":"2","plannedDate":"2026-06-22","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.03","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.03","subpackage":"Admin Area","title":"VRF Air Conditioning system","status":"A","revision":"2","plannedDate":"2026-06-17","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.04","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.04","subpackage":"Admin Area","title":"Potable Water Pumps","status":"D","revision":"","plannedDate":"","reviewedBy":"","notes":"Status D: Not reviewed / Not applicable"},{"trackerNumber":"0006.05","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.05","subpackage":"Admin Area","title":"Potable Water Storage Tank","status":"A","revision":"2","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.06","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.06","subpackage":"Admin Area","title":"Potable Water Storage Water Treatment System","status":"A","revision":"1","plannedDate":"2026-07-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.07","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.07","subpackage":"Admin Area","title":"Domestic hot water calorifier","status":"B","revision":"4","plannedDate":"2026-05-22","reviewedBy":"ARUP","notes":"Pending Consultant feedback"},{"trackerNumber":"0006.08","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.08","subpackage":"Admin Area","title":"Toilets in Office Area","status":"SUBMITTED","revision":"0","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"0006.09","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.09","subpackage":"Admin Area","title":"Fire Dampers","status":"A","revision":"1","plannedDate":"2026-08-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.10","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.10","subpackage":"Admin Area","title":"Diffusion in Office Area","status":"PENDING","revision":"","plannedDate":"2026-08-30","reviewedBy":"","notes":""},{"trackerNumber":"0006.11","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.11","subpackage":"Admin Area","title":"Extractor","status":"A","revision":"2","plannedDate":"2026-05-19","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0006.12","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0006.12","subpackage":"Admin Area","title":"VRF Support frame","status":"A","revision":"0","plannedDate":"2026-06-30","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0007.01","technicalNumber":"ZAZ081-CAF-10-XX-SU-M-0007.01","subpackage":"MV Rooms","title":"MV Rooms - DX Air Conditioning Units","status":"A","revision":"5","plannedDate":"2026-06-15","reviewedBy":"ARUP","notes":"Status A: Proceed, no comments"},{"trackerNumber":"0008.01","technicalNumber":"ZAZ081-CAF-00-XX-SU-M-0008.01","subpackage":"Legalisation","title":"HVAC Legalisation Project for review and approval _ROMP1-12","status":"PENDING","revision":"","plannedDate":"2027-03-31","reviewedBy":"","notes":""},{"trackerNumber":"00010.17","technicalNumber":"ZAZ081-CAF-33-XX-SU-M-0010.17","subpackage":"Auxiliary Buildings","title":"Hydraulic calculations Sprinklers System Access Control Building","status":"PENDING","revision":"","plannedDate":"2026-10-23","reviewedBy":"","notes":""},{"trackerNumber":"00010.18","technicalNumber":"ZAZ081-CAF-80-XX-SU-M-0010.18","subpackage":"Auxiliary Buildings","title":"Pump House and water tank layout","status":"SUBMITTED","revision":"0","plannedDate":"2026-09-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"00010.19","technicalNumber":"ZAZ081-CAF-80-XX-SU-M-0010.19","subpackage":"Auxiliary Buildings","title":"Fire Pumps","status":"SUBMITTED","revision":"0","plannedDate":"2026-08-25","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"00010.20","technicalNumber":"ZAZ081-CAF-80-XX-SU-M-0010.20","subpackage":"Auxiliary Buildings","title":"Fire Water Tanks","status":"SUBMITTED","revision":"0","plannedDate":"2026-09-30","reviewedBy":"ARUP","notes":"Pending GC feedback"},{"trackerNumber":"00010.21","technicalNumber":"ZAZ081-CAF-80-XX-SU-M-0010.21","subpackage":"Auxiliary Buildings","title":"Isolation & Trace Heating pipes","status":"PENDING","revision":"","plannedDate":"2026-10-02","reviewedBy":"","notes":""},{"trackerNumber":"00010.22","technicalNumber":"ZAZ081-CAF-80-XX-SU-M-0010.22","subpackage":"Auxiliary Buildings","title":"Fire Pumps Test Procedure","status":"PENDING","revision":"","plannedDate":"2026-11-13","reviewedBy":"","notes":""},{"trackerNumber":"00010.23","technicalNumber":"ZAZ081-CAF-33-XX-SU-M-0010.23","subpackage":"Auxiliary Buildings","title":"Sprinklers System Access Control Building Layout","status":"PENDING","revision":"","plannedDate":"2026-10-23","reviewedBy":"","notes":""},{"trackerNumber":"00010.24","technicalNumber":"ZAZ081-CAF-80-XX-SU-M-0010.24","subpackage":"Auxiliary Buildings","title":"Fire Pumps Container","status":"SUBMITTED","revision":"1","plannedDate":"2026-07-24","reviewedBy":"ARUP","notes":"Pending GC feedback"}];

  const pending = rows.filter(item => {
    const technical = cleanKey_(item.technicalNumber);
    const tracker = cleanKey_(item.trackerNumber);

    if (technical && existingTechnical.has(technical)) return false;
    if (tracker && existingTracker.has(tracker)) return false;
    return true;
  });

  if (!pending.length) return;

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  const headerRow = sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0];

  const matrix = pending.map(item => {
    const record = {
      SUBMITTAL_ID:'M-SUB-ZAZ081-' +
        Utilities.getUuid().replace(/-/g,'').slice(0,10).toUpperCase(),
      PROYECTO_ID:'ZAZ081',
      SUBPAQUETE:cleanText_(item.subpackage),
      TRACKER_NUM:cleanText_(item.trackerNumber),
      TECHNICAL_NUM:cleanText_(item.technicalNumber),
      TITULO:cleanText_(item.title),
      ESTADO:cleanKey_(item.status || 'PENDING'),
      REVISION:cleanText_(item.revision),
      RESPONSABLE:cleanText_(item.reviewedBy),
      FECHA_PLANIFICADA:cleanText_(item.plannedDate),
      FECHA_PREVISTA_APROBACION:'',
      FUENTE:'ZAZ081_Project_Submittal_Tracker_Rev01.xlsx',
      OBSERVACIONES:cleanText_(item.notes),
      ACTIVO:'SI',
      CREADO_POR:'IMPORT_TRACKER',
      FECHA_CREACION:now,
      ACTUALIZADO_POR:'IMPORT_TRACKER',
      FECHA_ACTUALIZACION:now
    };

    return headerRow.map(header => {
      const key = cleanKey_(header);
      return record[key] !== undefined ? record[key] : '';
    });
  });

  sh.getRange(
    sh.getLastRow() + 1,
    1,
    matrix.length,
    headerRow.length
  ).setValues(matrix);

  SpreadsheetApp.flush();
}


function mechanicalSubmittalsForProject_(projectId) {
  ensureMechanicalSubmittalSheets_();

  return readTable_(SHEETS.MECHANICAL_SUBMITTALS)
    .filter(row =>
      cleanKey_(row.PROYECTO_ID) === cleanKey_(projectId) &&
      cleanKey_(row.ACTIVO || 'SI') !== 'NO'
    )
    .map(row => ({
      submittalId:cleanText_(row.SUBMITTAL_ID),
      projectId:cleanKey_(row.PROYECTO_ID),
      subpackage:cleanText_(row.SUBPAQUETE) || 'Sin subpaquete',
      trackerNumber:cleanText_(row.TRACKER_NUM),
      technicalNumber:cleanText_(row.TECHNICAL_NUM),
      title:cleanText_(row.TITULO),
      status:cleanKey_(row.ESTADO || 'PENDING') || 'PENDING',
      revision:cleanText_(row.REVISION),
      owner:cleanText_(row.RESPONSABLE),
      plannedDate:cleanText_(row.FECHA_PLANIFICADA),
      forecastApprovalDate:cleanText_(row.FECHA_PREVISTA_APROBACION),
      source:cleanText_(row.FUENTE),
      notes:cleanText_(row.OBSERVACIONES)
    }))
    .sort((a,b) =>
      (a.subpackage || '').localeCompare(b.subpackage || '') ||
      (a.trackerNumber || '').localeCompare(b.trackerNumber || '') ||
      (a.title || '').localeCompare(b.title || '')
    );
}


function mechanicalReadinessMap_(projectId, milestones) {
  const submittals = mechanicalSubmittalsForProject_(projectId);
  const byId = {};
  submittals.forEach(item => byId[item.submittalId] = item);

  const links = readTable_(SHEETS.MILESTONE_SUBMITTALS)
    .filter(row =>
      cleanKey_(row.PROYECTO_ID) === cleanKey_(projectId) &&
      cleanKey_(row.ACTIVO || 'SI') !== 'NO'
    );

  const byMilestone = {};
  links.forEach(link => {
    const milestoneId = cleanText_(link.HITO_ID);
    if (!byMilestone[milestoneId]) byMilestone[milestoneId] = [];
    byMilestone[milestoneId].push(link);
  });

  const todayDays = isoDateDays_(todayIso_());
  const result = {};

  (milestones || []).forEach(milestone => {
    const linked = (byMilestone[milestone.milestoneId] || [])
      .map(link => byId[cleanText_(link.SUBMITTAL_ID)])
      .filter(Boolean);

    const approved = linked.filter(x => mechanicalIsApproved_(x.status));
    const blockers = linked.filter(x => !mechanicalIsApproved_(x.status));

    const milestoneDays = isoDateDays_(milestone.date);
    const daysToMilestone =
      milestoneDays !== null && todayDays !== null
        ? milestoneDays - todayDays
        : null;

    let latestForecastDays = null;
    blockers.forEach(item => {
      const d = isoDateDays_(item.forecastApprovalDate);
      if (d === null) return;
      latestForecastDays = latestForecastDays === null ? d : Math.max(latestForecastDays, d);
    });

    const forecastMarginDays =
      latestForecastDays !== null && milestoneDays !== null
        ? milestoneDays - latestForecastDays
        : null;

    const readinessIndex =
      linked.length
        ? Math.round((approved.length / linked.length) * 100)
        : 0;

    let readinessStatus = 'NOT_CONFIGURED';

    if (linked.length) {
      if (!blockers.length) {
        readinessStatus = 'READY';
      } else {
        const hardBlock = blockers.some(x =>
          ['C','D','REJECTED'].includes(cleanKey_(x.status))
        );
        const forecastLate = forecastMarginDays !== null && forecastMarginDays < 0;
        const milestoneReached = daysToMilestone !== null && daysToMilestone <= 0;

        readinessStatus =
          hardBlock || forecastLate || milestoneReached
            ? 'BLOCKED'
            : 'AT_RISK';
      }
    }

    const statusCounts = {
      A:0,B:0,C:0,D:0,SUBMITTED:0,PENDING:0,REJECTED:0
    };
    linked.forEach(x => {
      const key = cleanKey_(x.status);
      statusCounts[key] = (statusCounts[key] || 0) + 1;
    });

    result[milestone.milestoneId] = {
      milestoneId:milestone.milestoneId,
      readinessStatus:readinessStatus,
      readinessIndex:readinessIndex,
      approvedSubmittals:approved.length,
      requiredSubmittals:linked.length,
      blockers:blockers.length,
      daysToMilestone:daysToMilestone,
      forecastMarginDays:forecastMarginDays,
      linkedSubmittals:linked,
      statusCounts:statusCounts
    };
  });

  return result;
}


function mechanicalReadiness_(p) {
  const session = requireAuthenticatedUser_(p, 'MECHANICAL_VIEW');
  const payload = parsePayload_(p.payload);
  const projectId = cleanKey_(payload.projectId);

  requireProjectAccess_(session, projectId);
  ensureConstructionMilestonesSheet_();
  ensureMechanicalSubmittalSheets_();

  const submittals = mechanicalSubmittalsForProject_(projectId);

  const milestones = readTable_(SHEETS.CONSTRUCTION_MILESTONES)
    .filter(row =>
      cleanKey_(row.PROYECTO_ID) === projectId &&
      cleanKey_(row.ACTIVO || 'SI') !== 'NO' &&
      ['', 'GENERAL', 'MECHANICAL'].includes(cleanKey_(row.DISCIPLINA))
    )
    .map(row => ({
      milestoneId:cleanText_(row.HITO_ID),
      projectId:projectId,
      title:cleanText_(row.TITULO),
      date:cleanText_(row.FECHA_HITO),
      type:cleanText_(row.TIPO),
      discipline:cleanText_(row.DISCIPLINA) || 'GENERAL',
      notes:cleanText_(row.NOTAS)
    }))
    .sort((a,b) =>
      (a.date || '').localeCompare(b.date || '') ||
      (a.title || '').localeCompare(b.title || '')
    );

  const links = readTable_(SHEETS.MILESTONE_SUBMITTALS)
    .filter(row =>
      cleanKey_(row.PROYECTO_ID) === projectId &&
      cleanKey_(row.ACTIVO || 'SI') !== 'NO'
    )
    .map(row => ({
      linkId:cleanText_(row.LINK_ID),
      milestoneId:cleanText_(row.HITO_ID),
      submittalId:cleanText_(row.SUBMITTAL_ID)
    }));

  const readinessMap = mechanicalReadinessMap_(projectId, milestones);
  ensureFokSheets_();
  seedProjectFoks_(projectId);
  const fokReadinessMap = fokReadinessMap_(projectId, milestones);
  const foks = fokProjectData_(projectId);

  const fokLinks = readTable_(SHEETS.MILESTONE_FOK)
    .filter(row =>
      cleanKey_(row.PROYECTO_ID) === projectId &&
      cleanKey_(row.ACTIVO || 'SI') !== 'NO'
    )
    .map(row => ({
      linkId:cleanText_(row.LINK_ID),
      milestoneId:cleanText_(row.HITO_ID),
      fokId:cleanText_(row.FOK_ID)
    }));

  const linkedCount = {};
  links.forEach(link => {
    linkedCount[link.submittalId] = (linkedCount[link.submittalId] || 0) + 1;
  });
  submittals.forEach(item => {
    item.linkedMilestones = linkedCount[item.submittalId] || 0;
  });

  const subpackages = [...new Set(submittals.map(x => x.subpackage).filter(Boolean))].sort();

  return {
    ok:true,
    projectId:projectId,
    canEdit:mechanicalCanEdit_(session),
    submittals:submittals,
    subpackages:subpackages,
    milestones:milestones.map(m => Object.assign({}, m, {
      readiness:readinessMap[m.milestoneId] || null,
      fokReadiness:fokReadinessMap[m.milestoneId] || null
    })),
    links:links,
    foks:foks,
    fokLinks:fokLinks
  };
}


function mechanicalSubmittalSave_(p) {
  const session = requireAuthenticatedUser_(p, 'MECHANICAL_VIEW');
  const payload = parsePayload_(p.payload);

  if (!mechanicalCanEdit_(session)) {
    throw new Error('No tienes permiso para editar submittals.');
  }

  const projectId = cleanKey_(payload.projectId);
  const submittalId = cleanText_(payload.submittalId);
  const subpackage = cleanText_(payload.subpackage);
  const title = cleanText_(payload.title);
  const trackerNumber = cleanText_(payload.trackerNumber);
  const technicalNumber = cleanText_(payload.technicalNumber);
  const status = cleanKey_(payload.status || 'PENDING') || 'PENDING';
  const revision = cleanText_(payload.revision);
  const owner = cleanText_(payload.owner);
  const plannedDate = cleanText_(payload.plannedDate);
  const forecast = cleanText_(payload.forecastApprovalDate);
  const notes = cleanText_(payload.notes);

  requireProjectAccess_(session, projectId);

  if (!subpackage) throw new Error('Indica el subpaquete.');
  if (!title) throw new Error('Indica el título del submittal.');
  if (!['A','B','C','D','SUBMITTED','PENDING','REJECTED'].includes(status)) {
    throw new Error('Estado de submittal no válido.');
  }
  if (plannedDate) validateBusinessDateSC3_(plannedDate, 'La fecha planificada');
  if (forecast) validateBusinessDateSC3_(forecast, 'La fecha prevista de aprobación');
  ensureMechanicalSubmittalSheets_();

  const sh = getSheet_(SHEETS.MECHANICAL_SUBMITTALS);
  const data = sh.getDataRange().getDisplayValues();
  const h = headerMap_(data[0]);

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  if (submittalId) {
    let rowNumber = 0;
    for (let i=1;i<data.length;i++) {
      if (
        cleanText_(data[i][h.SUBMITTAL_ID]) === submittalId &&
        cleanKey_(data[i][h.PROYECTO_ID]) === projectId
      ) {
        rowNumber = i + 1;
        break;
      }
    }

    if (!rowNumber) throw new Error('No existe el submittal indicado.');

    const updates = {
      SUBPAQUETE:subpackage,
      TRACKER_NUM:trackerNumber,
      TECHNICAL_NUM:technicalNumber,
      TITULO:title,
      ESTADO:status,
      REVISION:revision,
      RESPONSABLE:owner,
      FECHA_PLANIFICADA:plannedDate,
      FECHA_PREVISTA_APROBACION:forecast,
      OBSERVACIONES:notes,
      ACTIVO:'SI',
      ACTUALIZADO_POR:session.user.email,
      FECHA_ACTUALIZACION:now
    };

    Object.keys(updates).forEach(header => {
      sh.getRange(rowNumber, h[header]+1).setValue(updates[header]);
    });

    SpreadsheetApp.flush();
    return {ok:true,message:'Submittal actualizado.',submittalId:submittalId};
  }

  const newId = 'M-SUB-' + projectId + '-' +
    Utilities.getUuid().replace(/-/g,'').slice(0,10).toUpperCase();

  appendRowByHeaders_(sh, {
    SUBMITTAL_ID:newId,
    PROYECTO_ID:projectId,
    SUBPAQUETE:subpackage,
    TRACKER_NUM:trackerNumber,
    TECHNICAL_NUM:technicalNumber,
    TITULO:title,
    ESTADO:status,
    REVISION:revision,
    RESPONSABLE:owner,
    FECHA_PLANIFICADA:plannedDate,
    FECHA_PREVISTA_APROBACION:forecast,
    FUENTE:'MANUAL',
    OBSERVACIONES:notes,
    ACTIVO:'SI',
    CREADO_POR:session.user.email,
    FECHA_CREACION:now,
    ACTUALIZADO_POR:session.user.email,
    FECHA_ACTUALIZACION:now
  });

  SpreadsheetApp.flush();
  return {ok:true,message:'Submittal añadido.',submittalId:newId};
}


function mechanicalSubmittalDelete_(p) {
  const session = requireAuthenticatedUser_(p, 'MECHANICAL_VIEW');
  const payload = parsePayload_(p.payload);

  if (!mechanicalCanEdit_(session)) {
    throw new Error('No tienes permiso para eliminar submittals.');
  }

  const projectId = cleanKey_(payload.projectId);
  const submittalId = cleanText_(payload.submittalId);

  requireProjectAccess_(session, projectId);
  ensureMechanicalSubmittalSheets_();

  const sh = getSheet_(SHEETS.MECHANICAL_SUBMITTALS);
  const data = sh.getDataRange().getDisplayValues();
  const h = headerMap_(data[0]);
  let rowNumber = 0;

  for (let i=1;i<data.length;i++) {
    if (
      cleanText_(data[i][h.SUBMITTAL_ID]) === submittalId &&
      cleanKey_(data[i][h.PROYECTO_ID]) === projectId
    ) {
      rowNumber = i + 1;
      break;
    }
  }

  if (!rowNumber) throw new Error('No existe el submittal.');

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  sh.getRange(rowNumber, h.ACTIVO+1).setValue('NO');
  sh.getRange(rowNumber, h.ACTUALIZADO_POR+1).setValue(session.user.email);
  sh.getRange(rowNumber, h.FECHA_ACTUALIZACION+1).setValue(now);

  const linkSh = getSheet_(SHEETS.MILESTONE_SUBMITTALS);
  const linkData = linkSh.getDataRange().getDisplayValues();
  const lh = headerMap_(linkData[0]);

  for (let i=1;i<linkData.length;i++) {
    if (
      cleanKey_(linkData[i][lh.PROYECTO_ID]) === projectId &&
      cleanText_(linkData[i][lh.SUBMITTAL_ID]) === submittalId &&
      cleanKey_(linkData[i][lh.ACTIVO] || 'SI') !== 'NO'
    ) {
      linkSh.getRange(i+1, lh.ACTIVO+1).setValue('NO');
      linkSh.getRange(i+1, lh.ACTUALIZADO_POR+1).setValue(session.user.email);
      linkSh.getRange(i+1, lh.FECHA_ACTUALIZACION+1).setValue(now);
    }
  }

  SpreadsheetApp.flush();
  return {ok:true,message:'Submittal eliminado y asociaciones desactivadas.'};
}


function milestoneSubmittalLinksSaveBatch_(p) {
  const session = requireAuthenticatedUser_(p, 'MECHANICAL_VIEW');
  const payload = parsePayload_(p.payload);

  if (!mechanicalCanEdit_(session)) {
    throw new Error('No tienes permiso para gestionar asociaciones.');
  }

  const projectId = cleanKey_(payload.projectId);
  const milestoneId = cleanText_(payload.milestoneId);
  const selectedIds = Array.isArray(payload.submittalIds)
    ? [...new Set(payload.submittalIds.map(cleanText_).filter(Boolean))]
    : [];

  requireProjectAccess_(session, projectId);
  ensureMechanicalSubmittalSheets_();

  // Validación directa, sin volver a ejecutar setup/seed.
  const milestone = readTable_(SHEETS.CONSTRUCTION_MILESTONES).find(row =>
    cleanText_(row.HITO_ID) === milestoneId &&
    cleanKey_(row.PROYECTO_ID) === projectId &&
    cleanKey_(row.ACTIVO || 'SI') !== 'NO'
  );

  if (!milestone) {
    throw new Error('El hito no existe en este proyecto.');
  }

  const validIds = new Set(
    readTable_(SHEETS.MECHANICAL_SUBMITTALS)
      .filter(row =>
        cleanKey_(row.PROYECTO_ID) === projectId &&
        cleanKey_(row.ACTIVO || 'SI') !== 'NO'
      )
      .map(row => cleanText_(row.SUBMITTAL_ID))
      .filter(Boolean)
  );

  selectedIds.forEach(id => {
    if (!validIds.has(id)) {
      throw new Error('Hay un submittal seleccionado que no pertenece al proyecto.');
    }
  });

  const sh = getSheet_(SHEETS.MILESTONE_SUBMITTALS);
  const range = sh.getDataRange();
  const data = range.getDisplayValues();
  const h = headerMap_(data[0]);

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  const selectedSet = new Set(selectedIds);
  const existingIds = new Set();
  let changedExisting = false;

  // Modificamos en memoria todas las filas existentes del hito.
  for (let i=1;i<data.length;i++) {
    if (
      cleanKey_(data[i][h.PROYECTO_ID]) !== projectId ||
      cleanText_(data[i][h.HITO_ID]) !== milestoneId
    ) {
      continue;
    }

    const submittalId = cleanText_(data[i][h.SUBMITTAL_ID]);
    if (!submittalId) continue;

    existingIds.add(submittalId);

    const newActive = selectedSet.has(submittalId) ? 'SI' : 'NO';

    if (
      cleanKey_(data[i][h.ACTIVO]) !== newActive ||
      cleanText_(data[i][h.ACTUALIZADO_POR]) !== session.user.email ||
      cleanText_(data[i][h.FECHA_ACTUALIZACION]) !== now
    ) {
      data[i][h.ACTIVO] = newActive;
      data[i][h.ACTUALIZADO_POR] = session.user.email;
      data[i][h.FECHA_ACTUALIZACION] = now;
      changedExisting = true;
    }
  }

  // Una sola escritura para todas las filas existentes.
  if (changedExisting && data.length > 1) {
    sh.getRange(2,1,data.length - 1,data[0].length)
      .setValues(data.slice(1));
  }

  // Nuevas asociaciones: construirlas en memoria y escribirlas de una vez.
  const headerRow = data[0];
  const newRows = [];

  selectedIds.forEach(submittalId => {
    if (existingIds.has(submittalId)) return;

    const record = {
      LINK_ID:'HSL-' + Utilities.getUuid().replace(/-/g,'').slice(0,10).toUpperCase(),
      PROYECTO_ID:projectId,
      HITO_ID:milestoneId,
      SUBMITTAL_ID:submittalId,
      ACTIVO:'SI',
      CREADO_POR:session.user.email,
      FECHA_CREACION:now,
      ACTUALIZADO_POR:session.user.email,
      FECHA_ACTUALIZACION:now
    };

    newRows.push(
      headerRow.map(header => {
        const key = cleanKey_(header);
        return record[key] !== undefined ? record[key] : '';
      })
    );
  });

  if (newRows.length) {
    sh.getRange(
      sh.getLastRow() + 1,
      1,
      newRows.length,
      headerRow.length
    ).setValues(newRows);
  }

  SpreadsheetApp.flush();

  return {
    ok:true,
    message:'Asociación guardada.',
    selectedCount:selectedIds.length,
    newLinks:newRows.length
  };
}



/* =========================================================
   MECHANICAL · FIRST OF A KIND (FoK)
   Catálogo compartido + tracker independiente por proyecto
   ========================================================= */

function ensureFokSheets_() {
  const props = PropertiesService.getScriptProperties();
  const setupKey = 'MECHANICAL_FOK_SETUP_V1';
  if (props.getProperty(setupKey) === 'DONE') return;

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    if (props.getProperty(setupKey) === 'DONE') return;

    const ss = getDb_();

    ensureSheetHeaders_(ss, SHEETS.FOK_MASTER, [
      'FOK_ID','DISCIPLINA','CATEGORIA','BENCHMARK_NAME',
      'SITE','DC','AWB','ACB','CAB','DODING','ACTIVO'
    ]);

    ensureSheetHeaders_(ss, SHEETS.FOK_PROJECT, [
      'PROJECT_FOK_ID','PROYECTO_ID','FOK_ID',
      'DOC_STATUS','EXECUTION_STATUS','RESPONSABLE',
      'FECHA_INSPECCION','REPORT_LINK','COMMENTS',
      'INSPECTION_TOOL_LINK','COPIED_FROM_PROJECT','COPIED_AT',
      'ACTIVO','CREADO_POR','FECHA_CREACION',
      'ACTUALIZADO_POR','FECHA_ACTUALIZACION'
    ]);

    ensureSheetHeaders_(ss, SHEETS.MILESTONE_FOK, [
      'LINK_ID','PROYECTO_ID','HITO_ID','FOK_ID',
      'ACTIVO','CREADO_POR','FECHA_CREACION',
      'ACTUALIZADO_POR','FECHA_ACTUALIZACION'
    ]);

    seedFokMaster_();
    seedProjectFoks_('ZAZ081');
    seedProjectFoks_('ZAZ091');

    props.setProperty(setupKey, 'DONE');
  } finally {
    lock.releaseLock();
  }
}


function seedFokMaster_() {
  const sh = getSheet_(SHEETS.FOK_MASTER);
  const existing = readTable_(SHEETS.FOK_MASTER);
  const existingIds = new Set(existing.map(r => cleanText_(r.FOK_ID)).filter(Boolean));

  const rows = [{"fokId":"M001","discipline":"MECHANICAL","category":"Data Hall Cooling","benchmarkName":"DAHU, IW Distribution Pipework serving DAHUs, water arrestors","site":"","dc":"X","awb":"","acb":"","cab":"","doding":"MEP - Mech - DAHU - Equipment Installation"},{"fokId":"M002","discipline":"MECHANICAL","category":"Data Hall Cooling","benchmarkName":"Exhaust Fan","site":"","dc":"X","awb":"","acb":"","cab":"","doding":"MEP - Mech - DAHU - Exhaust Fan Installation"},{"fokId":"M003","discipline":"MECHANICAL","category":"Electrical Room","benchmarkName":"CRAC","site":"","dc":"X","awb":"","acb":"","cab":"","doding":""},{"fokId":"M012","discipline":"MECHANICAL","category":"Admin Area","benchmarkName":"Split Systems","site":"","dc":"X","awb":"X","acb":"X","cab":"X","doding":"MEP - Mech - HVAC - Splits Installation"},{"fokId":"M017","discipline":"MECHANICAL","category":"IW System","benchmarkName":"IW Oxidation Skid / IW Pump Set / Water meters / PICVs","site":"","dc":"X","awb":"","acb":"","cab":"","doding":"MEP - Mech - IW - Installation"},{"fokId":"M018","discipline":"MECHANICAL","category":"IW System","benchmarkName":"IW Distribution Pipework serving DAHUs","site":"","dc":"X","awb":"","acb":"","cab":"","doding":"MEP - Mech - DAHU - Installation"},{"fokId":"M020","discipline":"MECHANICAL","category":"Diesel System","benchmarkName":"Tank Assembly / Airpurges in wet sprn system / Attenuation tank discharge valve / drain points, test poitns, nitrogen purge valves / Trace Heating","site":"X","dc":"","awb":"","acb":"","cab":"","doding":"MEP - Mech - Tank -  Diesel Tank Installation"},{"fokId":"M021","discipline":"MECHANICAL","category":"Diesel System","benchmarkName":"Diesel Distribution Skid / Pipework and connection","site":"","dc":"X","awb":"X","acb":"","cab":"","doding":"MEP - Mech - Diesel - Skid Installation"},{"fokId":"M024","discipline":"MECHANICAL","category":"General","benchmarkName":"MDPE Pipe - Support/Insulation/Cladding","site":"X","dc":"X","awb":"X","acb":"X","cab":"X","doding":"MEP - Mech - Piping -MDPE Piping Installation"},{"fokId":"M025","discipline":"MECHANICAL","category":"HVAC","benchmarkName":"VCD","site":"","dc":"X","awb":"","acb":"","cab":"","doding":""},{"fokId":"M026","discipline":"MECHANICAL","category":"HVAC","benchmarkName":"Fire Dampers","site":"","dc":"X","awb":"","acb":"","cab":"","doding":"MEP - HVAC - Sealing Ductwork Installation"},{"fokId":"M034","discipline":"MECHANICAL","category":"IW System","benchmarkName":"End of ROMP IW bypass and air vents","site":"","dc":"X","awb":"","acb":"","cab":"","doding":""},{"fokId":"M035","discipline":"MECHANICAL","category":"BMS","benchmarkName":"Data hall sensors","site":"","dc":"X","awb":"","acb":"","cab":"","doding":"MEP - Elec - BMS DH sensors installation"},{"fokId":"M038","discipline":"MECHANICAL","category":"Generator Exhaust Ducts","benchmarkName":"Chimneys detail","site":"","dc":"X","awb":"X","acb":"","cab":"","doding":"MEP - Mech - Generator - Installation Cimmney"},{"fokId":"M039","discipline":"MECHANICAL","category":"HVAC","benchmarkName":"Condensate pumps (if any) and drainages","site":"","dc":"X","awb":"X","acb":"X","cab":"X","doding":"MEP - Mech - HVAC - Condensate Installation"},{"fokId":"M040","discipline":"MECHANICAL","category":"IW system","benchmarkName":"Tank Assembly","site":"","dc":"X","awb":"X","acb":"","cab":"","doding":""},{"fokId":"M041","discipline":"MECHANICAL","category":"Electrical Room","benchmarkName":"HRU","site":"","dc":"X","awb":"","acb":"","cab":"","doding":""},{"fokId":"M042","discipline":"MECHANICAL","category":"IW System","benchmarkName":"IW Pump Set","site":"","dc":"X","awb":"X","acb":"","cab":"","doding":""},{"fokId":"M043","discipline":"MECHANICAL","category":"IW System","benchmarkName":"Water meters / PICVs","site":"","dc":"X","awb":"X","acb":"","cab":"","doding":""},{"fokId":"M044","discipline":"MECHANICAL","category":"IW System","benchmarkName":"IW Oxidation Skid","site":"","dc":"X","awb":"X","acb":"","cab":"","doding":""},{"fokId":"M045","discipline":"MECHANICAL","category":"IW System","benchmarkName":"Clarifier","site":"","dc":"","awb":"X","acb":"","cab":"","doding":""},{"fokId":"M046","discipline":"MECHANICAL","category":"IW System","benchmarkName":"UF skid","site":"","dc":"","awb":"X","acb":"","cab":"","doding":""},{"fokId":"M047","discipline":"MECHANICAL","category":"IW System","benchmarkName":"RO skid","site":"","dc":"","awb":"X","acb":"","cab":"","doding":""},{"fokId":"M048","discipline":"MECHANICAL","category":"IW System","benchmarkName":"Chemical dosing system","site":"","dc":"","awb":"X","acb":"","cab":"","doding":""}];
  const headerRow = sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0];
  const newRows = [];

  rows.forEach(item => {
    if (existingIds.has(item.fokId)) return;

    const record = {
      FOK_ID:item.fokId,
      DISCIPLINA:item.discipline,
      CATEGORIA:item.category,
      BENCHMARK_NAME:item.benchmarkName,
      SITE:item.site,
      DC:item.dc,
      AWB:item.awb,
      ACB:item.acb,
      CAB:item.cab,
      DODING:item.doding,
      ACTIVO:'SI'
    };

    newRows.push(headerRow.map(header => {
      const key = cleanKey_(header);
      return record[key] !== undefined ? record[key] : '';
    }));
  });

  if (newRows.length) {
    sh.getRange(sh.getLastRow()+1,1,newRows.length,headerRow.length).setValues(newRows);
    SpreadsheetApp.flush();
  }
}


function seedProjectFoks_(projectId) {
  const master = readTable_(SHEETS.FOK_MASTER)
    .filter(r =>
      cleanKey_(r.DISCIPLINA) === 'MECHANICAL' &&
      cleanKey_(r.ACTIVO || 'SI') !== 'NO'
    );

  const sh = getSheet_(SHEETS.FOK_PROJECT);
  const existing = readTable_(SHEETS.FOK_PROJECT)
    .filter(r => cleanKey_(r.PROYECTO_ID) === cleanKey_(projectId));

  const existingIds = new Set(existing.map(r => cleanText_(r.FOK_ID)).filter(Boolean));
  const headerRow = sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0];
  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  const rows = [];

  master.forEach(item => {
    const fokId = cleanText_(item.FOK_ID);
    if (!fokId || existingIds.has(fokId)) return;

    const record = {
      PROJECT_FOK_ID:'PFOK-' + projectId + '-' + fokId,
      PROYECTO_ID:projectId,
      FOK_ID:fokId,
      DOC_STATUS:'PENDING',
      EXECUTION_STATUS:'NOT_PLANNED',
      RESPONSABLE:'',
      FECHA_INSPECCION:'',
      REPORT_LINK:'',
      COMMENTS:'',
      INSPECTION_TOOL_LINK:'',
      COPIED_FROM_PROJECT:'',
      COPIED_AT:'',
      ACTIVO:'SI',
      CREADO_POR:'FOK_MASTER',
      FECHA_CREACION:now,
      ACTUALIZADO_POR:'FOK_MASTER',
      FECHA_ACTUALIZACION:now
    };

    rows.push(headerRow.map(header => {
      const key = cleanKey_(header);
      return record[key] !== undefined ? record[key] : '';
    }));
  });

  if (rows.length) {
    sh.getRange(sh.getLastRow()+1,1,rows.length,headerRow.length).setValues(rows);
    SpreadsheetApp.flush();
  }
}


function siblingFokProject_(projectId) {
  const p = cleanKey_(projectId);
  if (p === 'ZAZ081') return 'ZAZ091';
  if (p === 'ZAZ091') return 'ZAZ081';
  return '';
}


function fokDocReady_(status) {
  return ['READY','COPIED'].includes(cleanKey_(status));
}


function fokExecutionReady_(status) {
  return cleanKey_(status) === 'APPROVED';
}


function fokProjectData_(projectId) {
  ensureFokSheets_();
  seedProjectFoks_(projectId);

  const master = readTable_(SHEETS.FOK_MASTER);
  const masterMap = {};
  master.forEach(r => masterMap[cleanText_(r.FOK_ID)] = r);

  const allProject = readTable_(SHEETS.FOK_PROJECT)
    .filter(r => cleanKey_(r.ACTIVO || 'SI') !== 'NO');

  const currentMap = {};
  const siblingMap = {};
  const siblingProject = siblingFokProject_(projectId);

  allProject.forEach(r => {
    const pid = cleanKey_(r.PROYECTO_ID);
    const fokId = cleanText_(r.FOK_ID);
    if (pid === cleanKey_(projectId)) currentMap[fokId] = r;
    if (siblingProject && pid === siblingProject) siblingMap[fokId] = r;
  });

  return Object.keys(currentMap).map(fokId => {
    const row = currentMap[fokId];
    const m = masterMap[fokId] || {};
    const sibling = siblingMap[fokId] || null;

    const siblingReady = sibling && fokDocReady_(sibling.DOC_STATUS);
    const currentReady = fokDocReady_(row.DOC_STATUS);

    return {
      fokId:fokId,
      projectId:cleanKey_(projectId),
      category:cleanText_(m.CATEGORIA),
      benchmarkName:cleanText_(m.BENCHMARK_NAME),
      applicability:{
        site:cleanKey_(m.SITE) === 'X',
        dc:cleanKey_(m.DC) === 'X',
        awb:cleanKey_(m.AWB) === 'X',
        acb:cleanKey_(m.ACB) === 'X',
        cab:cleanKey_(m.CAB) === 'X'
      },
      doding:cleanText_(m.DODING),
      docStatus:cleanKey_(row.DOC_STATUS || 'PENDING'),
      executionStatus:cleanKey_(row.EXECUTION_STATUS || 'NOT_PLANNED'),
      owner:cleanText_(row.RESPONSABLE),
      inspectionDate:cleanText_(row.FECHA_INSPECCION),
      reportLink:cleanText_(row.REPORT_LINK),
      comments:cleanText_(row.COMMENTS),
      inspectionToolLink:cleanText_(row.INSPECTION_TOOL_LINK),
      copiedFromProject:cleanKey_(row.COPIED_FROM_PROJECT),
      siblingProject:siblingProject,
      siblingDocStatus:sibling ? cleanKey_(sibling.DOC_STATUS || 'PENDING') : '',
      siblingExecutionStatus:sibling ? cleanKey_(sibling.EXECUTION_STATUS || 'NOT_PLANNED') : '',
      copyAvailable:Boolean(siblingReady && !currentReady)
    };
  }).sort((a,b) => a.fokId.localeCompare(b.fokId));
}


function fokReadinessMap_(projectId, milestones) {
  const foks = fokProjectData_(projectId);
  const byId = {};
  foks.forEach(x => byId[x.fokId] = x);

  const links = readTable_(SHEETS.MILESTONE_FOK)
    .filter(r =>
      cleanKey_(r.PROYECTO_ID) === cleanKey_(projectId) &&
      cleanKey_(r.ACTIVO || 'SI') !== 'NO'
    );

  const byMilestone = {};
  links.forEach(r => {
    const id = cleanText_(r.HITO_ID);
    if (!byMilestone[id]) byMilestone[id] = [];
    byMilestone[id].push(cleanText_(r.FOK_ID));
  });

  const result = {};

  (milestones || []).forEach(m => {
    const linked = (byMilestone[m.milestoneId] || [])
      .map(id => byId[id])
      .filter(Boolean);

    const approved = linked.filter(x => fokExecutionReady_(x.executionStatus));
    const blockers = linked.filter(x => !fokExecutionReady_(x.executionStatus));
    const docReusable = linked.filter(x => x.copyAvailable);

    result[m.milestoneId] = {
      requiredFoks:linked.length,
      approvedFoks:approved.length,
      blockers:blockers.length,
      docReuseAvailable:docReusable.length,
      readinessStatus:
        !linked.length ? 'NOT_CONFIGURED' :
        !blockers.length ? 'READY' : 'BLOCKED',
      linkedFoks:linked
    };
  });

  return result;
}


function fokProjectSave_(p) {
  const session = requireAuthenticatedUser_(p, 'MECHANICAL_VIEW');
  const payload = parsePayload_(p.payload);

  if (!mechanicalCanEdit_(session)) {
    throw new Error('No tienes permiso para editar FoK.');
  }

  const projectId = cleanKey_(payload.projectId);
  const fokId = cleanText_(payload.fokId);
  if (cleanText_(payload.inspectionDate)) validateBusinessDateSC3_(payload.inspectionDate, 'La fecha de inspección');
  requireProjectAccess_(session, projectId);
  ensureFokSheets_();
  seedProjectFoks_(projectId);

  const docStatus = cleanKey_(payload.docStatus || 'PENDING');
  const executionStatus = cleanKey_(payload.executionStatus || 'NOT_PLANNED');

  if (!['PENDING','IN_PROGRESS','READY','COPIED'].includes(docStatus)) {
    throw new Error('Estado documental FoK no válido.');
  }

  if (!['NOT_PLANNED','PLANNED','INSPECTED','APPROVED','REINSPECTION'].includes(executionStatus)) {
    throw new Error('Estado de ejecución FoK no válido.');
  }

  const sh = getSheet_(SHEETS.FOK_PROJECT);
  const data = sh.getDataRange().getDisplayValues();
  const h = headerMap_(data[0]);
  let rowNumber = 0;

  for (let i=1;i<data.length;i++) {
    if (
      cleanKey_(data[i][h.PROYECTO_ID]) === projectId &&
      cleanText_(data[i][h.FOK_ID]) === fokId
    ) {
      rowNumber = i + 1;
      break;
    }
  }

  if (!rowNumber) throw new Error('No se encuentra el FoK del proyecto.');

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  const updates = {
    DOC_STATUS:docStatus,
    EXECUTION_STATUS:executionStatus,
    RESPONSABLE:cleanText_(payload.owner),
    FECHA_INSPECCION:cleanText_(payload.inspectionDate),
    REPORT_LINK:cleanText_(payload.reportLink),
    COMMENTS:cleanText_(payload.comments),
    INSPECTION_TOOL_LINK:cleanText_(payload.inspectionToolLink),
    ACTUALIZADO_POR:session.user.email,
    FECHA_ACTUALIZACION:now
  };

  Object.keys(updates).forEach(key => {
    sh.getRange(rowNumber,h[key]+1).setValue(updates[key]);
  });

  SpreadsheetApp.flush();
  return {ok:true,message:'FoK actualizado.'};
}


function fokCopyDocumentation_(p) {
  const session = requireAuthenticatedUser_(p, 'MECHANICAL_VIEW');
  const payload = parsePayload_(p.payload);

  if (!mechanicalCanEdit_(session)) {
    throw new Error('No tienes permiso para copiar documentación FoK.');
  }

  const targetProject = cleanKey_(payload.projectId);
  const fokId = cleanText_(payload.fokId);
  const sourceProject = siblingFokProject_(targetProject);

  if (!sourceProject) throw new Error('No hay proyecto equivalente configurado.');

  requireProjectAccess_(session, targetProject);
  requireProjectAccess_(session, sourceProject); // SC-A07: authorize both sides before reads or seeding.
  ensureFokSheets_();
  seedProjectFoks_(targetProject);
  seedProjectFoks_(sourceProject);

  const sh = getSheet_(SHEETS.FOK_PROJECT);
  const data = sh.getDataRange().getDisplayValues();
  const h = headerMap_(data[0]);

  let sourceRow = null;
  let targetRowNumber = 0;

  for (let i=1;i<data.length;i++) {
    const pid = cleanKey_(data[i][h.PROYECTO_ID]);
    const id = cleanText_(data[i][h.FOK_ID]);

    if (pid === sourceProject && id === fokId) sourceRow = data[i];
    if (pid === targetProject && id === fokId) targetRowNumber = i + 1;
  }

  if (!sourceRow || !targetRowNumber) throw new Error('No se encuentra el FoK origen/destino.');
  if (!fokDocReady_(sourceRow[h.DOC_STATUS])) {
    throw new Error('La documentación del proyecto origen todavía no está lista.');
  }

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  // Copia únicamente la parte documental. La ejecución/inspección sigue siendo
  // independiente para el proyecto destino.
  const copies = {
    DOC_STATUS:'COPIED',
    REPORT_LINK:sourceRow[h.REPORT_LINK],
    COMMENTS:sourceRow[h.COMMENTS],
    INSPECTION_TOOL_LINK:sourceRow[h.INSPECTION_TOOL_LINK],
    COPIED_FROM_PROJECT:sourceProject,
    COPIED_AT:now,
    ACTUALIZADO_POR:session.user.email,
    FECHA_ACTUALIZACION:now
  };

  Object.keys(copies).forEach(key => {
    sh.getRange(targetRowNumber,h[key]+1).setValue(copies[key] || '');
  });

  SpreadsheetApp.flush();

  return {
    ok:true,
    message:'Documentación copiada desde ' + sourceProject + '. La inspección del FoK sigue pendiente en ' + targetProject + '.'
  };
}


function milestoneFokLinksSaveBatch_(p) {
  const session = requireAuthenticatedUser_(p, 'MECHANICAL_VIEW');
  const payload = parsePayload_(p.payload);

  if (!mechanicalCanEdit_(session)) {
    throw new Error('No tienes permiso para gestionar FoK del hito.');
  }

  const projectId = cleanKey_(payload.projectId);
  const milestoneId = cleanText_(payload.milestoneId);
  const selectedIds = Array.isArray(payload.fokIds)
    ? [...new Set(payload.fokIds.map(cleanText_).filter(Boolean))]
    : [];

  requireProjectAccess_(session, projectId);
  ensureFokSheets_();

  const sh = getSheet_(SHEETS.MILESTONE_FOK);
  const data = sh.getDataRange().getDisplayValues();
  const h = headerMap_(data[0]);
  const selectedSet = new Set(selectedIds);
  const existing = new Set();

  const now = Utilities.formatDate(
    new Date(),
    Session.getScriptTimeZone() || 'Europe/Madrid',
    'yyyy-MM-dd HH:mm:ss'
  );

  let changed = false;

  for (let i=1;i<data.length;i++) {
    if (
      cleanKey_(data[i][h.PROYECTO_ID]) !== projectId ||
      cleanText_(data[i][h.HITO_ID]) !== milestoneId
    ) continue;

    const fokId = cleanText_(data[i][h.FOK_ID]);
    if (!fokId) continue;
    existing.add(fokId);

    const active = selectedSet.has(fokId) ? 'SI' : 'NO';
    if (cleanKey_(data[i][h.ACTIVO]) !== active) {
      data[i][h.ACTIVO] = active;
      data[i][h.ACTUALIZADO_POR] = session.user.email;
      data[i][h.FECHA_ACTUALIZACION] = now;
      changed = true;
    }
  }

  if (changed && data.length > 1) {
    sh.getRange(2,1,data.length-1,data[0].length).setValues(data.slice(1));
  }

  const headerRow = data[0];
  const newRows = [];

  selectedIds.forEach(fokId => {
    if (existing.has(fokId)) return;

    const record = {
      LINK_ID:'HFK-' + Utilities.getUuid().replace(/-/g,'').slice(0,10).toUpperCase(),
      PROYECTO_ID:projectId,
      HITO_ID:milestoneId,
      FOK_ID:fokId,
      ACTIVO:'SI',
      CREADO_POR:session.user.email,
      FECHA_CREACION:now,
      ACTUALIZADO_POR:session.user.email,
      FECHA_ACTUALIZACION:now
    };

    newRows.push(headerRow.map(header => {
      const key = cleanKey_(header);
      return record[key] !== undefined ? record[key] : '';
    }));
  });

  if (newRows.length) {
    sh.getRange(sh.getLastRow()+1,1,newRows.length,headerRow.length).setValues(newRows);
  }

  SpreadsheetApp.flush();
  return {ok:true,message:'FoK aplicables al hito actualizados.'};
}


/* =========================================================
   PERMISSIONS / MODULE ACCESS
   ========================================================= */

function getUserPermissions_(role) {
  role = cleanKey_(role);

  const rows = readTable_(SHEETS.ROLE_PERMISSION);
  const result = [];

  rows.forEach(row => {
    if (cleanKey_(row.ROL_ID) !== role) return;
    if (!isYes_(row.ACTIVO)) return;

    const permission = cleanKey_(row.PERMISO_ID);

    if (permission) result.push(permission);
  });

  return [...new Set(result)];
}


function buildModuleAccess_(permissions, role) {
  const has = permission =>
    permissions.includes(permission);

  role = cleanKey_(role);

  return {
    site: has('SITE_VIEW'),
    equipment: has('EQUIPMENT_VIEW'),
    warehouse: has('WAREHOUSE_VIEW'),
    deliveries: has('DELIVERY_VIEW'),

    documents:
      has('RFI_CREATE') ||
      has('RAMS_CREATE') ||
      has('EPERMIT_CREATE'),

    mechanical: has('MECHANICAL_VIEW'),
    electrical: has('ELECTRICAL_VIEW'),

    purchases:
      has('PURCHASE_VIEW') ||
      has('PURCHASE_MANAGE') ||
      ['ADMIN', 'PROJECT_MANAGER', 'SITE_MANAGER', 'ENGINEER', 'ADMINISTRATION']
        .includes(role),

    globalAdmin:
      has('ADMIN_USERS') ||
      has('ADMIN_PROJECTS')
  };
}


/* =========================================================
   TABLE / REQUEST HELPERS
   ========================================================= */

function readTable_(sheetName) {
  const sheet = getSheet_(sheetName);
  const values = sheet.getDataRange().getDisplayValues();

  if (!values.length) return [];

  const headers =
    values[0].map(header => cleanKey_(header));

  const rows = [];

  for (let i = 1; i < values.length; i++) {
    const sourceRow = values[i];

    const isEmpty =
      sourceRow.every(value => !cleanText_(value));

    if (isEmpty) continue;

    const obj = {};

    headers.forEach((header, index) => {
      if (!header) return;
      obj[header] = sourceRow[index];
    });

    rows.push(obj);
  }

  return rows;
}


function headerMap_(headers) {
  const map = {};
  headers.forEach((header, index) => {
    map[cleanKey_(header)] = index;
  });
  return map;
}


function appendRowByHeaders_(sheet, valuesByHeader) {
  const lastColumn = sheet.getLastColumn();
  const headers = sheet
    .getRange(1, 1, 1, lastColumn)
    .getDisplayValues()[0];

  const map = headerMap_(headers);
  const row = new Array(lastColumn).fill('');

  Object.keys(valuesByHeader).forEach(key => {
    const normalized = cleanKey_(key);

    if (map[normalized] === undefined) {
      throw new Error('Falta la columna ' + normalized + ' en ' + sheet.getName() + '.');
    }

    row[map[normalized]] = valuesByHeader[key];
  });

  sheet.appendRow(row);
}


function repairMalformedPurchaseRows_() {
  ensurePurchaseSheet_();

  const sh = getSheet_(SHEETS.PURCHASE_REQUESTS);

  if (sh.getLastRow() < 2) {
    return 0;
  }

  const headers = sh
    .getRange(1, 1, 1, sh.getLastColumn())
    .getDisplayValues()[0];

  const map = headerMap_(headers);
  const data = sh
    .getRange(2, 1, sh.getLastRow() - 1, sh.getLastColumn())
    .getDisplayValues();

  const validProjects = new Set(
    readTable_(SHEETS.PROJECTS)
      .map(row => cleanKey_(row.PROYECTO_ID))
      .filter(Boolean)
  );

  let repaired = 0;

  data.forEach((row, index) => {
    const currentProjectId =
      cleanKey_(row[map.PROYECTO_ID]);

    if (validProjects.has(currentProjectId)) {
      return;
    }

    /*
      v0.3.1 wrote rows positionally after adding CLIENT_REQUEST_ID
      as the last column of an existing sheet. In those malformed rows:
      physical column C contains the real project ID.
    */
    const physicalProjectId =
      cleanKey_(row[2]);

    if (!validProjects.has(physicalProjectId)) {
      return;
    }

    const fixed = {
      REQUEST_ID: row[0],
      CLIENT_REQUEST_ID: row[1],
      PROYECTO_ID: row[2],
      FECHA_CREACION: row[3],
      CREADO_POR: row[4],
      SOLICITANTE: row[5],
      PROVEEDOR: row[6],
      FAMILIA: row[7],
      DESTINO_TIPO: row[8],
      DESTINO: row[9],
      DIRECCION_ENTREGA: row[10],
      CONTACTO_OBRA: row[11],
      FECHA_REQUERIDA: row[12],
      OFERTA_REF: row[13],
      MATERIALES_JSON: row[14],
      OBSERVACIONES: row[15],
      ESTADO: row[16],
      PO_NUMERO: row[17],
      FECHA_ENTREGA_PREVISTA: '',
      FECHA_ACTUALIZACION: row[18]
    };

    const output = new Array(sh.getLastColumn()).fill('');

    Object.keys(fixed).forEach(key => {
      if (map[key] !== undefined) {
        output[map[key]] = fixed[key];
      }
    });

    sh
      .getRange(index + 2, 1, 1, output.length)
      .setValues([output]);

    repaired++;
  });

  if (repaired) {
    SpreadsheetApp.flush();
  }

  return repaired;
}


function repairPurchaseRequestsV031_() {
  const repaired = repairMalformedPurchaseRows_();

  Logger.log(
    'Solicitudes reparadas: ' + repaired
  );
}


function getRequestParams_(e) {
  if (!e) return {};

  if (
    e.postData &&
    e.postData.type &&
    e.postData.type.includes('application/json')
  ) {
    try {
      return JSON.parse(e.postData.contents || '{}');
    } catch (err) {
      throw new Error('JSON de entrada no válido.');
    }
  }

  return e.parameter || {};
}


function parsePayload_(value) {
  if (!value) return {};

  if (typeof value === 'object') {
    return value;
  }

  try {
    return JSON.parse(String(value));
  } catch (err) {
    throw new Error('Payload no válido.');
  }
}


function safeJsonParse_(value, fallback) {
  try {
    return JSON.parse(String(value || ''));
  } catch (err) {
    return fallback;
  }
}


function postMessageHtml_(payload, type) {
  const safePayload =
    JSON.stringify(payload)
      .replace(/</g, '\\u003c')
      .replace(/>/g, '\\u003e');

  const safeType =
    JSON.stringify(type || 'response');

  const safeSource =
    JSON.stringify(APP.MESSAGE_SOURCE);

  const safeOrigin =
    JSON.stringify(FRONTEND_ORIGIN);

  const html = `
<!doctype html>
<html>
<head>
<meta charset="utf-8">
</head>
<body>
<script>
(function(){
  var message = {
    source: ${safeSource},
    type: ${safeType},
    payload: ${safePayload}
  };
  window.top.postMessage(message, ${safeOrigin});
})();
</script>
</body>
</html>
`;

  return HtmlService
    .createHtmlOutput(html)
    .setXFrameOptionsMode(
      HtmlService.XFrameOptionsMode.ALLOWALL
    );
}


/* =========================================================
   DATABASE / NORMALIZATION
   ========================================================= */

function getDb_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}


function getSheet_(name) {
  const sheet = getDb_().getSheetByName(name);

  if (!sheet) {
    throw new Error('No existe la hoja: ' + name);
  }

  return sheet;
}


function cleanText_(value) {
  return String(value == null ? '' : value)
    .normalize('NFKC')
    .replace(/[\u200B-\u200D\uFEFF]/g, '')
    .replace(/\u00A0/g, ' ')
    .trim();
}


function cleanEmail_(value) {
  return cleanText_(value)
    .replace(/\s+/g, '')
    .toLowerCase();
}


function cleanKey_(value) {
  return cleanText_(value)
    .replace(/\s+/g, '')
    .toUpperCase();
}


function isYes_(value) {
  const normalized = cleanKey_(value);

  return [
    'SI',
    'SÍ',
    'YES',
    'TRUE',
    '1'
  ].includes(normalized);
}


/* =========================================================
   TESTS
   ========================================================= */

function testUserAccess_() {
  const email = 'dferrando@levitec.es';
  const user = getUserProfile_(email);
  const permissions = user ? getUserPermissions_(user.role) : [];
  const projects = user ? getUserProjects_(email, user.role) : [];

  Logger.log(JSON.stringify({
    user: user,
    projects: projects,
    permissions: permissions,
    modules: user ? buildModuleAccess_(permissions, user.role) : {}
  }, null, 2));
}
// Añade temporalmente esta función al Code.gs de Site Control.
// Ejecútala desde el editor de Apps Script. NO es necesario desplegarla.
// No modifica datos ni envía correos.
function diagnosticarDestinatariosZAZ091_() {
  const projectId = 'ZAZ091';
  const users = readTable_(SHEETS.USERS);
  const assignments = readUserProjectAssignments_();
  Logger.log('Encabezados USUARIO_PROYECTO: ' +
    getSheet_(SHEETS.USER_PROJECT).getRange(1, 1, 1,
      getSheet_(SHEETS.USER_PROJECT).getLastColumn()).getDisplayValues()[0].join(' | '));
  const assignedEmails = new Set(assignments
    .filter(row => isYes_(row.ACTIVO) && cleanKey_(row.PROYECTO_ID) === projectId)
    .map(row => cleanEmail_(row.EMAIL)));
  const report = users.map(row => ({
    email: cleanEmail_(row.EMAIL),
    activo: isYes_(row.ACTIVO),
    notificarPedidos: isYes_(row.NOTIFICAR_PEDIDOS),
    asignadoAZAZ091: assignedEmails.has(cleanEmail_(row.EMAIL)),
    emailEmpresaInformado: !!cleanEmail_(row.EMAIL_EMPRESA),
    elegible: isYes_(row.ACTIVO) && isYes_(row.NOTIFICAR_PEDIDOS) && assignedEmails.has(cleanEmail_(row.EMAIL))
  }));
  Logger.log(JSON.stringify(report, null, 2));
  Logger.log('Destinatarios detectados: ' + JSON.stringify(purchaseAdministrationRecipients_(projectId)));
}


/* =========================================================
   MECHANICAL / PLANOS - additive, project-scoped, audited
   No existing submittal or FOK data is modified.
   ========================================================= */
const DRAWING_HEADERS_ = [
 'PLANO_ID','PROYECTO_ID','CODIGO','TITULO','TIPO','DISCIPLINA','ZONA',
 'REVISION','ESTADO','ESTADO_CDE','DELINEANTE','INGENIERO','RESPONSABLE_DESBLOQUEO',
 'FECHA_LIMITE','RUTA','REFERENCIA_SUBMITTAL','NOTAS','APROBACION_ARUP_EVIDENCIA',
 'ORIGEN','ACTIVO','CREADO_POR','FECHA_CREACION','MODIFICADO_POR','FECHA_MODIFICACION','SUBMITTAL_REQUERIDO'
];
const DRAWING_HISTORY_HEADERS_ = [
 'EVENTO_ID','PLANO_ID','PROYECTO_ID','FECHA','ACTOR','TIPO_EVENTO',
 'ESTADO_ANTERIOR','ESTADO_NUEVO','REVISION_ANTERIOR','REVISION_NUEVA','DETALLE'
];
const DRAWING_MILESTONE_HEADERS_ = ['PROYECTO_ID','HITO_ID','PLANO_ID','ACTIVO','FECHA_MODIFICACION','MODIFICADO_POR'];
const DRAWING_STATES_ = [
 'PENDIENTE','EN_DESARROLLO','BORRADOR_ENTREGADO','REVISION_INTERNA',
 'VALIDADO_INTERNAMENTE','SUBMITTADO','APROBADO_ARUP','RECHAZADO_ARUP','BLOQUEADO'
];
function drawingEnsure_() {
  const ss = getDb_();
  [[SHEETS.DRAWINGS,DRAWING_HEADERS_],[SHEETS.DRAWING_HISTORY,DRAWING_HISTORY_HEADERS_],
   [SHEETS.MILESTONE_DRAWINGS,DRAWING_MILESTONE_HEADERS_]].forEach(pair => {
    let sh=ss.getSheetByName(pair[0]);
    if(!sh) { sh=ss.insertSheet(pair[0]); sh.getRange(1,1,1,pair[1].length).setValues([pair[1]]); sh.setFrozenRows(1); }
    else {
      const current=sh.getRange(1,1,1,Math.max(1,sh.getLastColumn())).getDisplayValues()[0].map(cleanKey_);
      pair[1].forEach(header => { if(!current.includes(header)) { if(header==='SUBMITTAL_REQUERIDO' && pair[0]===SHEETS.DRAWINGS) { sh.getRange(1,sh.getLastColumn()+1).setValue(header); current.push(header); } else throw new Error('Esquema incompatible en '+pair[0]+': falta '+header); } });
    }
  });
}
function drawingClassify_(code, flag) {
  const segments=cleanKey_(code).split('-');
  const isXX=segments.includes('XX'),isCM=segments.includes('CM');
  if(isXX===isCM) throw new Error('El código debe contener el segmento XX (ARUP) o CM (Levitec).');
  if(isXX) return {type:'ARUP_REFERENCIA',required:'SI'};
  if(!['SI','NO'].includes(cleanKey_(flag))) throw new Error('Indica si el plano CM requiere submittal.');
  return {type:cleanKey_(flag)==='SI'?'LEVITEC_SUBMITTAL':'LEVITEC_INTERNO',required:cleanKey_(flag)};
}
function drawingRequired_(d) {
  if(d.type==='ARUP_REFERENCIA' || d.TIPO==='ARUP_REFERENCIA') return true;
  return d.submittalRequired==='SI' || d.SUBMITTAL_REQUERIDO==='SI' ||
    (d.type==='LEVITEC_SUBMITTAL' || d.TIPO==='LEVITEC_SUBMITTAL');
}
function drawingRole_(session) {
  return cleanKey_(session.user.role);
}
function drawingCanEdit_(session) {
  return ['ADMIN','PROJECT_MANAGER','SITE_MANAGER','ENGINEER','DRAUGHTSMAN','DELINEANTE','BIM'].includes(drawingRole_(session));
}
function drawingCanValidate_(session) {
  return ['ADMIN','PROJECT_MANAGER','ENGINEER'].includes(drawingRole_(session));
}
function drawingNow_() { return Utilities.formatDate(new Date(), Session.getScriptTimeZone()||'Europe/Madrid','yyyy-MM-dd HH:mm:ss'); }
function drawingFindRow_(sh, drawingId) {
  const values=sh.getDataRange().getDisplayValues();
  const h=headerMap_(values[0]);
  for(let i=1;i<values.length;i++) if(cleanText_(values[i][h.PLANO_ID])===drawingId) {
    const data={}; Object.keys(h).forEach(k=>data[k]=values[i][h[k]]);
    return {number:i+1,data,headers:h};
  }
  return null;
}
function mechanicalDrawingList_(p) {
  const session=requireAuthenticatedUser_(p,'MECHANICAL_VIEW');
  const projectId=cleanKey_(parsePayload_(p.payload).projectId);
  requireProjectAccess_(session,projectId);
  drawingEnsure_();
  const drawings=readTable_(SHEETS.DRAWINGS).filter(x=>cleanKey_(x.PROYECTO_ID)===projectId && cleanKey_(x.ACTIVO||'SI')!=='NO')
   .map(x=>({id:x.PLANO_ID,projectId:x.PROYECTO_ID,code:x.CODIGO,title:x.TITULO,type:x.TIPO,
     discipline:x.DISCIPLINA,zone:x.ZONA,revision:x.REVISION,status:x.ESTADO,cdeStatus:x.ESTADO_CDE,
     draughtsman:x.DELINEANTE,engineer:x.INGENIERO,unblockOwner:x.RESPONSABLE_DESBLOQUEO,
     deadline:x.FECHA_LIMITE,path:x.RUTA,submittalRef:x.REFERENCIA_SUBMITTAL,notes:x.NOTAS,
     evidence:x.APROBACION_ARUP_EVIDENCIA,source:x.ORIGEN,submittalRequired:x.TIPO==='ARUP_REFERENCIA'?'SI':cleanKey_(x.SUBMITTAL_REQUERIDO||'NO'),updatedAt:x.FECHA_MODIFICACION, drawingPackage:x.DRAWING_PACKAGE||''}));
  const ids=new Set(drawings.map(x=>x.id));
  const links=readTable_(SHEETS.MILESTONE_DRAWINGS)
    .filter(x=>cleanKey_(x.PROYECTO_ID)===projectId && cleanKey_(x.ACTIVO||'SI')!=='NO' && ids.has(x.PLANO_ID))
    .map(x=>({drawingId:x.PLANO_ID,milestoneId:x.HITO_ID}));
  return {ok:true,projectId,drawings,links,canEdit:drawingCanEdit_(session),canValidate:drawingCanValidate_(session)};
}
function mechanicalDrawingHistory_(p) {
  const session=requireAuthenticatedUser_(p,'MECHANICAL_VIEW');
  const d=parsePayload_(p.payload),projectId=cleanKey_(d.projectId),drawingId=cleanText_(d.drawingId);
  requireProjectAccess_(session,projectId);
  if(!drawingId) throw new Error('Falta el identificador del plano.');
  drawingEnsure_();
  const found=drawingFindRow_(getSheet_(SHEETS.DRAWINGS),drawingId);
  if(!found || cleanKey_(found.data.PROYECTO_ID)!==projectId) throw new Error('Plano no encontrado en este proyecto.');
  const history=readTable_(SHEETS.DRAWING_HISTORY)
    .filter(x=>cleanKey_(x.PROYECTO_ID)===projectId && cleanText_(x.PLANO_ID)===drawingId)
    .map(x=>({drawingId:x.PLANO_ID,at:x.FECHA,actor:x.ACTOR,event:x.TIPO_EVENTO,
      from:x.ESTADO_ANTERIOR,to:x.ESTADO_NUEVO,oldRevision:x.REVISION_ANTERIOR,
      revision:x.REVISION_NUEVA,detail:x.DETALLE}));
  return {ok:true,projectId,drawingId,history};
}
function mechanicalDrawingSave_(p) {
  const session=requireAuthenticatedUser_(p,'MECHANICAL_VIEW');
  if(!drawingCanEdit_(session)) throw new Error('No tienes permiso para editar planos.');
  const d=parsePayload_(p.payload),projectId=cleanKey_(d.projectId);
  requireProjectAccess_(session,projectId);
  if(projectId!=='ZAZ081' && projectId!=='ZAZ091') throw new Error('Proyecto de planos no habilitado.');
  const code=cleanText_(d.code),title=cleanText_(d.title),status=cleanKey_(d.status||'PENDIENTE');
  if(!code || !title) throw new Error('Código y título son obligatorios.');
  if(!DRAWING_STATES_.includes(status)) throw new Error('Estado de plano no válido.');
  const revision=cleanText_(d.revision),evidence=cleanText_(d.evidence);
  if(cleanText_(d.deadline)) validateBusinessDateSC3_(d.deadline,'La fecha límite');
  const classification=drawingClassify_(code,d.submittalRequired||'NO');
  if(classification.type==='ARUP_REFERENCIA' && ['EN_DESARROLLO','BORRADOR_ENTREGADO','REVISION_INTERNA','VALIDADO_INTERNAMENTE'].includes(status)) throw new Error('Los planos XX son originales ARUP: no participan en delineación o validación interna Levitec. Sí requieren submittal.');
  if(classification.required==='NO' && ['SUBMITTADO','APROBADO_ARUP','RECHAZADO_ARUP'].includes(status)) throw new Error('Activa Requiere submittal antes de utilizar estados de revisión ARUP.');
  if(status==='VALIDADO_INTERNAMENTE' && !drawingCanValidate_(session)) throw new Error('La validación interna corresponde a un ingeniero o PM.');
  if(status==='APROBADO_ARUP' && !evidence) throw new Error('Indica referencia o evidencia documental de la aprobación ARUP.');
  if(code.length>160 || title.length>500 || cleanText_(d.notes).length>4000) throw new Error('Longitud de campos excedida.');
  const lock=LockService.getScriptLock(); if(!lock.tryLock(20000)) throw new Error('Otra edición en curso.');
  try {
    drawingEnsure_(); const sh=getSheet_(SHEETS.DRAWINGS);
    const id=cleanText_(d.id); const old=id?drawingFindRow_(sh,id):null;
    if(id && !old) throw new Error('Plano no encontrado. Actualiza el listado.');
    if(old && cleanKey_(old.data.PROYECTO_ID)!==projectId) throw new Error('Plano de otro proyecto.');
    if(old && cleanKey_(old.data.CODIGO)!==cleanKey_(code)) throw new Error('El código documental es inmutable. Crea un registro nuevo para un código distinto.');
    if(old && cleanText_(d.expectedUpdatedAt)!==cleanText_(old.data.FECHA_MODIFICACION))
      throw new Error('El plano fue modificado por otra persona. Actualiza antes de guardar.');
    const duplicate=readTable_(SHEETS.DRAWINGS).some(x=>cleanKey_(x.PROYECTO_ID)===projectId &&
      cleanKey_(x.CODIGO)===cleanKey_(code) && cleanText_(x.PLANO_ID)!==id && cleanKey_(x.ACTIVO||'SI')!=='NO');
    if(duplicate) throw new Error('Ya existe un plano activo con ese código en el proyecto.');
    const prev=old?old.data:{};
    if(old && cleanText_(prev.REVISION)!==revision && status==='APROBADO_ARUP')
      throw new Error('Nueva revisión: debe registrarse y aprobarse documentalmente antes de marcar APROBADO_ARUP.');
    if(old && !drawingCanValidate_(session) && status==='VALIDADO_INTERNAMENTE')
      throw new Error('La validación interna corresponde a un ingeniero o PM.');
    if(old && cleanKey_(prev.SUBMITTAL_REQUERIDO)==='SI' && classification.required==='NO' && ['SUBMITTADO','APROBADO_ARUP','RECHAZADO_ARUP'].includes(cleanKey_(prev.ESTADO))) throw new Error('No se puede retirar el requisito de submittal de un plano ya enviado o revisado por ARUP sin gestionar previamente su situación documental.');
    if(old && cleanKey_(prev.SUBMITTAL_REQUERIDO||'NO')==='NO' && classification.required==='SI' && status==='APROBADO_ARUP') throw new Error('La conversión a plano para submittal requiere envío y respuesta documental de ARUP.');
    const now=drawingNow_(),drawingId=old?id:'PL-'+projectId+'-'+Utilities.getUuid().slice(0,12).toUpperCase();
    const data={PLANO_ID:drawingId,PROYECTO_ID:projectId,CODIGO:code,TITULO:title,
      TIPO:classification.type,SUBMITTAL_REQUERIDO:classification.required,DISCIPLINA:'MECHANICAL',ZONA:cleanText_(d.zone),
      REVISION:revision,ESTADO:status,ESTADO_CDE:cleanText_(d.cdeStatus),
      DELINEANTE:cleanText_(d.draughtsman),INGENIERO:cleanText_(d.engineer),
      RESPONSABLE_DESBLOQUEO:cleanText_(d.unblockOwner),FECHA_LIMITE:cleanText_(d.deadline),
      RUTA:cleanText_(d.path),REFERENCIA_SUBMITTAL:cleanText_(d.submittalRef),
      NOTAS:cleanText_(d.notes),APROBACION_ARUP_EVIDENCIA:evidence,
      ORIGEN:old?prev.ORIGEN:cleanText_(d.source||'SITE_CONTROL'),ACTIVO:'SI',
      CREADO_POR:old?prev.CREADO_POR:session.user.email,FECHA_CREACION:old?prev.FECHA_CREACION:now,
      MODIFICADO_POR:session.user.email,FECHA_MODIFICACION:now};
    if(old) {
      const row=sh.getRange(old.number,1,1,sh.getLastColumn()).getValues()[0];
      Object.keys(data).forEach(k=>row[old.headers[k]]=data[k]);
      sh.getRange(old.number,1,1,row.length).setValues([row]);
    } else appendRowByHeaders_(sh,data);
    appendRowByHeaders_(getSheet_(SHEETS.DRAWING_HISTORY),{
      EVENTO_ID:Utilities.getUuid(),PLANO_ID:drawingId,PROYECTO_ID:projectId,FECHA:now,
      ACTOR:session.user.email,TIPO_EVENTO:old?'ACTUALIZACION':'CREACION',
      ESTADO_ANTERIOR:prev.ESTADO||'',ESTADO_NUEVO:status,
      REVISION_ANTERIOR:prev.REVISION||'',REVISION_NUEVA:revision,
      DETALLE:[cleanText_(d.changeReason)||'Actualización de registro',old && cleanKey_(prev.SUBMITTAL_REQUERIDO||'NO')!==classification.required ? 'Cambio requisito submittal: '+cleanKey_(prev.SUBMITTAL_REQUERIDO||'NO')+' -> '+classification.required : ''].filter(Boolean).join(' | ')});
    return {ok:true,message:'Plano guardado correctamente.',drawingId};
  } finally {lock.releaseLock();}
}
function mechanicalDrawingMilestonesSave_(p) {
  const session=requireAuthenticatedUser_(p,'MECHANICAL_VIEW');
  if(!drawingCanEdit_(session)) throw new Error('No tienes permiso para asociar hitos.');
  const d=parsePayload_(p.payload),projectId=cleanKey_(d.projectId),id=cleanText_(d.drawingId);
  requireProjectAccess_(session,projectId);drawingEnsure_();
  const found=drawingFindRow_(getSheet_(SHEETS.DRAWINGS),id);
  if(!found || cleanKey_(found.data.PROYECTO_ID)!==projectId) throw new Error('Plano no encontrado.');
  const validMilestones=new Set(readTable_(SHEETS.CONSTRUCTION_MILESTONES)
    .filter(x=>cleanKey_(x.PROYECTO_ID)===projectId && cleanKey_(x.ACTIVO||'SI')!=='NO')
    .map(x=>cleanText_(x.HITO_ID)));
  const desired=[...new Set((Array.isArray(d.milestoneIds)?d.milestoneIds:[]).map(cleanText_).filter(Boolean))];
  if(desired.some(x=>!validMilestones.has(x))) throw new Error('Se ha indicado un hito que no pertenece al proyecto.');
  const lock=LockService.getScriptLock();if(!lock.tryLock(20000)) throw new Error('Otra edición en curso.');
  try {
    const sh=getSheet_(SHEETS.MILESTONE_DRAWINGS),rows=sh.getDataRange().getDisplayValues(),h=headerMap_(rows[0]);
    const now=drawingNow_();const seen=new Set();
    for(let i=1;i<rows.length;i++) if(cleanKey_(rows[i][h.PROYECTO_ID])===projectId && cleanText_(rows[i][h.PLANO_ID])===id) {
      const milestone=cleanText_(rows[i][h.HITO_ID]);
      const active=desired.includes(milestone)&&!seen.has(milestone);if(active) seen.add(milestone);
      sh.getRange(i+1,h.ACTIVO+1).setValue(active?'SI':'NO');
      sh.getRange(i+1,h.FECHA_MODIFICACION+1).setValue(now);
      sh.getRange(i+1,h.MODIFICADO_POR+1).setValue(session.user.email);
    }
    desired.filter(x=>!seen.has(x)).forEach(milestone=>appendRowByHeaders_(sh,{
      PROYECTO_ID:projectId,HITO_ID:milestone,PLANO_ID:id,ACTIVO:'SI',
      FECHA_MODIFICACION:now,MODIFICADO_POR:session.user.email}));
    appendRowByHeaders_(getSheet_(SHEETS.DRAWING_HISTORY),{
      EVENTO_ID:Utilities.getUuid(),PLANO_ID:id,PROYECTO_ID:projectId,FECHA:now,
      ACTOR:session.user.email,TIPO_EVENTO:'HITOS',DETALLE:desired.join(', ')||'Sin hitos'});
    return {ok:true,message:'Asociaciones de hitos guardadas.'};
  } finally {lock.releaseLock();}
}

/** Asociaciones desde un hito, guardadas en una sola operación. No altera otros hitos. */
function mechanicalMilestoneDrawingsSaveBatch_(p) {
  const session=requireAuthenticatedUser_(p,'MECHANICAL_VIEW');
  if(!drawingCanEdit_(session)) throw new Error('Sin permiso para asociar planos.');
  const d=parsePayload_(p.payload),projectId=cleanKey_(d.projectId),milestoneId=cleanText_(d.milestoneId);
  requireProjectAccess_(session,projectId);
  drawingEnsure_();
  const validMilestone=readTable_(SHEETS.CONSTRUCTION_MILESTONES).some(x=>
    cleanKey_(x.PROYECTO_ID)===projectId && cleanText_(x.HITO_ID)===milestoneId && cleanKey_(x.ACTIVO||'SI')!=='NO');
  if(!validMilestone) throw new Error('Hito inexistente o ajeno al proyecto.');
  const drawingIds=[...new Set((Array.isArray(d.drawingIds)?d.drawingIds:[]).map(cleanText_).filter(Boolean))];
  const validIds=new Set(readTable_(SHEETS.DRAWINGS).filter(x=>cleanKey_(x.PROYECTO_ID)===projectId && cleanKey_(x.ACTIVO||'SI')!=='NO').map(x=>cleanText_(x.PLANO_ID)));
  if(drawingIds.some(id=>!validIds.has(id))) throw new Error('Algún plano no pertenece al proyecto.');
  const lock=LockService.getScriptLock();if(!lock.tryLock(20000)) throw new Error('Otra operación en curso.');
  try {
    const sh=getSheet_(SHEETS.MILESTONE_DRAWINGS),rows=sh.getDataRange().getValues(),h=headerMap_(rows[0]);
    const now=drawingNow_(),wanted=new Set(drawingIds),seen=new Set();let changed=false;
    for(let i=1;i<rows.length;i++) {
      const row=rows[i];
      if(cleanKey_(row[h.PROYECTO_ID])!==projectId || cleanText_(row[h.HITO_ID])!==milestoneId) continue;
      const id=cleanText_(row[h.PLANO_ID]),active=wanted.has(id)&&!seen.has(id);
      if(active)seen.add(id);
      if(cleanKey_(row[h.ACTIVO])===(active?'SI':'NO')) continue;
      row[h.ACTIVO]=active?'SI':'NO';row[h.FECHA_MODIFICACION]=now;row[h.MODIFICADO_POR]=session.user.email;
      changed=true;
    }
    if(changed && rows.length>1) sh.getRange(2,1,rows.length-1,rows[0].length).setValues(rows.slice(1));
    const toAdd=drawingIds.filter(id=>!seen.has(id));
    for(const id of toAdd) appendRowByHeaders_(sh,{PROYECTO_ID:projectId,HITO_ID:milestoneId,PLANO_ID:id,
      ACTIVO:'SI',FECHA_MODIFICACION:now,MODIFICADO_POR:session.user.email});
    return {ok:true,projectId,milestoneId,drawingIds,message:'Asociaciones guardadas.'};
  } finally {lock.releaseLock();}
}




/* =========================================================
   SITE CONTROL -> WAREHOUSE · CONFIRMED ORDER BRIDGE v1.12.0
   - Upsert by REQUEST_ID, never creates warehouse receipts.
   - Existing receipts remain authoritative in Warehouse.
   - The scheduled worker scans confirmed orders and retries from a durable outbox.
   ========================================================= */
const WAREHOUSE_SYNC_SHEET = 'WAREHOUSE_ORDER_OUTBOX';
const WAREHOUSE_SYNC_PAYLOAD = ['PEDIDO_1','PEDIDO_2','PEDIDO_3','PEDIDO_4'];
const WAREHOUSE_SYNC_HEADERS = ['REQUEST_ID','PROYECTO_ID','HASH','REVISION','ESTADO','INTENTOS','PROXIMO_MS','ACTUALIZADO_MS','ERROR','OPERACION',...WAREHOUSE_SYNC_PAYLOAD];
const WAREHOUSE_SYNC_HANDLER = 'warehouseSyncConfirmedOrdersScheduled_';

function warehouseOutbox_(create){
  const db=getDb_();
  let sh=db.getSheetByName(WAREHOUSE_SYNC_SHEET);
  if(!sh && create) sh=db.insertSheet(WAREHOUSE_SYNC_SHEET);
  if(!sh) return {sheet:null,records:new Map()};
  if(!sh.getLastRow() && create){
    sh.getRange(1,1,1,WAREHOUSE_SYNC_HEADERS.length).setValues([WAREHOUSE_SYNC_HEADERS]);
    sh.setFrozenRows(1);
  }
  const values=sh.getDataRange().getValues();
  if(values[0].length!==WAREHOUSE_SYNC_HEADERS.length || WAREHOUSE_SYNC_HEADERS.some((h,i)=>values[0][i]!==h))
    throw new Error('Esquema de WAREHOUSE_ORDER_OUTBOX incompatible.');
  const records=new Map();
  values.slice(1).forEach((row,i)=>{
    if(!row[0]) return;
    const record=Object.fromEntries(WAREHOUSE_SYNC_HEADERS.map((key,j)=>[key,row[j]]));
    record.row=i+2;
    if(records.has(String(record.REQUEST_ID))) throw new Error('Identificador duplicado en WAREHOUSE_ORDER_OUTBOX.');
    records.set(String(record.REQUEST_ID),record);
  });
  return {sheet:sh,records};
}
function warehouseOutboxSave_(outbox,record){
  const row=record.row || outbox.sheet.getLastRow()+1;
  if(row>outbox.sheet.getMaxRows()) outbox.sheet.insertRowsAfter(row-1,1);
  const textCell=v=>typeof v==='string' && /^[\s\u0000-\u0020]*[=+@-]/.test(v) ? "'"+v : v;
  outbox.sheet.getRange(row,1,1,WAREHOUSE_SYNC_HEADERS.length)
    .setValues([WAREHOUSE_SYNC_HEADERS.map(key=>textCell(record[key] ?? ''))]);
  SpreadsheetApp.flush();
  record.row=row;
  outbox.records.set(record.REQUEST_ID,record);
}
function warehouseSyncHash_(value){
  const bytes=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,JSON.stringify(value));
  return Utilities.base64EncodeWebSafe(bytes);
}
function warehouseSyncOrderFromRow_(row){
  const requestId=cleanText_(row.REQUEST_ID);
  const projectId=cleanKey_(row.PROYECTO_ID);
  const raw=safeJsonParse_(row.MATERIALES_JSON,[]);
  if(!Array.isArray(raw)||!raw.length)throw new Error('El pedido no contiene líneas de material.');
  const lines=raw.map((item,i)=>{
    const reference=cleanText_(item.reference),description=cleanText_(item.description);
    const rawQty=String(item.quantity||'').replace(/\s/g,'');
    const qtyText=/^\d{1,3}(\.\d{3})+(,\d+)?$/.test(rawQty) ? rawQty.replace(/\./g,'').replace(',','.') : rawQty.replace(',','.');
    const quantity=Number(qtyText);
    if(!reference||!description)throw new Error('Línea '+(i+1)+': referencia y descripción obligatorias para Warehouse.');
    if(!Number.isFinite(quantity)||quantity<=0)throw new Error('Línea '+(i+1)+': cantidad inválida ('+String(item.quantity||'')+').');
    return {lineId:String(i+1),reference:reference,description:description,unit:cleanText_(item.unit)||'ud',quantity:quantity};
  });
  return {requestId:requestId,projectId:projectId,poNumber:cleanText_(row.PO_NUMERO),supplier:cleanText_(row.PROVEEDOR),family:cleanText_(row.FAMILIA),expectedDeliveryDate:cleanText_(row.FECHA_ENTREGA_PREVISTA),status:'CONFIRMADO_PROVEEDOR',lines:lines};
}
function warehouseSyncCandidates_(rows,outbox,legacy){
  const counts=new Map();
  for(const row of rows){
    const id=cleanText_(row.REQUEST_ID);
    counts.set(id,(counts.get(id)||0)+1);
  }
  const candidates=[];
  for(const row of rows){
    if(cleanKey_(row.ESTADO)!=='CONFIRMADO_PROVEEDOR') continue;
    const id=cleanText_(row.REQUEST_ID),project=cleanKey_(row.PROYECTO_ID);
    if(!id || counts.get(id)>1){
      console.error(JSON.stringify({event:'warehouse_order_invalid_id',requestId:id,projectId:project}));
      continue;
    }
    let order,error,hash;
    try{
      order=warehouseSyncOrderFromRow_(row);
      hash=warehouseSyncHash_(order);
    }catch(e){
      error=String(e.message||e);
      hash=warehouseSyncHash_([project,row.MATERIALES_JSON]);
    }
    const prev=outbox.records.get(id);
    if(prev && ['ENVIANDO','REINTENTO'].includes(prev.ESTADO)){
      // Un plan interrumpido conserva su cuerpo exacto aunque el pedido de origen cambie.
      const payload=WAREHOUSE_SYNC_PAYLOAD.map(key=>String(prev[key]||'').slice(2)).join('');
      const priorOrder=JSON.parse(payload);
      if(priorOrder.requestId!==id || warehouseSyncHash_(priorOrder)!==prev.HASH)
        throw new Error('La intención guardada no coincide con su hash: '+id);
      candidates.push({order:priorOrder,record:{...prev}});
      continue;
    }
    if(!prev && legacy.get(id)===hash && !error) continue;
    if(prev && prev.HASH===hash && ['OK','CONFLICTO','DATOS_INVALIDOS'].includes(prev.ESTADO)) continue;
    const same=prev && prev.HASH===hash;
    candidates.push({order,error,record:{
      row:prev?.row,REQUEST_ID:id,PROYECTO_ID:project,HASH:hash,
      REVISION:same ? Number(prev.REVISION) : Math.max(Date.now(),Number(prev?.REVISION||0)+1),
      INTENTOS:same ? Number(prev.INTENTOS||0) : 0,
      PROXIMO_MS:same ? Number(prev.PROXIMO_MS||0) : 0,
      ACTUALIZADO_MS:Number(prev?.ACTUALIZADO_MS||0)
    }});
  }
  return candidates.sort((a,b)=>a.record.PROXIMO_MS-b.record.PROXIMO_MS ||
    a.record.ACTUALIZADO_MS-b.record.ACTUALIZADO_MS);
}

function warehouseSyncConfirmedOrders_(p){
  const session=requireAuthenticatedUser_(p,'CORE_VIEW');
  const role=cleanKey_(session.user.role);
  if(!['ADMIN','PROJECT_MANAGER','SITE_MANAGER','ADMINISTRATION'].includes(role)&&!session.permissions.includes('PURCHASE_MANAGE'))
    throw new Error('No tienes permiso para consultar la sincronización.');
  const projectId=cleanKey_(parsePayload_(p.payload).projectId);
  requireProjectAccess_(session,projectId);
  const rows=readTable_(SHEETS.PURCHASE_REQUESTS).filter(r=>cleanKey_(r.PROYECTO_ID)===projectId && cleanKey_(r.ESTADO)==='CONFIRMADO_PROVEEDOR');
  const outbox=warehouseOutbox_(false),legacy=warehouseLegacySuccesses_();
  const results=rows.map(row=>{
    const requestId=cleanText_(row.REQUEST_ID);
    const record=outbox.records.get(requestId);
    try{
      const hash=warehouseSyncHash_(warehouseSyncOrderFromRow_(row));
      if(record && (record.HASH===hash || ['ENVIANDO','REINTENTO'].includes(record.ESTADO))){
        return {requestId,status:record.ESTADO,error:record.ERROR,operationId:record.OPERACION};
      }
      return {requestId,status:!record && legacy.get(requestId)===hash ? 'OK' : 'PENDIENTE'};
    }catch(e){return {requestId,status:'DATOS_INVALIDOS',error:String(e.message||e)};}
  });
  const synced=results.filter(r=>r.status==='OK').length;
  const failed=results.filter(r=>r.error).length;
  return {ok:true,projectId,synced,failed,results:results.filter(r=>r.error).slice(0,12),
    message:(PropertiesService.getScriptProperties().getProperty('WAREHOUSE_AUTO_SYNC')==='ON'?'':'Envío automático desactivado. ')+synced+' sincronizados · '+(results.length-synced)+' pendientes o con incidencias · '+failed+' con detalle.'};
}
function warehouseLegacySuccesses_(){
  if(!getDb_().getSheetByName('WAREHOUSE_ORDER_SYNC')) return new Map();
  const rows=readTable_('WAREHOUSE_ORDER_SYNC');
  const hashes=new Map(),seen=new Set();
  for(const row of rows){
    const id=cleanText_(row.REQUEST_ID);
    if(seen.has(id)) hashes.delete(id);
    else if(row.ESTADO==='OK') hashes.set(id,cleanText_(row.HASH));
    seen.add(id);
  }
  return hashes;
}
function warehouseOrderProgress_(p){
  const session=requireAuthenticatedUser_(p,'DELIVERY_VIEW');
  const payload=parsePayload_(p.payload),projectId=cleanKey_(payload.projectId);
  requireProjectAccess_(session,projectId);
  const remote=warehouseApiCall_('orderProgress',{projectId:projectId});
  if(!Array.isArray(remote.orders)) throw new Error('Warehouse devolvió una lista de pedidos no válida.');
  return {ok:true,projectId,orders:remote.orders};
}
// Instalación desde el editor, con una única cuenta operadora.
function warehouseInstallAutomaticSync_(){
  const triggers=ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()===WAREHOUSE_SYNC_HANDLER);
  const next=ScriptApp.newTrigger(WAREHOUSE_SYNC_HANDLER).timeBased().everyMinutes(1).create();
  triggers.forEach(t=>ScriptApp.deleteTrigger(t));
  return next.getUniqueId();
}

function warehouseAcquireSyncLease_(props){
  const lock=LockService.getScriptLock();
  if(!lock.tryLock(1000)) return '';
  try{
    const existing=JSON.parse(props.getProperty('WAREHOUSE_SYNC_LEASE')||'null');
    if(existing && existing.until>Date.now()) return '';
    const token=Utilities.getUuid();
    // La reserva supera el máximo de ejecución de Apps Script.
    props.setProperty('WAREHOUSE_SYNC_LEASE',JSON.stringify({token,until:Date.now()+15*60*1000}));
    return token;
  }finally{lock.releaseLock();}
}

function warehouseSyncConfirmedOrdersScheduled_(){
  const started=Date.now(),props=PropertiesService.getScriptProperties();
  if(props.getProperty('WAREHOUSE_AUTO_SYNC')!=='ON') return;
  const token=warehouseAcquireSyncLease_(props);
  if(!token) return;
  try{
    const lock=LockService.getScriptLock();
    if(!lock.tryLock(2000)) return;
    let rows;
    try{rows=readTable_(SHEETS.PURCHASE_REQUESTS);}
    finally{lock.releaseLock();}
    const outbox=warehouseOutbox_(true);
    const candidates=warehouseSyncCandidates_(rows,outbox,warehouseLegacySuccesses_());
    let attempts=0;
    for(const item of candidates){
      if(attempts>=8 || Date.now()-started>45000 || props.getProperty('WAREHOUSE_AUTO_SYNC')!=='ON') break;
      if(item.record.PROXIMO_MS>Date.now()) continue;
      attempts++;
      warehouseSendCandidate_(outbox,item);
    }
    console.info(JSON.stringify({event:'warehouse_sync_batch',candidates:candidates.length,attempts,ms:Date.now()-started}));
  }finally{
    const lock=LockService.getScriptLock();
    if(lock.tryLock(1000)){
      try{
        const lease=JSON.parse(props.getProperty('WAREHOUSE_SYNC_LEASE')||'null');
        if(lease?.token===token) props.deleteProperty('WAREHOUSE_SYNC_LEASE');
      }finally{lock.releaseLock();}
    }
  }
}

function warehouseSendCandidate_(outbox,item){
  const {record,order,error}=item;
  record.ACTUALIZADO_MS=Date.now();
  record.ERROR=error||'';
  if(error){
    record.ESTADO='DATOS_INVALIDOS';
    warehouseOutboxSave_(outbox,record);
    return;
  }
  const payload=JSON.stringify(order);
  const size=40000;
  if(payload.length>WAREHOUSE_SYNC_PAYLOAD.length*size){
    record.ESTADO='DATOS_INVALIDOS';
    record.ERROR='El pedido excede la capacidad del registro de sincronización.';
    warehouseOutboxSave_(outbox,record);
    return;
  }
  WAREHOUSE_SYNC_PAYLOAD.forEach((key,i)=>{
    const part=payload.slice(i*size,(i+1)*size);
    record[key]=part?'J:'+part:'';
  });
  record.INTENTOS++;
  record.ESTADO='ENVIANDO';
  record.PROXIMO_MS=Date.now()+Math.min(30,2**Math.min(5,record.INTENTOS-1))*60000;
  warehouseOutboxSave_(outbox,record);
  try{
    const ack=warehouseApiCall_('upsertOrder',{order,sync:{revision:record.REVISION,hash:record.HASH}});
    if(ack.requestId!==record.REQUEST_ID || ack.revision!==record.REVISION || ack.hash!==record.HASH)
      throw new Error('Warehouse no confirmó la revisión enviada. Comprueba la versión del backend.');
    record.ESTADO='OK';
    record.PROXIMO_MS=0;
    record.OPERACION=ack.operationIdHF4||'';
    WAREHOUSE_SYNC_PAYLOAD.forEach(key=>{record[key]='';});
  }catch(e){
    record.ERROR=String(e.message||e).slice(0,500);
    record.ESTADO=/^CONFLICTO_PEDIDO:/.test(record.ERROR) ? 'CONFLICTO' : 'REINTENTO';
    if(record.ESTADO==='CONFLICTO') WAREHOUSE_SYNC_PAYLOAD.forEach(key=>{record[key]='';});
  }
  warehouseOutboxSave_(outbox,record);
  console.info(JSON.stringify({event:'warehouse_order_sync',requestId:record.REQUEST_ID,
    revision:record.REVISION,attempt:record.INTENTOS,status:record.ESTADO,operationId:record.OPERACION||''}));
}



/** Catálogo ligero. Autorizar siempre, también antes de leer la caché. */
function warehouseReceiptDestinationsRC13_(p){
  const session=requireAuthenticatedUser_(p,'DELIVERY_VIEW');
  const payload=parsePayload_(p.payload),projectId=cleanKey_(payload.projectId);
  requireProjectAccess_(session,projectId);
  const key='receipt-destinations-rc13:'+projectId;let cache=null,config=null;
  try{cache=CacheService.getScriptCache();if(!payload.force){const saved=cache.get(key);if(saved)config=JSON.parse(saved);}}catch(e){config=null;}
  if(!config){
    const remote=warehouseApiCall_('bootstrap',{projectId});
    if(!Array.isArray(remote.warehouses)||!Array.isArray(remote.zones))throw new Error('Warehouse no devolvió un catálogo de destinos válido.');
    config={warehouses:remote.warehouses,zones:remote.zones};
    try{const value=JSON.stringify(config);if(cache&&value.length<80000)cache.put(key,value,60);}catch(e){}
  }
  return {ok:true,projectId,warehouses:config.warehouses,zones:config.zones};
}


// SC-A03: fecha ISO existente en calendario; no impone una política de plazo.
function validateBusinessDateSC3_(value, label) {
  const text = String(value || '').trim();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(text) ? new Date(text + 'T00:00:00Z') : null;
  if (!date || !Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== text) {
    throw new Error((label || 'La fecha') + ' no es una fecha de calendario válida.');
  }
  return text;
}

// MDC: initial additive import; run manually from Apps Script editor.
function importZaz091DrawingRegisterMDC() {
 const lock=LockService.getScriptLock(); lock.waitLock(30000);
 try {
  drawingEnsure_(); const sh=getSheet_(SHEETS.DRAWINGS);
  const rows=MDC_ZAZ091_DATA_; const existing=readTable_(SHEETS.DRAWINGS);
  const known=new Set(mechanicalSubmittalsForProject_('ZAZ091').map(x=>x.technicalNumber));
  const missing=rows.flatMap(x=>x.refs).filter(x=>!known.has(x));
  if(missing.length) Logger.log('Submittals no encontrados: '+[...new Set(missing)].join(', '));
  let headers=sh.getRange(1,1,1,sh.getLastColumn()).getDisplayValues()[0];
  if(!headers.includes('DRAWING_PACKAGE')) {sh.getRange(1,headers.length+1).setValue('DRAWING_PACKAGE');headers.push('DRAWING_PACKAGE');}
  const now=drawingNow_(); const added=[]; const skipped=[];
  rows.forEach(x=>{
   if(existing.some(e=>cleanKey_(e.PROYECTO_ID)==='ZAZ091' && cleanKey_(e.CODIGO)===cleanKey_(x.code))) {skipped.push(x.code);return;}
   const id='PL-ZAZ091-MDC-'+String(added.length+1).padStart(4,'0')+'-'+Utilities.getUuid().slice(0,8);
   const d={PLANO_ID:id,PROYECTO_ID:'ZAZ091',CODIGO:x.code,TITULO:x.title,TIPO:x.code.split('-').includes('CM')?'LEVITEC_SUBMITTAL':'ARUP_REFERENCIA',DISCIPLINA:'MECHANICAL',ZONA:x.zone,REVISION:x.revision,ESTADO:'PENDIENTE',ESTADO_CDE:x.cde,INGENIERO:x.engineer,REFERENCIA_SUBMITTAL:x.refs.join(' | '),NOTAS:x.notes,ORIGEN:'TRACKER_ZAZ091_MDC',ACTIVO:'SI',CREADO_POR:'IMPORT_MDC',FECHA_CREACION:now,MODIFICADO_POR:'IMPORT_MDC',FECHA_MODIFICACION:now,SUBMITTAL_REQUERIDO:'SI',DRAWING_PACKAGE:x.package};
   added.push(headers.map(h=>d[h]||''));
  });
  if(added.length){const range=sh.getRange(sh.getLastRow()+1,1,added.length,headers.length);range.setNumberFormat('@');range.setValues(added);}
  Logger.log(JSON.stringify({added:added.length,skipped:skipped.length}));
 } finally {lock.releaseLock();}
}
const MDC_ZAZ091_DATA_ = [{"code": "ZAZ091-LVT-10-CM-DR-M-20150.1", "title": "GROUND FLOOR ADMINISTRATION SUPPLY AIR LAYOUT - DETAILS", "package": "C01 - OFFICE VENTILATION & DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.02"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20151.1", "title": "GROUND FLOOR ADMINISTRATION RETURN AIR LAYOUT - DETAILS", "package": "C01 - OFFICE VENTILATION & DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.02"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20209.1", "title": "PARTIAL ROOF LEVEL VENTILATION LAYOUT - ADMIN ZONE", "package": "C01 - OFFICE VENTILATION & DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.02"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20209.2", "title": "RED ZONE RISER DUCTS", "package": "C01 - OFFICE VENTILATION & DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.02"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20301", "title": "GROUND FLOOR - DAHU HALL LAYOUT - PHASE 01", "package": "C02 - DAHU HALL DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.03"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20302", "title": "GROUND FLOOR - DAHU HALL LAYOUT - PHASE 02", "package": "C02 - DAHU HALL DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.03"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 02"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20303", "title": "GROUND FLOOR - DAHU HALL LAYOUT - PHASE 03", "package": "C02 - DAHU HALL DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.03"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20304", "title": "GROUND FLOOR - DAHU HALL LAYOUT - PHASE 04", "package": "C02 - DAHU HALL DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.03"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 04"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20305", "title": "GROUND FLOOR - DAHU HALL LAYOUT - Phase 01", "package": "C02 - DAHU HALL DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.03"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20306", "title": "GROUND FLOOR - DAHU HALL LAYOUT - PHASE 06", "package": "C02 - DAHU HALL DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.03"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 06"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20401", "title": "GROUND FLOOR - HRU DUCTS - CATCHER ROOM 1.1", "package": "C03 - HRU DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.04"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20402", "title": "GROUND FLOOR - HRU DUCTS - CATCHER ROOM 1.2", "package": "C03 - HRU DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.04"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20411", "title": "GROUND FLOOR - HRU DUCTS - ELECTRICAL ROOM 1.1", "package": "C03 - HRU DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.04"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20413", "title": "GROUND FLOOR - HRU DUCTS - ELECTRICAL ROOM 1.2", "package": "C03 - HRU DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.04"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20414", "title": "GROUND FLOOR - HRU DUCTS - ELECTRICAL ROOM 1.3", "package": "C03 - HRU DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.04"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 04"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20415", "title": "GROUND FLOOR - HRU DUCTS - ELECTRICAL ROOM 1.4", "package": "C03 - HRU DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.04"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20416", "title": "GROUND FLOOR - HRU DUCTS - ELECTRICAL ROOM 1.5", "package": "C03 - HRU DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.04"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 06"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20417", "title": "GROUND FLOOR - HRU DUCTS - ELECTRICAL ROOM 1.6", "package": "C03 - HRU DUCTWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.04"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 07"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20500.1", "title": "REFRIGERANT AND CONDENSATE LAYOUT - CATCHER 1.1C", "package": "C04 - CRAC REFRIGERANT & CONDENSATE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.05"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20500.2", "title": "REFRIGERANT AND CONDENSATE LAYOUT - CATCHER 1.2C", "package": "C04 - CRAC REFRIGERANT & CONDENSATE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.05"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20501", "title": "REFRIGERANT AND CONDENSATE LAYOUT - ELEC ROOM 1.1", "package": "C04 - CRAC REFRIGERANT & CONDENSATE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.05"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20503", "title": "REFRIGERANT AND CONDENSATE LAYOUT - ELEC ROOM 1.2", "package": "C04 - CRAC REFRIGERANT & CONDENSATE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.05"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20504", "title": "REFRIGERANT AND CONDENSATE LAYOUT - ELEC ROOM 1.3", "package": "C04 - CRAC REFRIGERANT & CONDENSATE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.05"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 04"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20505", "title": "REFRIGERANT AND CONDENSATE LAYOUT - ELEC ROOM 1.4", "package": "C04 - CRAC REFRIGERANT & CONDENSATE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.05"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20506", "title": "REFRIGERANT AND CONDENSATE LAYOUT - ELEC ROOM 1.5", "package": "C04 - CRAC REFRIGERANT & CONDENSATE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.05"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 06"}, {"code": "ZAZ091-LVT-10-CM-DR-M-20507", "title": "REFRIGERANT AND CONDENSATE LAYOUT - ELEC ROOM 1.6", "package": "C04 - CRAC REFRIGERANT & CONDENSATE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.05"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 07"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20109.1", "title": "GROUND FLOOR ADMINISTRATION REFRIGERANT PIPEWORK LAYOUT", "package": "C05 - OFFICE REFRIGERANT PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.06"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20109.2", "title": "GROUND FLOOR ADMINISTRATION REFRIGERANT PIPEWORK LAYOUT - PATINILLO DETAIL", "package": "C05 - OFFICE REFRIGERANT PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.06"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20109.3", "title": "GROUND FLOOR ADMINISTRATION INDUSTRIAL WATER LAYOUT", "package": "C06 - INDUSTRIAL WATER & TANK ZONE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.07"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20110", "title": "GROUND FLOOR MECHANICAL PIPEWORK TANK ZONE", "package": "C06 - INDUSTRIAL WATER & TANK ZONE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.07"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20111.1", "title": "GROUND FLOOR MECHANICAL PIPEWORK TANK ZONE INTERIOR", "package": "C06 - INDUSTRIAL WATER & TANK ZONE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.07"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20111.2", "title": "GROUND FLOOR MECHANICAL PIPEWORK TANK ZONE INTERIOR", "package": "C06 - INDUSTRIAL WATER & TANK ZONE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.07"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20112", "title": "GROUND FLOOR MECHANICAL PIPEWORK TANK ZONE EXTERIOR", "package": "C06 - INDUSTRIAL WATER & TANK ZONE CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.07"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20500.1", "title": "GROUND FLOOR - MECHANICAL PIPEWORK LAYOUT - CATCHER 1.1C", "package": "C07 - TECHNICAL ROOM MECHANICAL PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.08"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20500.2", "title": "GROUND FLOOR - MECHANICAL PIPEWORK LAYOUT - CATCHER 1.2C", "package": "C07 - TECHNICAL ROOM MECHANICAL PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.08"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20500.3", "title": "GROUND FLOOR - MECHANICAL PIPEWORK LAYOUT - HS ROOM", "package": "C07 - TECHNICAL ROOM MECHANICAL PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.08"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20501", "title": "GROUND FLOOR - MECHANICAL PIPEWORK LAYOUT - ELEC ROOM 01", "package": "C07 - TECHNICAL ROOM MECHANICAL PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.08"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20502", "title": "GROUND FLOOR - MECHANICAL PIPEWORK LAYOUT - ELEC ROOM 02", "package": "C07 - TECHNICAL ROOM MECHANICAL PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.08"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 02"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20503", "title": "GROUND FLOOR - MECHANICAL PIPEWORK LAYOUT - ELEC ROOM 03", "package": "C07 - TECHNICAL ROOM MECHANICAL PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.08"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20504", "title": "GROUND FLOOR - MECHANICAL PIPEWORK LAYOUT - ELEC ROOM 04", "package": "C07 - TECHNICAL ROOM MECHANICAL PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.08"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 04"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20505", "title": "GROUND FLOOR - MECHANICAL PIPEWORK LAYOUT - ELEC ROOM 05", "package": "C07 - TECHNICAL ROOM MECHANICAL PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.08"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-P-20506", "title": "GROUND FLOOR - MECHANICAL PIPEWORK LAYOUT - ELEC ROOM 06", "package": "C07 - TECHNICAL ROOM MECHANICAL PIPEWORK CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.08"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 06"}, {"code": "ZAZ091-LVT-10-CM-DR-M-30001.1", "title": "FUEL OIL - CONNECTIONS TO GENERATOR STANDAR TYPES", "package": "C08 - FUEL OIL GENERATOR CONNECTIONS CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.09"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-30001.2", "title": "FUEL OIL - CONNECTIONS TO GENERATOR HS-ROMP12 TYPES", "package": "C08 - FUEL OIL GENERATOR CONNECTIONS CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.09"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-30002.1", "title": "FUEL OIL - GENERATOR BRANCH LAYOUT", "package": "C08 - FUEL OIL GENERATOR CONNECTIONS CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.09"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-30003.1", "title": "MECHANICAL EQUIPMENT - MV ROOM", "package": "C09 - MV ROOM MECHANICAL EQUIPMENT CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.10"], "revision": "C01", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-CM-DR-M-70007", "title": "DAIKIN ITM SCHEMATIC", "package": "C10 - DAIKIN ITM CONTROLS CONSTRUCTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.11"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20100", "title": "OVERALL GROUND FLOOR LVENTILATION LAYOUT", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20101", "title": "PARTIAL GROUND FLOOR VENTILATION LAYOUT 1", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20102", "title": "PARTIAL GROUND FLOOR VENTILATION LAYOUT 2", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20103", "title": "PARTIAL GROUND FLOOR VENTILATION LAYOUT 3", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20104", "title": "PARTIAL GROUND FLOOR VENTILATION LAYOUT 4", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20105", "title": "PARTIAL GROUND FLOOR VENTILATION LAYOUT 5", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20106", "title": "PARTIAL GROUND FLOOR VENTILATION LAYOUT 6", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20107", "title": "PARTIAL GROUND FLOOR VENTILATION LAYOUT 7", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20108", "title": "PARTIAL GROUND FLOOR VENTILATION LAYOUT 8", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20200", "title": "OVERALL ROOF LEVEL VENTILATION LAYOUT", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20201", "title": "PARTIAL ROOF LEVEL VENTILATION LAYOUT 1", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20202", "title": "PARTIAL ROOF LEVEL VENTILATION LAYOUT 2", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20203", "title": "PARTIAL ROOF LEVEL VENTILATION LAYOUT 3", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 03"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20204", "title": "PARTIAL ROOF LEVEL VENTILATION LAYOUT 4", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 03"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20205", "title": "PARTIAL ROOF LEVEL VENTILATION LAYOUT 5", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20206", "title": "PARTIAL ROOF LEVEL VENTILATION LAYOUT 6", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20207", "title": "PARTIAL ROOF LEVEL VENTILATION LAYOUT 7", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20208", "title": "PARTIAL ROOF LEVEL VENTILATION LAYOUT 8", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-50000", "title": "DATA HALL SECTIONS & DETAILS SHEET 1", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-50001", "title": "DATA HALL SECTIONS & DETAILS SHEET 2", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60004", "title": "STANDARD MECHANICAL DETAILS - ROOF EXTRACT FANS", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60005", "title": "DAHU GENERAL ARRANGEMENT DRAWING", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60015", "title": "GROUND FLOOR PRESSURE PROFILE LAYOUT", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70000", "title": "DATA HALL DAHU SCHEMATIC", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 09"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70001", "title": "DATA HALL VENTILATION SCHEMATIC GROUND FLOOR SHEET 1", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 08"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70002", "title": "DATA HALL VENTILATION SCHEMATIC GROUND FLOOR SHEET 2", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 07"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70003", "title": "DATA HALL VENTILATION SCHEMATIC GROUND FLOOR SHEET 3", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 06"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70004", "title": "DATA HALL VENTILATION SCHEMATIC GROUND FLOOR SHEET 4", "package": "P01 - DATA HALL & DAHU VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.12"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20109", "title": "GROUND FLOOR ADMINISTRATION AREA DUCTWORK", "package": "P02 - OFFICE VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.13", "ZAZ091-CAF-10-XX-SU-M-0005.23"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20150", "title": "GROUND FLOOR ADMINISTRATION SUPPLY AIR LAYOUT", "package": "P02 - OFFICE VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.13", "ZAZ091-CAF-10-XX-SU-M-0005.23"], "revision": "C01", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20151", "title": "GROUND FLOOR ADMINISTRATION RETURN AIR LAYOUT", "package": "P02 - OFFICE VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.13", "ZAZ091-CAF-10-XX-SU-M-0005.23"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-20209", "title": "ROOF LEVEL ADMINISTRATION AREA DUCTWORK", "package": "P02 - OFFICE VENTILATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.13"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-30003", "title": "MECHANICAL SERVICES MV ROOM", "package": "P03 - ELECTRICAL ROOMS & MV HVAC DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.14"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-50002", "title": "ELECTRICAL ROOM SECTIONS & DETAILS", "package": "P03 - ELECTRICAL ROOMS & MV HVAC DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.14"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70005", "title": "ELECTRICAL ROOM HVAC SCHEMATIC", "package": "P03 - ELECTRICAL ROOMS & MV HVAC DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.14"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60006", "title": "HOT AISLE RACK CONTAINMENT DETAILS 1", "package": "P04 - HOT AISLE CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.15"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60007", "title": "HOT AISLE RACK CONTAINMENT DETAILS 2", "package": "P04 - HOT AISLE CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.15"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60008", "title": "HOT AISLE RACK CONTAINMENT DETAILS 3", "package": "P04 - HOT AISLE CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.15"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60009", "title": "HOT AISLE RACK CONTAINMENT DETAILS 4", "package": "P04 - HOT AISLE CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.15"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60010", "title": "HOT AISLE RACK CONTAINMENT DETAILS 5", "package": "P04 - HOT AISLE CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.15"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60011", "title": "HOT AISLE RACK CONTAINMENT DETAILS 6", "package": "P04 - HOT AISLE CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.15"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-00-XX-DR-M-00000", "title": "COVER SHEET MECHANICAL SERVICES", "package": "P05 - GENERAL MECHANICAL DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.16"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "SITE", "notes": "None"}, {"code": "ZAZ091-LVT-00-XX-DR-M-00001", "title": "LEGEND OF MECHANICAL SYMBOLS", "package": "P05 - GENERAL MECHANICAL DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.16"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "SITE", "notes": "None"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60000", "title": "STANDARD MECHANICAL DETAILS SHEET 1", "package": "P05 - GENERAL MECHANICAL DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.16"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60001", "title": "STANDARD MECHANICAL DETAILS SHEET 2", "package": "P05 - GENERAL MECHANICAL DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.16"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60002", "title": "STANDARD MECHANICAL DETAILS SHEET 3", "package": "P05 - GENERAL MECHANICAL DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.16"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-60012", "title": "STANDARD MECHANICAL DETAILS SHEET ROOF PRO SYSTEM", "package": "P05 - GENERAL MECHANICAL DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.16"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-21100", "title": "OVERALL GROUND FLOOR LIQUID COOLING PIPEWORK LAYOUT", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-21101", "title": "PARTIAL GROUND FLOOR LIQUID COOLING PIPEWORK LAYOUT 1", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-21103", "title": "PARTIAL GROUND FLOOR LIQUID COOLING PIPEWORK LAYOUT 3", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-21107", "title": "PARTIAL GROUND FLOOR LIQUID COOLING PIPEWORK LAYOUT 7", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 08"}, {"code": "ZAZ091-LVT-10-XX-DR-M-24100", "title": "OVERALL GROUND FLOOR LIQUID COOLING INSTRUMENTATION LAYOUT", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-24101", "title": "PARTIAL GROUND FLOOR LIQUID COOLING INSTRUMENTATION LAYOUT 1", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-24103", "title": "PARTIAL GROUND FLOOR LIQUID COOLING INSTRUMENTATION LAYOUT 3", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-24107", "title": "PARTIAL GROUND FLOOR LIQUID COOLING INSTRUMENTATION LAYOUT 7", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-35001", "title": "MECHANICAL IRHX PIPING COMPOSITE ENLARGED PLANS, SECTIONS & 3D ISOMETRIC VIEW SHEET 1", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-35002", "title": "MECHANICAL IRHX PIPING COMPOSITE ENLARGED PLANS, SECTIONS & 3D ISOMETRIC VIEW SHEET 2", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-35003", "title": "MECHANICAL IRHX PIPING COMPOSITE ENLARGED PLANS, SECTIONS & 3D ISOMETRIC VIEW SHEET 3", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-35100", "title": "LIQUID COOLING SFN ARRANGEMENT - SFN-V1.2-C1", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-35110", "title": "LIQUID COOLING SFN ARRANGEMENT - SFN-V1.2-C2", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-35120", "title": "LIQUID COOLING SFN ARRANGEMENT - SFN-V1.2-C3", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-35130", "title": "LIQUID COOLING SFN ARRANGEMENT - SFN-V1.2-C4", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-35140", "title": "LIQUID COOLING SFN ARRANGEMENT - SFN-V1.2-C5", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-60200", "title": "LIQUID COOLINGDETAILS SHEET 1", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-60210", "title": "LIQUID COOLINGDETAILS SHEET 2", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70060", "title": "MECHANICAL IRHX SCHEMATIC FLOW DIAGRAM GROUND FLOOR SHEET 1", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70070", "title": "MECHANICAL IRHX SCHEMATIC FLOW DIAGRAM GROUND FLOOR SHEET 2", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90080", "title": "LOQUID COOLING EQUIPMENT SCHEDULES SHEET 1", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90090", "title": "LOQUID COOLING EQUIPMENT SCHEDULES SHEET 2", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90100", "title": "LOQUID COOLING EQUIPMENT SCHEDULES SHEET 3", "package": "P06 - LIQUID COOLING DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.17"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-60050", "title": "LIQUID COOLING HOT AISLE RACK CONTAINMENT DETAILS SHEET 1 (1/2)", "package": "P07 - LIQUID COOLING CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.18"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-60051", "title": "LIQUID COOLING HOT AISLE RACK CONTAINMENT DETAILS SHEET 1 (2/2)", "package": "P07 - LIQUID COOLING CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.18"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-60060", "title": "LIQUID COOLING HOT AISLE RACK CONTAINMENT DETAILS SHEET 2 (1/2)", "package": "P07 - LIQUID COOLING CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.18"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-60061", "title": "LIQUID COOLING HOT AISLE RACK CONTAINMENT DETAILS SHEET 2 (2/2)", "package": "P07 - LIQUID COOLING CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.18"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-60070", "title": "LIQUID COOLING HOT AISLE RACK CONTAINMENT DETAILS SHEET 3 (1/2)", "package": "P07 - LIQUID COOLING CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.18"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-60071", "title": "LIQUID COOLING HOT AISLE RACK CONTAINMENT DETAILS SHEET 3 (2/2)", "package": "P07 - LIQUID COOLING CONTAINMENT DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.18"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23100", "title": "OVERALL GROUND FLOOR INSTRUMENTATION LAYOUT", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23101", "title": "PARTIAL GROUND FLOOR INSTRUMENTATION LAYOUT 1", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23102", "title": "PARTIAL GROUND FLOOR INSTRUMENTATION LAYOUT 2", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23103", "title": "PARTIAL GROUND FLOOR INSTRUMENTATION LAYOUT 3", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23104", "title": "PARTIAL GROUND FLOOR INSTRUMENTATION LAYOUT 4", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23105", "title": "PARTIAL GROUND FLOOR INSTRUMENTATION LAYOUT 5", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23106", "title": "PARTIAL GROUND FLOOR INSTRUMENTATION LAYOUT 6", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23107", "title": "PARTIAL GROUND FLOOR INSTRUMENTATION LAYOUT 7", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23108", "title": "PARTIAL GROUND FLOOR INSTRUMENTATION LAYOUT 8", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-23200", "title": "OVERALL ROOF LAYOUT INSTRUMENTATION LAYOUT", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-50006", "title": "BMS PANEL SECTIONS", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70016", "title": "BMS NETWORK TOPOLOGY", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70017", "title": "BMS WIRING DIAGRAM", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70018", "title": "BMS PRESSURE REFERENCE PIPEWORK P&ID", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90008", "title": "BMS EQUIPMENT SCHEDULE", "package": "P08 - BMS & MECHANICAL INSTRUMENTATION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.19"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-30001", "title": "FUEL OIL DISTRIBUTION FLOOR PLANS AND SECTIONS", "package": "P09 - FUEL OIL SYSTEM DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.20"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-30002", "title": "FUEL OIL DISTRIBUTION LAYOUT ", "package": "P09 - FUEL OIL SYSTEM DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.20"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70013", "title": "DIESEL STORAGE SCHEMATIC SHEET 1", "package": "P09 - FUEL OIL SYSTEM DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.20"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70014", "title": "DIESEL STORAGE SCHEMATIC SHEET 2", "package": "P09 - FUEL OIL SYSTEM DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.20"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70015", "title": "DIESEL DISTRIBUTION SCHEMATIC", "package": "P09 - FUEL OIL SYSTEM DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.20"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-50004", "title": "INDUSTRIAL WATER STORAGE & PUMPHOUSE AREA", "package": "P10 - INDUSTRIAL WATER DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.21"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-70000", "title": "INDUSTRIAL WATER STORAGE AND PUMPING AREA", "package": "P10 - INDUSTRIAL WATER DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.21"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-70002", "title": "INDUSTRIAL WATER DISTRIBUTION SCHEMATIC (BUILDING)", "package": "P10 - INDUSTRIAL WATER DISTRIBUTION DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.21"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-24113", "title": "OFFICE AREA - DOMESTIC WATER SERVICES PART PLANS GROUND FLOOR", "package": "P11 - DOMESTIC WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.22"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-24200", "title": "OVERALL ROOF LEVEL DOMESTIC WATER SERVICES LAYOUT", "package": "P11 - DOMESTIC WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.22"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-70003", "title": "DOMESTIC WATER DISTRIBUTION SCHEMATIC (BUILDING)", "package": "P11 - DOMESTIC WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.22"], "revision": "C00", "cde": "REVIEW", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-M-50005", "title": "TYPICAL TOILET CORE DETAILS", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-P-25100", "title": "OVERALL GROUND FLOOR SOILS & WASTE WATER LAYOUT", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-25101", "title": "PARTIAL GROUND FLOOR SOILS & WASTE WATER LAYOUT 01", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-25102", "title": "PARTIAL GROUND FLOOR SOILS & WASTE WATER LAYOUT 02", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-25103", "title": "PARTIAL GROUND FLOOR SOILS & WASTE WATER LAYOUT 03", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-LVT-10-XX-DR-P-25104", "title": "PARTIAL GROUND FLOOR SOILS & WASTE WATER LAYOUT 04", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03"}, {"code": "ZAZ091-CAF-10-XX-DR-P-25105", "title": "PARTIAL GROUND FLOOR SOILS & WASTE WATER LAYOUT 05", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-P-25106", "title": "PARTIAL GROUND FLOOR SOILS & WASTE WATER LAYOUT 06", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-P-25107", "title": "PARTIAL GROUND FLOOR SOILS & WASTE WATER LAYOUT 07", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-P-25108", "title": "PARTIAL GROUND FLOOR SOILS & WASTE WATER LAYOUT 08", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-P-25109", "title": "OFFICE AREA - SOILS & WASTE WATER DRAINAGE PART PLANS GROUND FLOOR", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-25200", "title": "OVERALL ROOF PLAN SOILS & WASTE WATER LAYOUT", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-CAF-10-XX-DR-P-70004", "title": "SOILS AND WASTE WATER SERVICES SCHEMATIC", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "¿¿??", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-90000", "title": "PLUMBING EQUIPMENT SCHEDULE", "package": "P12 - SOILS & WASTE WATER DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.23"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-70019", "title": "REFRIGERANT DISTRIBUTION SCHEMATIC", "package": "P13 - OFFICE REFRIGERANT PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.24"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20109", "title": "GROUND FLOOR ADMINISTRATION MECHANICAL PIPEWORK LAYOUT", "package": "P13 - OFFICE REFRIGERANT PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.24"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20209", "title": "ROOF LEVEL ADMINISTRATION MECHANICAL PIPEWORK LAYOUT", "package": "P13 - OFFICE REFRIGERANT PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.24"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20100", "title": "OVERALL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20101", "title": "PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 1", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20102", "title": "PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 2", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20103", "title": "PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 3", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03 | DUPLICADO FILA 176: {\"code\": \"ZAZ091-LVT-10-XX-DR-P-20103\", \"title\": \"PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 3\", \"package\": \"P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS\", \"refs\": [\"ZAZ091-CAF-10-01-SU-M-0009.25\"], \"revision\": \"\", \"cde\": \"\", \"engineer\": \"Sergio Chinestra\", \"zone\": \"BUILDING\", \"notes\": \"Level 00 | Phase 01\"}"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20104", "title": "PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 4", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 03 | DUPLICADO FILA 177: {\"code\": \"ZAZ091-LVT-10-XX-DR-P-20104\", \"title\": \"PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 4\", \"package\": \"P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS\", \"refs\": [\"ZAZ091-CAF-10-01-SU-M-0009.25\"], \"revision\": \"\", \"cde\": \"\", \"engineer\": \"Sergio Chinestra\", \"zone\": \"BUILDING\", \"notes\": \"Level 00 | Phase 01\"}"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20105", "title": "PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 5", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20106", "title": "PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 6", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20107", "title": "PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 7", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20108", "title": "PARTIAL GROUND FLOOR MECHANICAL PIPEWORK LAYOUT 8", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 00 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-P-20200", "title": "OVERALL ROOF LEVEL MECHANICAL PIPEWORK LAYOUT", "package": "P14 - GENERAL MECHANICAL PIPEWORK DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.25"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "Level 01 | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-50003", "title": "ROOF LEVEL SECTIONS & DETAILS", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90000", "title": "MECHANICAL EQUIPMENT SCHEDULE SHEET 1", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90001", "title": "MECHANICAL EQUIPMENT SCHEDULE SHEET 2", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90002", "title": "MECHANICAL EQUIPMENT SCHEDULE SHEET 3", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90003", "title": "MECHANICAL EQUIPMENT SCHEDULE SHEET 4", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90004", "title": "MECHANICAL EQUIPMENT SCHEDULE SHEET 5", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90005", "title": "MECHANICAL EQUIPMENT SCHEDULE SHEET 6", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90006", "title": "MECHANICAL EQUIPMENT SCHEDULE SHEET 7", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90007", "title": "MECHANICAL EQUIPMENT SCHEDULE SHEET 8", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}, {"code": "ZAZ091-LVT-10-XX-DR-M-90009", "title": "NOISE EMISSION SCHEDULE", "package": "P15 - MECHANICAL EQUIPMENT & ACOUSTICS DRAWINGS", "refs": ["ZAZ091-CAF-10-01-SU-M-0009.26"], "revision": "", "cde": "", "engineer": "Sergio Chinestra", "zone": "BUILDING", "notes": "None | Phase 01"}];
