-- ============================================================
--  SISTEMA DE BOLSA DE TRABAJO Y PASANTÍAS - FICCT-JOBS (UAGRM)
--  Base de Datos PostgreSQL - Esquema Completo Actualizado
--  Uso: pgAdmin4 / psql (PostgreSQL 14+)
-- ============================================================

-- IMPORTANTE:
-- Este script borra y vuelve a crear todas las tablas del sistema.
-- Ejecútalo primero en una base de datos limpia o de prueba.

-- ============================================================
--  LIMPIEZA DE OBJETOS EXISTENTES
-- ============================================================

DROP TABLE IF EXISTS migrations              CASCADE;
DROP TABLE IF EXISTS cache_locks             CASCADE;
DROP TABLE IF EXISTS cache                   CASCADE;
DROP TABLE IF EXISTS sessions                CASCADE;
DROP TABLE IF EXISTS contador_visita_webs    CASCADE;
DROP TABLE IF EXISTS bitacora_accesos        CASCADE;
DROP TABLE IF EXISTS comunicados             CASCADE;
DROP TABLE IF EXISTS citas_validacion        CASCADE;
DROP TABLE IF EXISTS moderaciones            CASCADE;
DROP TABLE IF EXISTS seguimientos            CASCADE;
DROP TABLE IF EXISTS evaluaciones_pasantia   CASCADE;
DROP TABLE IF EXISTS mensajes                CASCADE;
DROP TABLE IF EXISTS entrevistas             CASCADE;
DROP TABLE IF EXISTS postulaciones           CASCADE;
DROP TABLE IF EXISTS favoritos               CASCADE;
DROP TABLE IF EXISTS reels_ofertas           CASCADE;
DROP TABLE IF EXISTS oferta_habilidades      CASCADE;
DROP TABLE IF EXISTS ofertas                 CASCADE;
DROP TABLE IF EXISTS facturas                CASCADE;
DROP TABLE IF EXISTS pagos                   CASCADE;
DROP TABLE IF EXISTS suscripciones           CASCADE;
DROP TABLE IF EXISTS empresa_seguidores      CASCADE;
DROP TABLE IF EXISTS empresas                CASCADE;
DROP TABLE IF EXISTS estudiante_habilidades  CASCADE;
DROP TABLE IF EXISTS estudiantes             CASCADE;
DROP TABLE IF EXISTS planes                  CASCADE;
DROP TABLE IF EXISTS habilidades             CASCADE;
DROP TABLE IF EXISTS areas_laborales         CASCADE;
DROP TABLE IF EXISTS rol_permisos            CASCADE;
DROP TABLE IF EXISTS permisos                CASCADE;
DROP TABLE IF EXISTS usuarios                   CASCADE;
DROP TABLE IF EXISTS roles                   CASCADE;

-- ============================================================
--  MÓDULO 1: SEGURIDAD, ROLES, PERMISOS Y USUARIOS (RBAC + SSO)
-- ============================================================

CREATE TABLE roles (
    id_roles          SERIAL       PRIMARY KEY,
    nombre      VARCHAR(50)  NOT NULL UNIQUE,
    descripcion VARCHAR(255)
);

COMMENT ON TABLE roles IS 'Roles del sistema: DIRECTOR, SECRETARIA, EMPRESA, ESTUDIANTE';

