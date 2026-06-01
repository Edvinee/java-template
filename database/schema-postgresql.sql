-- ============================================================
-- Rwanda Government ERP – Payroll Management
-- PostgreSQL Schema
-- NOTE: Spring Boot ddl-auto=update auto-creates these tables.
--       Run this script for manual setup or exam submission.
-- ============================================================

-- DROP existing tables (order respects FK constraints)
-- DROP TABLE IF EXISTS messages, payslips, deductions, employments, employees, users CASCADE;

-- ============================================================
-- Users table
-- ============================================================
CREATE TABLE IF NOT EXISTS users (
    id            BIGSERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password      VARCHAR(255) NOT NULL,
    first_name    VARCHAR(100) NOT NULL,
    last_name     VARCHAR(100) NOT NULL,
    phone         VARCHAR(20),
    role          VARCHAR(50)  NOT NULL DEFAULT 'ROLE_EMPLOYEE',
    status        VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    employee_ref_id BIGINT,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP             DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Employees table (personal information)
-- ============================================================
CREATE TABLE IF NOT EXISTS employees (
    id            BIGSERIAL PRIMARY KEY,
    first_name    VARCHAR(100) NOT NULL,
    last_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    district      VARCHAR(100) NOT NULL,
    mobile        VARCHAR(20)  NOT NULL,
    date_of_birth DATE         NOT NULL,
    created_at    TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    TIMESTAMP             DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Employments table (employment/professional details)
-- ============================================================
CREATE TABLE IF NOT EXISTS employments (
    id              BIGSERIAL PRIMARY KEY,
    employee_code   VARCHAR(50)     NOT NULL UNIQUE,
    department      VARCHAR(100)    NOT NULL,
    position        VARCHAR(100)    NOT NULL,
    base_salary     DECIMAL(14, 2)  NOT NULL,
    status          VARCHAR(20)     NOT NULL DEFAULT 'ACTIVE',
    joining_date    DATE            NOT NULL,
    employee_ref_id BIGINT          NOT NULL REFERENCES employees (id) ON DELETE CASCADE,
    created_at      TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP                DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Deductions table (configurable deductions and allowances)
-- ============================================================
CREATE TABLE IF NOT EXISTS deductions (
    id              BIGSERIAL PRIMARY KEY,
    name            VARCHAR(100)   NOT NULL UNIQUE,
    percentage      DECIMAL(5, 2)  NOT NULL,
    deduction_type  VARCHAR(20)    NOT NULL, -- 'DEDUCTION' or 'ALLOWANCE'
    created_at      TIMESTAMP      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      TIMESTAMP               DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Payslips table
-- ============================================================
CREATE TABLE IF NOT EXISTS payslips (
    id                  BIGSERIAL PRIMARY KEY,
    employee_id         BIGINT          NOT NULL REFERENCES employees (id) ON DELETE CASCADE,
    month               INT             NOT NULL,
    year                INT             NOT NULL,
    base_salary         DECIMAL(14, 2)  NOT NULL,
    house_allowance     DECIMAL(14, 2),
    transport_allowance DECIMAL(14, 2),
    gross_salary        DECIMAL(14, 2)  NOT NULL,
    employee_tax        DECIMAL(14, 2),
    pension             DECIMAL(14, 2),
    medical_insurance   DECIMAL(14, 2),
    others              DECIMAL(14, 2),
    total_deductions    DECIMAL(14, 2),
    net_salary          DECIMAL(14, 2)  NOT NULL,
    status              VARCHAR(20)     NOT NULL DEFAULT 'PENDING',
    created_at          TIMESTAMP       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          TIMESTAMP                DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (employee_id, month, year)
);

-- ============================================================
-- Messages table (salary credit notifications)
-- ============================================================
CREATE TABLE IF NOT EXISTS messages (
    id          BIGSERIAL PRIMARY KEY,
    employee_id BIGINT    NOT NULL REFERENCES employees (id) ON DELETE CASCADE,
    message     TEXT      NOT NULL,
    month       INT       NOT NULL,
    year        INT       NOT NULL,
    created_at  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  TIMESTAMP          DEFAULT CURRENT_TIMESTAMP
);

-- ============================================================
-- Foreign key: users → employees
-- ============================================================
ALTER TABLE users
    ADD CONSTRAINT IF NOT EXISTS fk_users_employee
    FOREIGN KEY (employee_ref_id) REFERENCES employees (id) ON DELETE SET NULL;

-- ============================================================
-- Seed data: default deductions
-- ============================================================
INSERT INTO deductions (name, percentage, deduction_type)
VALUES
    ('HOUSING',           14.00, 'ALLOWANCE'),
    ('TRANSPORT',         14.00, 'ALLOWANCE'),
    ('EMPLOYEE_TAX',      30.00, 'DEDUCTION'),
    ('PENSION',            6.00, 'DEDUCTION'),
    ('MEDICAL_INSURANCE',  5.00, 'DEDUCTION'),
    ('OTHERS',             5.00, 'DEDUCTION')
ON CONFLICT (name) DO NOTHING;
