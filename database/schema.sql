CREATE DATABASE IF NOT EXISTS luminous_creation_house
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE luminous_creation_house;

CREATE TABLE IF NOT EXISTS inquiries (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  reference_number VARCHAR(40) NOT NULL,
  inquiry_type VARCHAR(40) NOT NULL,
  department VARCHAR(30) NOT NULL,
  full_name VARCHAR(120) NOT NULL,
  email VARCHAR(190) NOT NULL,
  phone VARCHAR(40) NOT NULL,
  subject VARCHAR(255) NULL,
  destination_country VARCHAR(120) NULL,
  trip_purpose VARCHAR(120) NULL,
  payload JSON NOT NULL,
  confirmation_status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_inquiries_reference (reference_number),
  KEY idx_inquiries_type_created (inquiry_type, created_at),
  KEY idx_inquiries_department_created (department, created_at)
);

CREATE TABLE IF NOT EXISTS uploaded_documents (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  inquiry_id BIGINT UNSIGNED NOT NULL,
  field_name VARCHAR(80) NOT NULL,
  original_name VARCHAR(255) NOT NULL,
  stored_name VARCHAR(255) NOT NULL,
  mime_type VARCHAR(80) NOT NULL,
  size_bytes BIGINT UNSIGNED NOT NULL,
  relative_path VARCHAR(255) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_uploaded_documents_inquiry (inquiry_id),
  CONSTRAINT fk_uploaded_documents_inquiry
    FOREIGN KEY (inquiry_id)
    REFERENCES inquiries (id)
    ON DELETE CASCADE
);
