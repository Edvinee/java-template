-- ============================================================
-- Rwanda Government ERP – Payroll Management
-- MySQL Schema
-- ============================================================

CREATE DATABASE IF NOT EXISTS erp_payroll_db;
USE erp_payroll_db;

CREATE TABLE IF NOT EXISTS employees (
    id            BIGINT AUTO_INCREMENT PRIMARY KEY,
    first_name    VARCHAR(100) NOT NULL,
    last_name     VARCHAR(100) NOT NULL,
    email         VARCHAR(255) NOT NULL UNIQUE,
    district      VARCHAR(100) NOT NULL,
    mobile        VARCHAR(20)  NOT NULL,
    date_of_birth DATE         NOT NULL,
    created_at    DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at    DATETIME              DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS users (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    email           VARCHAR(255) NOT NULL UNIQUE,
    password        VARCHAR(255) NOT NULL,
    first_name      VARCHAR(100) NOT NULL,
    last_name       VARCHAR(100) NOT NULL,
    phone           VARCHAR(20),
    role            VARCHAR(50)  NOT NULL DEFAULT 'ROLE_EMPLOYEE',
    status          VARCHAR(20)  NOT NULL DEFAULT 'ACTIVE',
    employee_ref_id BIGINT,
    created_at      DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME              DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_ref_id) REFERENCES employees(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS employments (
    id              BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_code   VARCHAR(50)    NOT NULL UNIQUE,
    department      VARCHAR(100)   NOT NULL,
    position        VARCHAR(100)   NOT NULL,
    base_salary     DECIMAL(14,2)  NOT NULL,
    status          VARCHAR(20)    NOT NULL DEFAULT 'ACTIVE',
    joining_date    DATE           NOT NULL,
    employee_ref_id BIGINT         NOT NULL,
    created_at      DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME                DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_ref_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS deductions (
    id             BIGINT AUTO_INCREMENT PRIMARY KEY,
    name           VARCHAR(100)  NOT NULL UNIQUE,
    percentage     DECIMAL(5,2)  NOT NULL,
    deduction_type VARCHAR(20)   NOT NULL,
    created_at     DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at     DATETIME               DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS payslips (
    id                  BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id         BIGINT         NOT NULL,
    month               INT            NOT NULL,
    year                INT            NOT NULL,
    base_salary         DECIMAL(14,2)  NOT NULL,
    house_allowance     DECIMAL(14,2),
    transport_allowance DECIMAL(14,2),
    gross_salary        DECIMAL(14,2)  NOT NULL,
    employee_tax        DECIMAL(14,2),
    pension             DECIMAL(14,2),
    medical_insurance   DECIMAL(14,2),
    others              DECIMAL(14,2),
    total_deductions    DECIMAL(14,2),
    net_salary          DECIMAL(14,2)  NOT NULL,
    status              VARCHAR(20)    NOT NULL DEFAULT 'PENDING',
    created_at          DATETIME       NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at          DATETIME                DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    UNIQUE KEY uk_payslip (employee_id, month, year),
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS messages (
    id          BIGINT AUTO_INCREMENT PRIMARY KEY,
    employee_id BIGINT   NOT NULL,
    message     TEXT     NOT NULL,
    month       INT      NOT NULL,
    year        INT      NOT NULL,
    created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME          DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- Seed deductions
INSERT IGNORE INTO deductions (name, percentage, deduction_type) VALUES
    ('HOUSING',           14.00, 'ALLOWANCE'),
    ('TRANSPORT',         14.00, 'ALLOWANCE'),
    ('EMPLOYEE_TAX',      30.00, 'DEDUCTION'),
    ('PENSION',            6.00, 'DEDUCTION'),
    ('MEDICAL_INSURANCE',  5.00, 'DEDUCTION'),
    ('OTHERS',             5.00, 'DEDUCTION');
