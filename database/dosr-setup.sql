CREATE DATABASE IF NOT EXISTS dosr DEFAULT CHARACTER SET utf8mb4;
USE dosr;

CREATE TABLE IF NOT EXISTS divisions (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(4)   NOT NULL,
  name          VARCHAR(100) NOT NULL,
  display_order INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_divisions_code (code)
);

CREATE TABLE IF NOT EXISTS subdivisions (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  division_id   INT UNSIGNED NOT NULL,
  name          VARCHAR(100) NOT NULL,
  display_order INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_subdivisions_name (division_id, name),
  CONSTRAINT fk_subdivisions_division FOREIGN KEY (division_id) REFERENCES divisions (id)
);

CREATE TABLE IF NOT EXISTS ranks (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(4)   NOT NULL,
  name          VARCHAR(100) NOT NULL,
  display_order INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_ranks_code (code)
);

CREATE TABLE IF NOT EXISTS clearance_levels (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(4)   NOT NULL,
  name          VARCHAR(100) NOT NULL,
  display_order INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_clearance_code (code)
);

CREATE TABLE IF NOT EXISTS recruitment_tracks (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(8)   NOT NULL,
  name          VARCHAR(100) NOT NULL,
  display_order INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_tracks_code (code)
);

CREATE TABLE IF NOT EXISTS phases (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(8)   NOT NULL,
  name          VARCHAR(100) NOT NULL,
  display_order INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_phases_code (code)
);

CREATE TABLE IF NOT EXISTS facility_zones (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(8)   NOT NULL,
  name          VARCHAR(150) NOT NULL,
  display_order INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_zones_code (code)
);

CREATE TABLE IF NOT EXISTS roles (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(32)  NOT NULL,
  name          VARCHAR(100) NOT NULL,
  display_order INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_roles_code (code)
);

CREATE TABLE IF NOT EXISTS permissions (
  id            INT UNSIGNED NOT NULL AUTO_INCREMENT,
  code          VARCHAR(64)  NOT NULL,
  name          VARCHAR(150) NOT NULL,
  display_order INT          NOT NULL DEFAULT 0,
  is_active     TINYINT(1)   NOT NULL DEFAULT 1,
  created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_permissions_code (code)
);

CREATE TABLE IF NOT EXISTS role_permissions (
  role_id       INT UNSIGNED NOT NULL,
  permission_id INT UNSIGNED NOT NULL,
  PRIMARY KEY (role_id, permission_id),
  CONSTRAINT fk_rp_role       FOREIGN KEY (role_id)       REFERENCES roles (id),
  CONSTRAINT fk_rp_permission FOREIGN KEY (permission_id) REFERENCES permissions (id)
);

CREATE TABLE IF NOT EXISTS personnel (
  id                   BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  personnel_code       VARCHAR(24)  NOT NULL,
  character_name       VARCHAR(120) NOT NULL,
  password_hash        VARCHAR(255) NOT NULL,
  must_change_password TINYINT(1)   NOT NULL DEFAULT 0,
  division_id          INT UNSIGNED NOT NULL,
  rank_id              INT UNSIGNED NOT NULL,
  role_id              INT UNSIGNED NOT NULL,
  clearance_id         INT UNSIGNED NOT NULL,
  status               ENUM('active','archived') NOT NULL DEFAULT 'active',
  failed_logins        INT UNSIGNED NOT NULL DEFAULT 0,
  locked_until         DATETIME NULL,
  last_login_at        DATETIME NULL,
  created_by           BIGINT UNSIGNED NULL,
  created_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at           DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_personnel_code (personnel_code),
  KEY idx_personnel_div_rank (division_id, rank_id),
  KEY idx_personnel_status (status),
  CONSTRAINT fk_personnel_division  FOREIGN KEY (division_id)  REFERENCES divisions (id),
  CONSTRAINT fk_personnel_rank      FOREIGN KEY (rank_id)      REFERENCES ranks (id),
  CONSTRAINT fk_personnel_role      FOREIGN KEY (role_id)      REFERENCES roles (id),
  CONSTRAINT fk_personnel_clearance FOREIGN KEY (clearance_id) REFERENCES clearance_levels (id),
  CONSTRAINT fk_personnel_creator   FOREIGN KEY (created_by)   REFERENCES personnel (id) ON DELETE SET NULL
) AUTO_INCREMENT = 30001;

CREATE TABLE IF NOT EXISTS personnel_code_counters (
  division_id INT UNSIGNED NOT NULL,
  rank_id     INT UNSIGNED NOT NULL,
  last_seq    INT UNSIGNED NOT NULL DEFAULT 0,
  PRIMARY KEY (division_id, rank_id),
  CONSTRAINT fk_pcc_division FOREIGN KEY (division_id) REFERENCES divisions (id),
  CONSTRAINT fk_pcc_rank     FOREIGN KEY (rank_id)     REFERENCES ranks (id)
);

