-- BizFlow AI Initial Relational Schema Reference (PostgreSQL / SQLite compatible)
-- SQLAlchemy auto-creates these tables on startup for local dev.

CREATE TABLE IF NOT EXISTS businesses (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(160) NOT NULL,
    category VARCHAR(80) NOT NULL DEFAULT 'Custom',
    description TEXT,
    phone VARCHAR(40),
    address TEXT,
    currency VARCHAR(10) NOT NULL DEFAULT 'PKR',
    onboarding_completed BOOLEAN NOT NULL DEFAULT 0,
    verification_status VARCHAR(32) NOT NULL DEFAULT 'PENDING',
    verification_note TEXT,
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    business_id INTEGER REFERENCES businesses(id) ON DELETE SET NULL,
    full_name VARCHAR(120) NOT NULL,
    email VARCHAR(160) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'OWNER',
    is_active BOOLEAN NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS platform_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ai_enabled BOOLEAN NOT NULL DEFAULT 0,
    groq_api_key_encrypted TEXT,
    groq_model VARCHAR(100) NOT NULL DEFAULT 'llama-3.3-70b-versatile',
    whatsapp_live_enabled BOOLEAN NOT NULL DEFAULT 0,
    whatsapp_global_mode VARCHAR(20) NOT NULL DEFAULT 'DISABLED',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    actor_user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    actor_email VARCHAR(160),
    business_id INTEGER REFERENCES businesses(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    entity_type VARCHAR(60) NOT NULL,
    entity_id VARCHAR(60),
    details TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
