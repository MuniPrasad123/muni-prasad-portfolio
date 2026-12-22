-- PostgreSQL teaching schema, not executed here.
CREATE TABLE inventory(tenant_id bigint NOT NULL,sku text NOT NULL,available integer NOT NULL CHECK(available>=0),PRIMARY KEY(tenant_id,sku));
CREATE TABLE reservation(tenant_id bigint NOT NULL,request_id text NOT NULL,sku text NOT NULL,qty integer NOT NULL CHECK(qty>0),status text NOT NULL CHECK(status IN ('PENDING','RESERVED','UNAVAILABLE','RELEASED')),PRIMARY KEY(tenant_id,request_id));
INSERT INTO inventory VALUES(7,'PHONE',2);
-- Duplicate request: roll back and fetch outcome in a new transaction; compare SKU and qty before reuse.
-- Production: add authenticated ownership, expiration, payment operation identity and guarded release.