CREATE TABLE IF NOT EXISTS personnel_code_history (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  personnel_id BIGINT UNSIGNED NOT NULL,
  old_code     VARCHAR(24) NOT NULL,
  new_code     VARCHAR(24) NOT NULL,
  changed_by   BIGINT UNSIGNED NULL,
  changed_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_pch_old_code (old_code),
  KEY idx_pch_personnel (personnel_id),
  CONSTRAINT fk_pch_personnel FOREIGN KEY (personnel_id) REFERENCES personnel (id),
  CONSTRAINT fk_pch_changed_by FOREIGN KEY (changed_by) REFERENCES personnel (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS lore_logs (
  id           BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  title        VARCHAR(200) NOT NULL,
  log_date     VARCHAR(80)  NOT NULL,
  body         TEXT         NOT NULL,
  author_id    BIGINT UNSIGNED NULL,
  is_published TINYINT(1)   NOT NULL DEFAULT 1,
  created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_lore_published (is_published, id),
  CONSTRAINT fk_lore_author FOREIGN KEY (author_id) REFERENCES personnel (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS characters (
  id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  name          VARCHAR(120) NOT NULL,
  title         VARCHAR(120) NULL,
  division_id   INT UNSIGNED NULL,
  rank_id       INT UNSIGNED NULL,
  bio           TEXT NULL,
  photo_url     VARCHAR(500) NULL,
  display_order INT NOT NULL DEFAULT 0,
  is_published  TINYINT(1) NOT NULL DEFAULT 1,
  created_by    BIGINT UNSIGNED NULL,
  created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_characters_order (is_published, display_order, id),
  CONSTRAINT fk_char_division FOREIGN KEY (division_id) REFERENCES divisions (id),
  CONSTRAINT fk_char_rank     FOREIGN KEY (rank_id)     REFERENCES ranks (id),
  CONSTRAINT fk_char_creator  FOREIGN KEY (created_by)  REFERENCES personnel (id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS audit_log (
  id          BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  actor_id    BIGINT UNSIGNED NULL,
  action      VARCHAR(60) NOT NULL,
  target_type VARCHAR(40) NULL,
  target_id   VARCHAR(40) NULL,
  detail      JSON NULL,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_audit_target (target_type, target_id),
  KEY idx_audit_created (created_at),
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES personnel (id) ON DELETE SET NULL
);

INSERT IGNORE INTO divisions (code, name, display_order) VALUES
  ('AD', 'Administrative & Oversight', 1),
  ('BR', 'Biological Research', 2),
  ('MP', 'Medical & Preservation', 3),
  ('FO', 'Field Operations', 4),
  ('CS', 'Containment & Security', 5),
  ('EN', 'Engineering & System', 6),
  ('DA', 'Data, Analysis & Records', 7),
  ('ER', 'Ethics & Risk Evaluation', 8);

INSERT IGNORE INTO subdivisions (division_id, name, display_order)
SELECT d.id, s.name, s.ord
FROM divisions d
JOIN (
  SELECT 'AD' AS code, 'Executive oversight' AS name, 1 AS ord
  UNION ALL SELECT 'AD', 'Operations coordination', 2
  UNION ALL SELECT 'AD', 'Compliance and review', 3
  UNION ALL SELECT 'AD', 'Public liaison', 4
  UNION ALL SELECT 'BR', 'Pathology and infection analysis', 1
  UNION ALL SELECT 'BR', 'Genetic differentiation', 2
  UNION ALL SELECT 'BR', 'Comparative biology', 3
  UNION ALL SELECT 'BR', 'Specimen documentation', 4
  UNION ALL SELECT 'MP', 'Veterinary medicine', 1
  UNION ALL SELECT 'MP', 'Containment health', 2
  UNION ALL SELECT 'MP', 'Biological stabilization', 3
  UNION ALL SELECT 'MP', 'Personal medical unit', 4
  UNION ALL SELECT 'FO', 'Reconnaissance units', 1
  UNION ALL SELECT 'FO', 'Specimen retrieval', 2
  UNION ALL SELECT 'FO', 'Environmental assessment', 3
  UNION ALL SELECT 'FO', 'Field support', 4
  UNION ALL SELECT 'CS', 'Perimeter security', 1
  UNION ALL SELECT 'CS', 'Internal containment', 2
  UNION ALL SELECT 'CS', 'Hazard neutralization', 3
  UNION ALL SELECT 'CS', 'Security system', 4
  UNION ALL SELECT 'EN', 'Structural engineering', 1
  UNION ALL SELECT 'EN', 'Environmental control system', 2
  UNION ALL SELECT 'EN', 'Containment technology', 3
  UNION ALL SELECT 'EN', 'Power and emergency response', 4
  UNION ALL SELECT 'DA', 'Data analysis', 1
  UNION ALL SELECT 'DA', 'Archive and records', 2
  UNION ALL SELECT 'DA', 'System monitoring', 3
  UNION ALL SELECT 'DA', 'Information security', 4
  UNION ALL SELECT 'ER', 'Ethical assessment', 1
  UNION ALL SELECT 'ER', 'Risk projection', 2
  UNION ALL SELECT 'ER', 'Protocol development', 3
) s ON s.code = d.code;

INSERT IGNORE INTO ranks (code, name, display_order) VALUES
  ('DR', 'Director', 1),
  ('SR', 'Senior Researcher', 2),
  ('RS', 'Researcher', 3),
  ('SP', 'Specialist', 4),
  ('OF', 'Officer', 5),
  ('OP', 'Operative', 6),
  ('TE', 'Technician', 7),
  ('IN', 'Intern', 8);

INSERT IGNORE INTO clearance_levels (code, name, display_order) VALUES
  ('L1', 'Level 1 (draft)', 1),
  ('L2', 'Level 2 (draft)', 2),
  ('L3', 'Level 3 (draft)', 3),
  ('L4', 'Level 4 (draft)', 4),
  ('L5', 'Level 5 (draft)', 5),
  ('L6', 'Level 6 (draft)', 6),
  ('L7', 'Level 7 (draft)', 7),
  ('L8', 'Level 8 (draft)', 8);

INSERT IGNORE INTO recruitment_tracks (code, name, display_order) VALUES
  ('CRE', 'Credentialed', 1),
  ('FOR', 'Forged', 2),
  ('SOU', 'Sought', 3),
  ('REA', 'Reassigned', 4);

INSERT IGNORE INTO phases (code, name, display_order) VALUES
  ('PH1', 'Phase 1', 1),
  ('PH2', 'Phase 2', 2),
  ('PH3', 'Phase 3', 3);

INSERT IGNORE INTO facility_zones (code, name, display_order) VALUES
  ('RES', 'Research and analysis', 1),
  ('MED', 'Medical and biological treatment', 2),
  ('CON', 'Specimen containment', 3),
  ('OBS', 'Observation and surveillance', 4),
  ('PER', 'Perimeter defense and emergency response', 5);

INSERT IGNORE INTO roles (code, name, display_order) VALUES
  ('ADMIN', 'Command Admin', 1),
  ('DIRECTOR', 'Director', 2),
  ('STAFF', 'Division Staff', 3),
  ('ADVISOR', 'Advisor', 4);

INSERT IGNORE INTO permissions (code, name, display_order) VALUES
  ('personnel.manage', 'Manage personnel and ID codes', 1),
  ('resources.edit', 'Edit master data', 2),
  ('resources.view', 'View master data', 3),
  ('content.write', 'Write lore logs and characters', 4),
  ('advice.write', 'Write advisory notes', 5);

INSERT IGNORE INTO role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM roles r
JOIN permissions p ON (
     r.code = 'ADMIN'
  OR (r.code = 'DIRECTOR' AND p.code IN ('resources.view', 'content.write'))
  OR (r.code = 'STAFF'    AND p.code = 'resources.view')
  OR (r.code = 'ADVISOR'  AND p.code IN ('resources.view', 'advice.write'))
);

INSERT INTO lore_logs (title, log_date, body)
SELECT t.title, t.log_date, t.body
FROM (
  SELECT 'Setting' AS title, 'Archive entry' AS log_date,
    'A rainforest far from established civilization. Heavy rainfall lets the infection spread easily, and environmental interference cuts long-range communication between the base and the city.' AS body
  UNION ALL SELECT 'The infection', 'Archive entry',
    'A myco-parasitic biological agent that attacks the neural and endocrine systems of dinosaurs: aggression and pain tolerance rise, and tissue decays slowly without immediately costing the animal its movement.\nIt spreads through bodily fluids, airborne spores, or contaminated terrain, and faster under stress or injury.'
  UNION ALL SELECT 'Fauna', 'Archive entry',
    'Classical dinosaurs serve as the baseline, alongside the Neo-Saurians, original DOSR species with dinosaurian morphology but altered biology.'
) t
WHERE NOT EXISTS (SELECT 1 FROM lore_logs);

INSERT INTO characters (name, title, bio, display_order)
SELECT 'Dr. Morgue', 'Canon character',
       'Public bio coming. The full story can go on a staff-only page.', 1
WHERE NOT EXISTS (SELECT 1 FROM characters);
