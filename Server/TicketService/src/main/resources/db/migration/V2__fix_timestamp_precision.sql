-- Fix timestamp precision for expires_at column in reservation_groups
-- This ensures microsecond precision is preserved

ALTER TABLE reservation_groups 
MODIFY COLUMN expires_at TIMESTAMP(6) NOT NULL;

-- Fix timestamp precision for expires_at in ticket_reservations
ALTER TABLE ticket_reservations 
MODIFY COLUMN expires_at TIMESTAMP(6) NULL,
MODIFY COLUMN reserved_at TIMESTAMP(6) NULL;

-- Update existing data to ensure consistency
UPDATE reservation_groups 
SET expires_at = expires_at 
WHERE expires_at IS NOT NULL;

UPDATE ticket_reservations 
SET expires_at = expires_at,
    reserved_at = reserved_at
WHERE id IS NOT NULL;