CREATE TABLE permisos (
    id_permisos         SERIAL       PRIMARY KEY,
    nombre     VARCHAR(100) NOT NULL,
    slug       VARCHAR(100) NOT NULL UNIQUE,
    ruta       VARCHAR(150) NOT NULL,
    icono      VARCHAR(50)  NOT NULL,
    orden      INTEGER      NOT NULL DEFAULT 1,
    modulo     VARCHAR(50)  NOT NULL DEFAULT 'GENERAL',
    activo     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE permisos IS 'Opciones del menú dinámico y permisos de acceso por módulo';

CREATE TABLE rol_permisos (
    id_rol_permisos         SERIAL    PRIMARY KEY,
    rol_id     INTEGER   NOT NULL REFERENCES roles(id_roles) ON DELETE CASCADE,
    permiso_id INTEGER   NOT NULL REFERENCES permisos(id_permisos) ON DELETE CASCADE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (rol_id, permiso_id)
);

COMMENT ON TABLE rol_permisos IS 'Matriz de asignación de permisos a roles';

CREATE TABLE usuarios (
    id_usuarios                SERIAL       PRIMARY KEY,
    rol_id            INTEGER      NOT NULL REFERENCES roles(id_roles) ON DELETE RESTRICT,
    ci                VARCHAR(30)  UNIQUE,
    name              VARCHAR(150) NOT NULL,
    email             VARCHAR(150) NOT NULL UNIQUE,
    password          VARCHAR(255) NOT NULL,
    telefono          VARCHAR(30),
    foto_perfil       TEXT         DEFAULT 'https://ui-avatars.com/api/?name=User&background=0D8ABC&color=fff',
    estado            VARCHAR(20)  NOT NULL DEFAULT 'ACTIVO'
                      CHECK (estado IN ('ACTIVO', 'INACTIVO', 'BLOQUEADO')),
    google_id         VARCHAR(255),
    email_verified_at TIMESTAMP,
    remember_token    VARCHAR(100),
    debe_cambiar_password BOOLEAN NOT NULL DEFAULT FALSE,
    version_sesion    INTEGER      NOT NULL DEFAULT 0,
    cargo             VARCHAR(255),
    fecha_nacimiento  DATE,
    linkedin_url      VARCHAR(255),
    bio               TEXT,
    created_at        TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at        TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE usuarios IS 'Cuentas de acceso para estudiantes, empresas, secretaría y dirección de carrera';

-- ============================================================
--  MÓDULO 2: CATÁLOGOS INSTITUCIONALES Y PLANES
-- ============================================================

CREATE TABLE areas_laborales (
    id_areas_laborales          SERIAL       PRIMARY KEY,
    nombre      VARCHAR(100) NOT NULL,
    descripcion VARCHAR(255),
    icono       VARCHAR(50)  DEFAULT 'briefcase'
);

CREATE TABLE habilidades (
    id_habilidades        SERIAL      PRIMARY KEY,
    nombre    VARCHAR(80) NOT NULL UNIQUE,
    categoria VARCHAR(40) NOT NULL DEFAULT 'TECNOLOGIA'
              CHECK (categoria IN ('LENGUAJE', 'FRAMEWORK', 'DATABASE', 'DEVOPS', 'HERRAMIENTA', 'IDIOMA', 'SOFT_SKILL'))
);

CREATE TABLE planes (
    id_planes                  SERIAL         PRIMARY KEY,
    nombre              VARCHAR(80)    NOT NULL UNIQUE,
    precio              NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    duracion_dias       INTEGER        NOT NULL DEFAULT 30,
    limite_ofertas      INTEGER        NOT NULL DEFAULT 1,
    requiere_moderacion BOOLEAN        DEFAULT FALSE,
    es_gratuito         BOOLEAN        DEFAULT FALSE,
    descripcion         TEXT,
    estado              VARCHAR(20)    DEFAULT 'ACTIVO'
                        CHECK (estado IN ('ACTIVO', 'INACTIVO'))
);

COMMENT ON TABLE planes IS 'Membresías empresariales para publicación de convocatorias';

-- ============================================================
--  MÓDULO 3: ESTUDIANTES Y HOJAS DE VIDA (CV)
-- ============================================================

CREATE TABLE estudiantes (
    id_estudiantes                         SERIAL         PRIMARY KEY,
    user_id                    INTEGER        NOT NULL UNIQUE REFERENCES usuarios(id_usuarios) ON DELETE CASCADE,
    ru                         VARCHAR(30)    NOT NULL UNIQUE,
    carrera                    VARCHAR(120)   NOT NULL,
    semestre                   INTEGER        DEFAULT 1 CHECK (semestre >= 1 AND semestre <= 12),
    cv_url                     TEXT,
    perfil_profesional         TEXT,
    formacion_academica        TEXT,
    experiencia_laboral        TEXT,
    cursos_certificaciones     TEXT,
    subtitulo_profesion        VARCHAR(150),
    fecha_nacimiento           DATE,
    expedicion_ci              VARCHAR(50),
    ciudad                     VARCHAR(100)   DEFAULT 'Santa Cruz',
    disponibilidad_reubicacion BOOLEAN        DEFAULT FALSE,
    licencia_conducir          VARCHAR(50),
    pretension_salarial        NUMERIC(10, 2) DEFAULT 0,
    estado_civil               VARCHAR(50)    DEFAULT 'Soltero/a',
    vehiculo_propio            VARCHAR(50),
    estado_busqueda            VARCHAR(50)    DEFAULT 'Buscando empleo',
    genero                     VARCHAR(30),
    idiomas                    TEXT,
    cv_estado                  VARCHAR(30)    NOT NULL DEFAULT 'PENDIENTE',
    cv_observaciones           TEXT,
    cv_validado_por            BIGINT,
    cv_validado_at             TIMESTAMP(0),
    created_at                 TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at                 TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE estudiantes IS 'Perfil académico y hoja de vida de estudiantes FICCT; incluye validación de CV por Dirección/Secretaría';

CREATE TABLE estudiante_habilidades (
    id_estudiante_habilidades                SERIAL      PRIMARY KEY,
    estudiante_id     INTEGER     NOT NULL REFERENCES estudiantes(id_estudiantes) ON DELETE CASCADE,
    habilidad_id      INTEGER     NOT NULL REFERENCES habilidades(id_habilidades) ON DELETE RESTRICT,
    nivel             VARCHAR(20) NOT NULL DEFAULT 'INTERMEDIO'
                      CHECK (nivel IN ('BASICO', 'INTERMEDIO', 'AVANZADO')),
    anios_experiencia INTEGER     DEFAULT 1 CHECK (anios_experiencia >= 0),
    UNIQUE (estudiante_id, habilidad_id)
);

-- ============================================================
--  MÓDULO 4: EMPRESAS Y VALIDACIÓN INSTITUCIONAL
-- ============================================================

CREATE TABLE empresas (
    id_empresas                   SERIAL       PRIMARY KEY,
    user_id              INTEGER      NOT NULL UNIQUE REFERENCES usuarios(id_usuarios) ON DELETE CASCADE,
    nit                  VARCHAR(50)  NOT NULL UNIQUE,
    razon_social         VARCHAR(150) NOT NULL,
    nombre_comercial     VARCHAR(150) NOT NULL,
    sector_industrial    VARCHAR(100) DEFAULT 'Tecnología',
    direccion            VARCHAR(255) NOT NULL,
    sitio_web            VARCHAR(255),
    telefono_contacto    VARCHAR(30),
    representante_legal  VARCHAR(150),
    descripcion          TEXT,
    logo_url             TEXT         DEFAULT 'https://ui-avatars.com/api/?name=Empresa&background=0D8ABC&color=fff',
    verificada           BOOLEAN      DEFAULT FALSE,
    banner_url           VARCHAR(255),
    pais                 VARCHAR(255) DEFAULT 'Bolivia',
    ubicacion            VARCHAR(255) DEFAULT 'Santa Cruz de la Sierra',
    tipo_sector          VARCHAR(255) DEFAULT 'Privada',
    color_marca          VARCHAR(255) DEFAULT '#0d2b3f',
    color_cabecera_fondo VARCHAR(255) DEFAULT '#e4e5e6',
    color_cabecera_texto VARCHAR(255) DEFAULT '#767474',
    video_youtube        VARCHAR(255),
    galeria              JSON,
    redes_sociales       JSON,
    testimonios          JSON,
    created_at           TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE empresas IS 'Empresas reclutadoras y su perfil corporativo';

CREATE TABLE empresa_seguidores (
    id_empresa_seguidores         BIGSERIAL    PRIMARY KEY,
    user_id    BIGINT       NOT NULL REFERENCES usuarios(id_usuarios) ON DELETE CASCADE,
    empresa_id BIGINT       NOT NULL REFERENCES empresas(id_empresas) ON DELETE CASCADE,
    created_at TIMESTAMP(0),
    updated_at TIMESTAMP(0),
    UNIQUE (user_id, empresa_id)
);

CREATE TABLE citas_validacion (
    id_citas_validacion               SERIAL       PRIMARY KEY,
    empresa_nombre   VARCHAR(200) NOT NULL,
    nit              VARCHAR(50),
    representante    VARCHAR(150) NOT NULL,
    email            VARCHAR(150) NOT NULL,
    telefono         VARCHAR(50)  NOT NULL,
    modalidad        VARCHAR(50)  DEFAULT 'MEET',
    fecha_sugerida   DATE,
    horario_sugerido VARCHAR(50),
    mensaje          TEXT,
    estado           VARCHAR(30)  DEFAULT 'PENDIENTE',
    created_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at       TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE citas_validacion IS 'Solicitudes de validación empresarial ante Dirección de Carrera';

-- ============================================================
--  MÓDULO 5: SUSCRIPCIONES, PAGOS (STRIPE / QR BNB) Y FACTURAS
-- ============================================================

CREATE TABLE suscripciones (
    id_suscripciones                 SERIAL      PRIMARY KEY,
    empresa_id         INTEGER     NOT NULL REFERENCES empresas(id_empresas) ON DELETE CASCADE,
    plan_id            INTEGER     NOT NULL REFERENCES planes(id_planes) ON DELETE RESTRICT,
    fecha_inicio       DATE        DEFAULT CURRENT_DATE,
    fecha_fin          DATE        NOT NULL,
    ofertas_publicadas INTEGER     NOT NULL DEFAULT 0,
    estado             VARCHAR(20) NOT NULL DEFAULT 'ACTIVA'
                       CHECK (estado IN ('ACTIVA', 'VENCIDA', 'AGOTADA', 'PENDIENTE_PAGO', 'FINALIZADA'))
);

COMMENT ON TABLE suscripciones IS 'Membresías activas, renovadas o vencidas de cada empresa';

CREATE TABLE pagos (
    id_pagos              SERIAL         PRIMARY KEY,
    empresa_id      INTEGER        NOT NULL REFERENCES empresas(id_empresas) ON DELETE CASCADE,
    suscripcion_id  INTEGER        REFERENCES suscripciones(id_suscripciones) ON DELETE SET NULL,
    monto           NUMERIC(10, 2) NOT NULL CHECK (monto >= 0),
    metodo_pago     VARCHAR(30)    NOT NULL DEFAULT 'QR'
                    CHECK (metodo_pago IN ('QR', 'TRANSFERENCIA', 'EFECTIVO', 'TARJETA', 'STRIPE', 'TARJETA (STRIPE)', 'QR_PAGOFACIL')),
    referencia_pago VARCHAR(100),
    qr_base64       TEXT,
    estado          VARCHAR(20)    NOT NULL DEFAULT 'PENDIENTE'
                    CHECK (estado IN ('PENDIENTE', 'APROBADO', 'RECHAZADO')),
    created_at      TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

COMMENT ON TABLE pagos IS 'Registro de pagos por suscripción (Tarjeta Stripe, QR Simple BNB, Transferencia)';

CREATE TABLE facturas (
    id_facturas                  SERIAL         PRIMARY KEY,
    pago_id             INTEGER        NOT NULL UNIQUE REFERENCES pagos(id_pagos) ON DELETE CASCADE,
    empresa_id          INTEGER        NOT NULL REFERENCES empresas(id_empresas) ON DELETE CASCADE,
    numero_factura      VARCHAR(50)    NOT NULL UNIQUE,
    nit_emisor          VARCHAR(30)    NOT NULL DEFAULT '1029384756',
    razon_social_emisor VARCHAR(150)   NOT NULL DEFAULT 'Bolsa de Trabajo UAGRM - FICCT',
    nit_cliente         VARCHAR(50)    NOT NULL,
    razon_social_cliente VARCHAR(150)  NOT NULL,
    concepto            TEXT           NOT NULL,
    monto_total         NUMERIC(10, 2) NOT NULL,
    codigo_autorizacion VARCHAR(100)   NOT NULL,
    created_at          TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  MÓDULO 6: CONVOCATORIAS, REELS Y FAVORITOS
-- ============================================================

CREATE TABLE ofertas (
    id_ofertas                    SERIAL         PRIMARY KEY,
    empresa_id            INTEGER        NOT NULL REFERENCES empresas(id_empresas) ON DELETE CASCADE,
    area_id               INTEGER        NOT NULL REFERENCES areas_laborales(id_areas_laborales) ON DELETE RESTRICT,
    titulo                VARCHAR(150)   NOT NULL,
    descripcion           TEXT           NOT NULL,
    modalidad             VARCHAR(30)    NOT NULL DEFAULT 'PRESENCIAL'
                          CHECK (modalidad IN ('PRESENCIAL', 'REMOTO', 'HIBRIDO')),
    tipo_contrato         VARCHAR(50)    NOT NULL DEFAULT 'TIEMPO_COMPLETO'
                          CHECK (tipo_contrato IN ('TIEMPO_COMPLETO', 'MEDIO_TIEMPO', 'PASANTIA', 'POR_PROYECTO')),
    ubicacion             VARCHAR(150)   DEFAULT 'Santa Cruz de la Sierra',
    salario               NUMERIC(10, 2) DEFAULT 0.00,
    vacantes              INTEGER        NOT NULL DEFAULT 1,
    fecha_publicacion     DATE           DEFAULT CURRENT_DATE,
    fecha_cierre          DATE           DEFAULT (CURRENT_DATE + INTERVAL '30 days'),
    estado                VARCHAR(25)    NOT NULL DEFAULT 'PUBLICADA'
                          CHECK (estado IN ('BORRADOR', 'PENDIENTE_MODERACION', 'PUBLICADA', 'CERRADA')),
    duracion_meses        INTEGER        DEFAULT 3,
    fecha_inicio_estimada DATE,
    video_url             VARCHAR(500),
    carrera_destinada     VARCHAR(150)   DEFAULT 'Todas las Carreras FICCT',
    created_at            TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    updated_at            TIMESTAMP      DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE oferta_habilidades (
    id_oferta_habilidades             SERIAL      PRIMARY KEY,
    oferta_id      INTEGER     NOT NULL REFERENCES ofertas(id_ofertas) ON DELETE CASCADE,
    habilidad_id   INTEGER     NOT NULL REFERENCES habilidades(id_habilidades) ON DELETE RESTRICT,
    es_obligatoria BOOLEAN     DEFAULT TRUE,
    nivel_minimo   VARCHAR(20) NOT NULL DEFAULT 'INTERMEDIO'
                   CHECK (nivel_minimo IN ('BASICO', 'INTERMEDIO', 'AVANZADO')),
    UNIQUE (oferta_id, habilidad_id)
);

CREATE TABLE reels_ofertas (
    id_reels_ofertas            SERIAL       PRIMARY KEY,
    empresa_id    INTEGER      NOT NULL REFERENCES empresas(id_empresas) ON DELETE CASCADE,
    oferta_id     INTEGER      REFERENCES ofertas(id_ofertas) ON DELETE SET NULL,
    titulo        VARCHAR(150) NOT NULL,
    descripcion   TEXT,
    video_url     TEXT         NOT NULL,
    thumbnail_url TEXT,
    pildora_texto VARCHAR(80),
    color_pildora VARCHAR(30)  DEFAULT 'emerald',
    vistas_count  INTEGER      DEFAULT 0,
    likes_count   INTEGER      DEFAULT 0,
    activo        BOOLEAN      DEFAULT TRUE,
    created_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE favoritos (
    id_favoritos         BIGSERIAL    PRIMARY KEY,
    user_id    BIGINT       NOT NULL REFERENCES usuarios(id_usuarios) ON DELETE CASCADE,
    oferta_id  BIGINT       NOT NULL REFERENCES ofertas(id_ofertas) ON DELETE CASCADE,
    created_at TIMESTAMP(0),
    updated_at TIMESTAMP(0),
    UNIQUE (user_id, oferta_id)
);

-- ============================================================
--  MÓDULO 7: POSTULACIONES, CHAT, ENTREVISTAS Y PASANTÍAS
-- ============================================================

CREATE TABLE postulaciones (
    id_postulaciones                        SERIAL       PRIMARY KEY,
    estudiante_id             INTEGER      NOT NULL REFERENCES estudiantes(id_estudiantes) ON DELETE CASCADE,
    oferta_id                 INTEGER      NOT NULL REFERENCES ofertas(id_ofertas) ON DELETE CASCADE,
    mensaje_presentacion      TEXT,
    cv_adjunto_url            TEXT,
    estado                    VARCHAR(30)  NOT NULL DEFAULT 'POSTULADO'
                              CHECK (estado IN ('PENDIENTE_INSTITUCIONAL', 'RECHAZADA_INSTITUCIONAL', 'POSTULADO', 'REVISION_CV', 'PRESELECCIONADO', 'ENTREVISTA', 'CONTRATADO', 'NO_SELECCIONADO')),
    fecha_postulacion         DATE         DEFAULT CURRENT_DATE,
    fecha_inicio_pasantia     DATE,
    fecha_fin_pasantia        DATE,
    duracion_meses            INTEGER      DEFAULT 3,
    renovada                  BOOLEAN      NOT NULL DEFAULT FALSE,
    renovacion_conteo         INTEGER      NOT NULL DEFAULT 0,
    alerta_evaluacion_enviada BOOLEAN      NOT NULL DEFAULT FALSE,
    motivo_cierre             VARCHAR(150),
    motivo_rechazo_institucional TEXT,
    feedback_empresa          TEXT,
    fecha_cierre_proceso      TIMESTAMP(0),
    chat_bloqueado            BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at                TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at                TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (estudiante_id, oferta_id)
);

CREATE TABLE entrevistas (
    id_entrevistas                   SERIAL       PRIMARY KEY,
    postulacion_id       INTEGER      NOT NULL REFERENCES postulaciones(id_postulaciones) ON DELETE CASCADE,
    fecha_hora           TIMESTAMP    NOT NULL,
    modalidad            VARCHAR(20)  NOT NULL DEFAULT 'VIRTUAL'
                         CHECK (modalidad IN ('VIRTUAL', 'PRESENCIAL')),
    lugar_o_enlace       TEXT         NOT NULL,
    entrevistador        VARCHAR(120) NOT NULL,
    telefono_contacto    VARCHAR(30),
    mensaje_indicaciones TEXT,
    estado               VARCHAR(20)  DEFAULT 'PROGRAMADA'
                         CHECK (estado IN ('PROGRAMADA', 'REALIZADA', 'CANCELADA')),
    created_at           TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE mensajes (
    id_mensajes              SERIAL    PRIMARY KEY,
    postulacion_id  INTEGER   REFERENCES postulaciones(id_postulaciones) ON DELETE CASCADE,
    remitente_id    INTEGER   NOT NULL REFERENCES usuarios(id_usuarios) ON DELETE CASCADE,
    destinatario_id INTEGER   NOT NULL REFERENCES usuarios(id_usuarios) ON DELETE CASCADE,
    mensaje         TEXT      NOT NULL,
    meet_url        TEXT,
    leido           BOOLEAN   DEFAULT FALSE,
    created_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE evaluaciones_pasantia (
    id_evaluaciones_pasantia                   SERIAL       PRIMARY KEY,
    postulacion_id       INTEGER      NOT NULL REFERENCES postulaciones(id_postulaciones) ON DELETE CASCADE,
    estudiante_id        INTEGER      NOT NULL REFERENCES estudiantes(id_estudiantes) ON DELETE CASCADE,
    empresa_id           INTEGER      NOT NULL REFERENCES empresas(id_empresas) ON DELETE CASCADE,
    tipo_evaluacion      VARCHAR(30)  NOT NULL
                         CHECK (tipo_evaluacion IN ('EMPRESA_A_PASANTE', 'PASANTE_A_EMPRESA')),
    calificacion_general INTEGER      NOT NULL CHECK (calificacion_general >= 1 AND calificacion_general <= 10),
    criterios            JSONB,
    comentarios          TEXT,
    recomendaria         BOOLEAN      DEFAULT TRUE,
    evaluador_nombre     VARCHAR(150),
    evaluador_cargo      VARCHAR(150),
    fecha_evaluacion     DATE         DEFAULT CURRENT_DATE,
    created_at           TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    updated_at           TIMESTAMP    DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (postulacion_id, tipo_evaluacion)
);

CREATE TABLE seguimientos (
    id_seguimientos             SERIAL       PRIMARY KEY,
    postulacion_id INTEGER      NOT NULL REFERENCES postulaciones(id_postulaciones) ON DELETE CASCADE,
    etapa          VARCHAR(50)  NOT NULL
                   CHECK (etapa IN ('REVISION_CV', 'PRESELECCIONADO', 'ENTREVISTA', 'CONTRATADO', 'NO_SELECCIONADO')),
    evaluador      VARCHAR(100),
    observaciones  TEXT,
    created_at     TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE moderaciones (
    id_moderaciones           SERIAL      PRIMARY KEY,
    user_id      INTEGER     NOT NULL REFERENCES usuarios(id_usuarios) ON DELETE RESTRICT,
    tipo_entidad VARCHAR(50) NOT NULL CHECK (tipo_entidad IN ('EMPRESA', 'OFERTA', 'USUARIO')),
    entidad_id   INTEGER     NOT NULL,
    accion       VARCHAR(50) NOT NULL CHECK (accion IN ('APROBAR', 'RECHAZAR', 'SUSPENDER')),
    motivo       TEXT,
    created_at   TIMESTAMP   DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  MÓDULO 8: COMUNICADOS, AUDITORÍA Y MÉTRICAS WEB
-- ============================================================

CREATE TABLE comunicados (
    id_comunicados          BIGSERIAL    PRIMARY KEY,
    titulo      VARCHAR(255) NOT NULL,
    descripcion TEXT,
    imagen_url  VARCHAR(500) NOT NULL,
    enlace_url  VARCHAR(500),
    categoria   VARCHAR(100) NOT NULL DEFAULT 'COMUNICADO',
    carrera     VARCHAR(150) NOT NULL DEFAULT 'Todas las Carreras FICCT',
    activo      BOOLEAN      NOT NULL DEFAULT TRUE,
    orden       INTEGER      NOT NULL DEFAULT 0,
    redirigir   BOOLEAN      NOT NULL DEFAULT FALSE,
    created_at  TIMESTAMP(0),
    updated_at  TIMESTAMP(0)
);

CREATE TABLE bitacora_accesos (
    id_bitacora_accesos         SERIAL       PRIMARY KEY,
    user_id    INTEGER      REFERENCES usuarios(id_usuarios) ON DELETE SET NULL,
    ip         VARCHAR(45)  NOT NULL,
    navegador  TEXT,
    accion     VARCHAR(100) NOT NULL,
    detalles   TEXT,
    fecha_hora TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE contador_visita_webs (
    id_contador_visita_webs            SERIAL       PRIMARY KEY,
    pagina        VARCHAR(150) NOT NULL UNIQUE,
    visitas       INTEGER      DEFAULT 1,
    ultima_visita TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
--  MÓDULO 9: TABLAS DE SOPORTE LARAVEL (SESIONES Y CACHÉ)
-- ============================================================

CREATE TABLE sessions (
    id_sessions            VARCHAR(255) PRIMARY KEY,
    user_id       BIGINT,
    ip_address    VARCHAR(45),
    user_agent    TEXT,
    payload       TEXT         NOT NULL,
    last_activity INTEGER      NOT NULL
);

CREATE INDEX sessions_last_activity_index ON sessions USING btree (last_activity);
CREATE INDEX sessions_user_id_index       ON sessions USING btree (user_id);

CREATE TABLE cache (
    key        VARCHAR(255) PRIMARY KEY,
    value      TEXT         NOT NULL,
    expiration INTEGER      NOT NULL
);

CREATE TABLE cache_locks (
    key        VARCHAR(255) PRIMARY KEY,
    owner      VARCHAR(255) NOT NULL,
    expiration INTEGER      NOT NULL
);

CREATE TABLE migrations (
    id_migrations        SERIAL       PRIMARY KEY,
    migration VARCHAR(255) NOT NULL,
    batch     INTEGER      NOT NULL
);

-- ============================================================
--  DATOS INICIALES BASE (OPCIONAL PARA BD EN BLANCO)
-- ============================================================

INSERT INTO roles (nombre, descripcion) VALUES
    ('DIRECTOR',   'Director de Carrera - Supervisión total, métricas y finanzas'),
    ('SECRETARIA', 'Secretaría de Carrera - Validación de CVs y soporte'),
    ('EMPRESA',    'Empresa reclutadora - Publicación de ofertas y pasantías'),
    ('ESTUDIANTE', 'Estudiante FICCT - Postulación a convocatorias')
ON CONFLICT (nombre) DO NOTHING;

INSERT INTO planes (nombre, precio, duracion_dias, limite_ofertas, requiere_moderacion, es_gratuito, descripcion, estado) VALUES
    ('PRUEBA GRATUITA',  0.00,   30, 1,  TRUE,  TRUE,  'Plan de bienvenida: 30 días, 1 oferta sujeta a moderación.', 'ACTIVO'),
    ('PLAN BASICO',      70.00,  30, 3,  FALSE, FALSE, 'Plan ideal para pymes: 30 días, 3 ofertas inmediatas.', 'ACTIVO'),
    ('PLAN MEDIO',       150.00, 30, 8,  FALSE, FALSE, 'Plan recomendado: 30 días, 8 ofertas laborales.', 'ACTIVO'),
    ('PLAN EMPRESARIAL', 300.00, 30, 20, FALSE, FALSE, 'Plan corporativo: 30 días, 20 ofertas y máxima visibilidad.', 'ACTIVO')
ON CONFLICT (nombre) DO NOTHING;

-- ============================================================
--  FIN DEL SCRIPT
-- ============================================================
