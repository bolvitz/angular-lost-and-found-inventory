-- Seed data for Lost and Found Inventory System

-- Insert sample campuses
INSERT INTO campuses (name, code, address) VALUES
    ('Main Campus', 'MAIN', '123 University Avenue, City, State 12345'),
    ('North Campus', 'NORTH', '456 College Road, City, State 12346'),
    ('South Campus', 'SOUTH', '789 Education Street, City, State 12347'),
    ('East Campus', 'EAST', '321 Learning Lane, City, State 12348');

-- Insert default users with bcrypt-hashed passwords
-- Note: In production, these should be changed immediately after first login
INSERT INTO users (email, password_hash, full_name, role, is_active) VALUES
    ('admin@lostandfound.com', '$2b$10$4DVwYyGPQtSVSfNdQyNueequFGlVx5.i.lEmpQCOlhaKbSTCvGF/m', 'System Administrator', 'admin', true),
    ('staff@lostandfound.com', '$2b$10$7rEbd0lmWutoEzdNoADjpOT2yWT5hnD5BGv8XUlgXqYAenW3MMxKC', 'Staff User', 'staff', true),
    ('viewer@lostandfound.com', '$2b$10$3ZTUYEXDzXqxZ3RkJvBJBuBm2gdNajKQ8C8KtXjBz.VM.iT0SY//2', 'Viewer User', 'viewer', true);

-- Default passwords (CHANGE IN PRODUCTION):
-- admin@lostandfound.com: Admin123!
-- staff@lostandfound.com: Staff123!
-- viewer@lostandfound.com: Viewer123!
