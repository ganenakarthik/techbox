-- Enforce ₹500 max discount cap on PARTSLY10 coupon
UPDATE coupons
SET max_discount_amount = 500.00
WHERE upper(code) = 'PARTSLY10' AND max_discount_amount IS NULL;
