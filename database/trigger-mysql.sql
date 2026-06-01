-- ============================================================
-- Rwanda Government ERP – Payroll DB Routines (MySQL)
-- Includes: Trigger, Stored Procedure
-- ============================================================

DELIMITER //

-- ============================================================
-- 1. TRIGGER: Generate salary credit message on payslip approval
--    Fires AFTER payslip status changes to 'PAID'
-- ============================================================
CREATE TRIGGER after_payslip_approval
AFTER UPDATE ON payslips
FOR EACH ROW
BEGIN
    DECLARE v_first_name VARCHAR(100);
    DECLARE v_emp_code   VARCHAR(50);
    DECLARE v_month_name VARCHAR(20);
    DECLARE v_message    TEXT;

    IF NEW.status = 'PAID' AND OLD.status = 'PENDING' THEN

        SELECT e.first_name INTO v_first_name
        FROM employees e
        WHERE e.id = NEW.employee_id
        LIMIT 1;

        SELECT em.employee_code INTO v_emp_code
        FROM employments em
        WHERE em.employee_ref_id = NEW.employee_id
        LIMIT 1;

        SET v_month_name = DATE_FORMAT(STR_TO_DATE(NEW.month, '%m'), '%M');

        SET v_message = CONCAT(
            'Dear ', TRIM(v_first_name), ',\n',
            'Your salary of ', v_month_name, '/', NEW.year, ' from Rwanda Government ERP\n',
            NEW.net_salary, ' has been credited to your\n',
            IFNULL(v_emp_code, 'N/A'), ' account successfully.'
        );

        INSERT INTO messages (employee_id, message, month, year, created_at, updated_at)
        VALUES (NEW.employee_id, v_message, NEW.month, NEW.year, NOW(), NOW());

    END IF;
END //


-- ============================================================
-- 2. STORED PROCEDURE with CURSOR: Process payroll
--    Call: CALL process_payroll(6, 2025);
-- ============================================================
CREATE PROCEDURE process_payroll(IN p_month INT, IN p_year INT)
BEGIN
    DECLARE done         INT DEFAULT FALSE;
    DECLARE v_emp_id     BIGINT;
    DECLARE v_base       DECIMAL(14,2);
    DECLARE v_emp_code   VARCHAR(50);

    DECLARE v_house_pct   DECIMAL(5,2) DEFAULT 14.00;
    DECLARE v_trans_pct   DECIMAL(5,2) DEFAULT 14.00;
    DECLARE v_tax_pct     DECIMAL(5,2) DEFAULT 30.00;
    DECLARE v_pension_pct DECIMAL(5,2) DEFAULT 6.00;
    DECLARE v_medical_pct DECIMAL(5,2) DEFAULT 5.00;
    DECLARE v_others_pct  DECIMAL(5,2) DEFAULT 5.00;

    DECLARE v_house     DECIMAL(14,2);
    DECLARE v_transport DECIMAL(14,2);
    DECLARE v_gross     DECIMAL(14,2);
    DECLARE v_tax       DECIMAL(14,2);
    DECLARE v_pension   DECIMAL(14,2);
    DECLARE v_medical   DECIMAL(14,2);
    DECLARE v_others    DECIMAL(14,2);
    DECLARE v_total_ded DECIMAL(14,2);
    DECLARE v_net       DECIMAL(14,2);
    DECLARE v_exists    INT;
    DECLARE v_count     INT DEFAULT 0;

    -- Cursor over ACTIVE employees
    DECLARE emp_cursor CURSOR FOR
        SELECT e.id, em.base_salary, em.employee_code
        FROM employees e
        JOIN employments em ON em.employee_ref_id = e.id
        WHERE em.status = 'ACTIVE';

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET done = TRUE;

    -- Load configurable percentages
    SELECT IFNULL(percentage, 14.00) INTO v_house_pct   FROM deductions WHERE name = 'HOUSING'           LIMIT 1;
    SELECT IFNULL(percentage, 14.00) INTO v_trans_pct   FROM deductions WHERE name = 'TRANSPORT'         LIMIT 1;
    SELECT IFNULL(percentage, 30.00) INTO v_tax_pct     FROM deductions WHERE name = 'EMPLOYEE_TAX'      LIMIT 1;
    SELECT IFNULL(percentage, 6.00)  INTO v_pension_pct FROM deductions WHERE name = 'PENSION'           LIMIT 1;
    SELECT IFNULL(percentage, 5.00)  INTO v_medical_pct FROM deductions WHERE name = 'MEDICAL_INSURANCE' LIMIT 1;
    SELECT IFNULL(percentage, 5.00)  INTO v_others_pct  FROM deductions WHERE name = 'OTHERS'            LIMIT 1;

    OPEN emp_cursor;

    read_loop: LOOP
        FETCH emp_cursor INTO v_emp_id, v_base, v_emp_code;
        IF done THEN
            LEAVE read_loop;
        END IF;

        SELECT COUNT(*) INTO v_exists
        FROM payslips
        WHERE employee_id = v_emp_id AND month = p_month AND year = p_year;

        IF v_exists = 0 THEN
            SET v_house     = ROUND(v_base * v_house_pct   / 100, 2);
            SET v_transport = ROUND(v_base * v_trans_pct   / 100, 2);
            SET v_gross     = v_base + v_house + v_transport;
            SET v_tax       = ROUND(v_base * v_tax_pct     / 100, 2);
            SET v_pension   = ROUND(v_base * v_pension_pct / 100, 2);
            SET v_medical   = ROUND(v_base * v_medical_pct / 100, 2);
            SET v_others    = ROUND(v_base * v_others_pct  / 100, 2);
            SET v_total_ded = v_tax + v_pension + v_medical + v_others;
            SET v_net       = v_base - v_total_ded;

            INSERT INTO payslips (
                employee_id, month, year,
                base_salary, house_allowance, transport_allowance, gross_salary,
                employee_tax, pension, medical_insurance, others, total_deductions, net_salary,
                status, created_at, updated_at
            ) VALUES (
                v_emp_id, p_month, p_year,
                v_base, v_house, v_transport, v_gross,
                v_tax, v_pension, v_medical, v_others, v_total_ded, v_net,
                'PENDING', NOW(), NOW()
            );

            SET v_count = v_count + 1;
        END IF;
    END LOOP;

    CLOSE emp_cursor;

    SELECT CONCAT('Payroll processed for ', p_month, '/', p_year, ' — ', v_count, ' payslips created.') AS result;
END //

DELIMITER ;
