-- Alter payment_method column to increase length from 20 to 32
-- Run this script on order_service database

ALTER TABLE orders 
MODIFY COLUMN payment_method VARCHAR(32);

