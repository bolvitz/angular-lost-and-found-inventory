-- Lost and Found Inventory System Database Schema
-- PostgreSQL Database

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users Table
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'staff', 'viewer')),
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE
);

-- Campus Reference Table
CREATE TABLE campuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) UNIQUE NOT NULL,
    code VARCHAR(50) UNIQUE NOT NULL,
    address TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Item Status Enum (using a table for flexibility)
CREATE TABLE item_statuses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    status_name VARCHAR(50) UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert default statuses
INSERT INTO item_statuses (status_name, description) VALUES
    ('active', 'Item is currently available for claim'),
    ('claimed', 'Item has been claimed by owner'),
    ('unclaimed', 'Item exceeded deadline and marked as unclaimed'),
    ('donated', 'Unclaimed item has been donated');

-- Items Table
CREATE TABLE items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    date_found DATE NOT NULL,
    turnover_person_name VARCHAR(255) NOT NULL,
    campus_id UUID NOT NULL REFERENCES campuses(id),
    status_id UUID NOT NULL REFERENCES item_statuses(id),
    date_deadline_unclaimed DATE NOT NULL,
    remarks TEXT,
    claimed_by_name VARCHAR(255),
    claimed_by_contact VARCHAR(255),
    claim_date TIMESTAMP WITH TIME ZONE,
    created_by UUID NOT NULL REFERENCES users(id),
    updated_by UUID REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT valid_deadline CHECK (date_deadline_unclaimed > date_found)
);

-- Item Images Table
CREATE TABLE item_images (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    item_id UUID NOT NULL REFERENCES items(id) ON DELETE CASCADE,
    file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    file_size INTEGER,
    mime_type VARCHAR(100),
    is_primary BOOLEAN DEFAULT false,
    uploaded_by UUID NOT NULL REFERENCES users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Audit Trail Table
CREATE TABLE audit_logs (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    table_name VARCHAR(100) NOT NULL,
    record_id UUID NOT NULL,
    action VARCHAR(50) NOT NULL CHECK (action IN ('CREATE', 'UPDATE', 'DELETE', 'CLAIM')),
    old_values JSONB,
    new_values JSONB,
    changed_fields TEXT[],
    user_id UUID REFERENCES users(id),
    ip_address INET,
    user_agent TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_items_status ON items(status_id);
CREATE INDEX idx_items_campus ON items(campus_id);
CREATE INDEX idx_items_date_found ON items(date_found);
CREATE INDEX idx_items_deadline ON items(date_deadline_unclaimed);
CREATE INDEX idx_items_created_by ON items(created_by);
CREATE INDEX idx_item_images_item ON item_images(item_id);
CREATE UNIQUE INDEX idx_item_images_unique_primary ON item_images(item_id, is_primary) WHERE is_primary = true;
CREATE INDEX idx_audit_logs_table_record ON audit_logs(table_name, record_id);
CREATE INDEX idx_audit_logs_user ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_created ON audit_logs(created_at);
CREATE INDEX idx_users_email ON users(email);

-- Function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Triggers for updated_at
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_campuses_updated_at BEFORE UPDATE ON campuses
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_items_updated_at BEFORE UPDATE ON items
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Function to create audit log entries
CREATE OR REPLACE FUNCTION create_audit_log()
RETURNS TRIGGER AS $$
DECLARE
    old_data JSONB;
    new_data JSONB;
    changed_fields TEXT[];
    action_type VARCHAR(50);
BEGIN
    IF (TG_OP = 'DELETE') THEN
        old_data = to_jsonb(OLD);
        INSERT INTO audit_logs (table_name, record_id, action, old_values)
        VALUES (TG_TABLE_NAME, OLD.id, TG_OP, old_data);
        RETURN OLD;
    ELSIF (TG_OP = 'UPDATE') THEN
        old_data = to_jsonb(OLD);
        new_data = to_jsonb(NEW);
        -- Get changed fields
        SELECT ARRAY_AGG(key)
        INTO changed_fields
        FROM jsonb_each(new_data)
        WHERE new_data->key IS DISTINCT FROM old_data->key;

        INSERT INTO audit_logs (table_name, record_id, action, old_values, new_values, changed_fields)
        VALUES (TG_TABLE_NAME, NEW.id, TG_OP, old_data, new_data, changed_fields);
        RETURN NEW;
    ELSIF (TG_OP = 'INSERT') THEN
        new_data = to_jsonb(NEW);
        action_type = 'CREATE';
        INSERT INTO audit_logs (table_name, record_id, action, new_values)
        VALUES (TG_TABLE_NAME, NEW.id, action_type, new_data);
        RETURN NEW;
    END IF;
END;
$$ LANGUAGE plpgsql;

-- Audit triggers for items table
CREATE TRIGGER audit_items
    AFTER INSERT OR UPDATE OR DELETE ON items
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

-- Audit triggers for users table
CREATE TRIGGER audit_users
    AFTER INSERT OR UPDATE OR DELETE ON users
    FOR EACH ROW EXECUTE FUNCTION create_audit_log();

-- View for items with related data
CREATE OR REPLACE VIEW items_view AS
SELECT
    i.id,
    i.name,
    i.description,
    i.date_found,
    i.turnover_person_name,
    c.name as campus_name,
    c.code as campus_code,
    s.status_name,
    i.date_deadline_unclaimed,
    i.remarks,
    i.claimed_by_name,
    i.claimed_by_contact,
    i.claim_date,
    u.full_name as created_by_name,
    i.created_at,
    i.updated_at,
    CASE
        WHEN s.status_name = 'active' AND i.date_deadline_unclaimed < CURRENT_DATE THEN true
        ELSE false
    END as is_overdue,
    (SELECT COUNT(*) FROM item_images WHERE item_id = i.id) as image_count,
    (SELECT file_path FROM item_images WHERE item_id = i.id AND is_primary = true LIMIT 1) as primary_image
FROM items i
JOIN campuses c ON i.campus_id = c.id
JOIN item_statuses s ON i.status_id = s.id
JOIN users u ON i.created_by = u.id;
