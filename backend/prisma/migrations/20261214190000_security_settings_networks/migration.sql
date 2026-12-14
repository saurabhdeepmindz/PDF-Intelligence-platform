-- The networks allowed to reach the platform for a tenant (empty list: no restriction).
ALTER TABLE "security_settings" ADD COLUMN "allowed_networks" JSONB NOT NULL DEFAULT '[]';
ALTER TABLE "security_settings" ADD CONSTRAINT "security_settings_networks_check" CHECK (jsonb_typeof("allowed_networks") = 'array' AND jsonb_array_length("allowed_networks") <= 50);
