-- 5.1 del enunciado: la entidad Customer necesita firstName, lastName, email único, phone, address, createdAt.
ALTER TABLE customer
    ADD COLUMN first_name VARCHAR(255),
    ADD COLUMN last_name  VARCHAR(255),
    ADD COLUMN phone      VARCHAR(50),
    ADD COLUMN address    VARCHAR(255),
    ADD COLUMN created_at TIMESTAMP;

UPDATE customer
SET first_name = split_part(name, ' ', 1),
    last_name  = trim(substring(name from position(' ' in name) + 1)),
    phone      = '0999999999',
    address    = 'Quito, Ecuador',
    created_at = now()
WHERE name IS NOT NULL;

ALTER TABLE customer DROP COLUMN name;
ALTER TABLE customer ALTER COLUMN first_name SET NOT NULL;
ALTER TABLE customer ALTER COLUMN last_name SET NOT NULL;
ALTER TABLE customer ALTER COLUMN created_at SET NOT NULL;
ALTER TABLE customer ADD CONSTRAINT uq_customer_email UNIQUE (email);

INSERT INTO customer (email, first_name, last_name, phone, address, created_at, version)
VALUES ('ana.torres@example.com', 'Ana', 'Torres', '0987654321', 'Guayaquil, Ecuador', now(), 0);
INSERT INTO customer (email, first_name, last_name, phone, address, created_at, version)
VALUES ('luis.mendez@example.com', 'Luis', 'Méndez', '0976543210', 'Cuenca, Ecuador', now(), 0);
