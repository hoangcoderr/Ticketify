-- Fix timestamp precision for expires_at and paid_at columns
-- This ensures microsecond precision is preserved

ALTER TABLE orders 
MODIFY COLUMN expires_at TIMESTAMP(6) NULL,
MODIFY COLUMN paid_at TIMESTAMP(6) NULL;

-- Update existing data to ensure consistency
UPDATE orders 
SET expires_at = expires_at 
WHERE expires_at IS NOT NULL;
