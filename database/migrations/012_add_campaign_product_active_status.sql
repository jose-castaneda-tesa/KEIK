
ALTER TABLE campaign_products
  ADD COLUMN is_active TINYINT(1) NOT NULL DEFAULT 1
  AFTER sort_order;

ALTER TABLE campaign_products
  ADD CONSTRAINT chk_campaign_products_is_active
  CHECK (is_active IN (0, 1));
