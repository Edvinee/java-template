-- ============================================================
-- Rwanda Government ERP – Payroll DB Routines (PostgreSQL)
-- Includes: Trigger, Stored Procedure, Cursor
-- ============================================================

-- ============================================================
-- 1. TRIGGER FUNCTION: Generate salary credit message
--    Fires AFTER a payslip row is updated to status = 'PAID'
-- ============================================================
CREATE OR REPLACE FUNCTION generate_payslip_message()
RETURNS TRIGGER AS $$
DECLARE
    v_first_name VARCHAR(100);
    v_emp_code   VARCHAR(50);
    v_month_name TEXT;
    v_message    TEXT;
BEGIN
    IF NEW.status = 'PAID' AND OLD.status = 'PENDING' THEN

        SELECT e.first_name
        INTO v_first_name
        FROM employees e
        WHERE e.id = NEW.employee_id;

        SELECT em.employee_code
        INTO v_emp_code
        FROM employments em
        WHERE em.employee_ref_id = NEW.employee_id
        LIMIT 1;

        v_month_name := TO_CHAR(TO_DATE(NEW.month::TEXT, 'MM'), 'Month');

        v_message := 'Dear ' || TRIM(v_first_name) || ',' || E'\n'
            || 'Your salary of ' || TRIM(v_month_name) || '/' || NEW.year || ' from Rwanda Government ERP' || E'\n'
            || NEW.net_salary::TEXT || ' has been credited to your' || E'\n'
            || COALESCE(v_emp_code, 'N/A') || ' account successfully.';

        INSERT INTO messages (employee_id, message, month, year, created_at, updated_at)
        VALUES (NEW.employee_id, v_message, NEW.month, NEW.year, NOW(), NOW());

    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Attach the trigger to payslips table
DROP TRIGGER IF EXISTS after_payslip_approval ON payslips;
CREATE TRIGGER after_payslip_approval
    AFTER UPDATE ON payslips
    FOR EACH ROW
EXECUTE FUNCTION generate_payslip_message();


-- ============================================================
-- 2. STORED PROCEDURE with CURSOR: Process payroll
--    Iterates active employees and inserts payslip records
--    Call: CALL process_payroll(6, 2025);
-- ============================================================
CREATE OR REPLACE PROCEDURE process_payroll(p_month INT, p_year INT)
LANGUAGE plpgsql
AS $$
DECLARE
    -- Cursor over all ACTIVE employees
    emp_cursor CURSOR FOR
        SELECT e.id          AS emp_id,
               em.base_salary,
               em.employee_code
        FROM employees e
        JOIN employments em ON em.employee_ref_id = e.id
        WHERE em.status = 'ACTIVE';

    emp_rec RECORD;

    -- Deduction percentages (fetched once before cursor loop)
    v_house_pct   DECIMAL(5, 2) := 14.00;
    v_transport_pct DECIMAL(5, 2) := 14.00;
    v_tax_pct     DECIMAL(5, 2) := 30.00;
    v_pension_pct DECIMAL(5, 2) := 6.00;
    v_medical_pct DECIMAL(5, 2) := 5.00;
    v_others_pct  DECIMAL(5, 2) := 5.00;

    -- Computed values
    v_house       DECIMAL(14, 2);
    v_transport   DECIMAL(14, 2);
    v_gross       DECIMAL(14, 2);
    v_tax         DECIMAL(14, 2);
    v_pension     DECIMAL(14, 2);
    v_medical     DECIMAL(14, 2);
    v_others      DECIMAL(14, 2);
    v_total_ded   DECIMAL(14, 2);
    v_net         DECIMAL(14, 2);

    v_exists      INT;
    v_count       INT := 0;
BEGIN
    -- Fetch configurable percentages from deductions table
    SELECT COALESCE(percentage, 14.00) INTO v_house_pct
    FROM deductions WHERE name = 'HOUSING' LIMIT 1;

    SELECT COALESCE(percentage, 14.00) INTO v_transport_pct
    FROM deductions WHERE name = 'TRANSPORT' LIMIT 1;

    SELECT COALESCE(percentage, 30.00) INTO v_tax_pct
    FROM deductions WHERE name = 'EMPLOYEE_TAX' LIMIT 1;

    SELECT COALESCE(percentage, 6.00) INTO v_pension_pct
    FROM deductions WHERE name = 'PENSION' LIMIT 1;

    SELECT COALESCE(percentage, 5.00) INTO v_medical_pct
    FROM deductions WHERE name = 'MEDICAL_INSURANCE' LIMIT 1;

    SELECT COALESCE(percentage, 5.00) INTO v_others_pct
    FROM deductions WHERE name = 'OTHERS' LIMIT 1;

    -- Open cursor and iterate
    OPEN emp_cursor;

    LOOP
        FETCH emp_cursor INTO emp_rec;
        EXIT WHEN NOT FOUND;

        -- Skip if payslip already exists for this employee/month/year
        SELECT COUNT(*) INTO v_exists
        FROM payslips
        WHERE employee_id = emp_rec.emp_id
          AND month = p_month
          AND year  = p_year;

        IF v_exists = 0 THEN
            v_house     := ROUND(emp_rec.base_salary * v_house_pct     / 100, 2);
            v_transport := ROUND(emp_rec.base_salary * v_transport_pct / 100, 2);
            v_gross     := emp_rec.base_salary + v_house + v_transport;

            v_tax       := ROUND(emp_rec.base_salary * v_tax_pct     / 100, 2);
            v_pension   := ROUND(emp_rec.base_salary * v_pension_pct / 100, 2);
            v_medical   := ROUND(emp_rec.base_salary * v_medical_pct / 100, 2);
            v_others    := ROUND(emp_rec.base_salary * v_others_pct  / 100, 2);
            v_total_ded := v_tax + v_pension + v_medical + v_others;
            v_net       := emp_rec.base_salary - v_total_ded;

            INSERT INTO payslips (
                employee_id, month, year,
                base_salary, house_allowance, transport_allowance, gross_salary,
                employee_tax, pension, medical_insurance, others, total_deductions, net_salary,
                status, created_at, updated_at
            ) VALUES (
                emp_rec.emp_id, p_month, p_year,
                emp_rec.base_salary, v_house, v_transport, v_gross,
                v_tax, v_pension, v_medical, v_others, v_total_ded, v_net,
                'PENDING', NOW(), NOW()
            );

            v_count := v_count + 1;
        END IF;
    END LOOP;

    CLOSE emp_cursor;

    RAISE NOTICE 'Payroll processed for %/% — % payslips created.', p_month, p_year, v_count;
END;
$$;


-- ============================================================
-- 3. FUNCTION: Get payroll summary for a given month/year
--    Returns a table of employee name, code, net salary, status
--    Usage: SELECT * FROM payroll_summary(6, 2025);
-- ============================================================
CREATE OR REPLACE FUNCTION payroll_summary(p_month INT, p_year INT)
RETURNS TABLE (
    employee_name TEXT,
    employee_code VARCHAR(50),
    department    VARCHAR(100),
    net_salary    DECIMAL(14, 2),
    status        VARCHAR(20)
) AS $$
BEGIN
    RETURN QUERY
        SELECT (e.first_name || ' ' || e.last_name)::TEXT,
               em.employee_code,
               em.department,
               p.net_salary,
               p.status
        FROM payslips p
        JOIN employees   e  ON e.id  = p.employee_id
        JOIN employments em ON em.employee_ref_id = p.employee_id
        WHERE p.month = p_month
          AND p.year  = p_year
        ORDER BY em.department, e.last_name;
END;
$$ LANGUAGE plpgsql;
