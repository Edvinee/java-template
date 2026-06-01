package com.exam.template.seeder;

import com.exam.template.entity.*;
import com.exam.template.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;

@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);

    private final UserRepository userRepository;
    private final EmployeeRepository employeeRepository;
    private final EmploymentRepository employmentRepository;
    private final DeductionRepository deductionRepository;
    private final PasswordEncoder passwordEncoder;

    public DataSeeder(UserRepository userRepository,
                      EmployeeRepository employeeRepository,
                      EmploymentRepository employmentRepository,
                      DeductionRepository deductionRepository,
                      PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.employeeRepository = employeeRepository;
        this.employmentRepository = employmentRepository;
        this.deductionRepository = deductionRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Override
    public void run(String... args) {
        seedDeductions();
        seedUsers();
        seedEmployees();
        log.info("=== Data seeding complete ===");
    }

    private void seedDeductions() {
        if (deductionRepository.count() > 0) {
            log.info("Deductions already seeded, skipping...");
            return;
        }

        Object[][] deductions = {
                {"HOUSING",           new BigDecimal("14.00"), "ALLOWANCE"},
                {"TRANSPORT",         new BigDecimal("14.00"), "ALLOWANCE"},
                {"EMPLOYEE_TAX",      new BigDecimal("30.00"), "DEDUCTION"},
                {"PENSION",           new BigDecimal("6.00"),  "DEDUCTION"},
                {"MEDICAL_INSURANCE", new BigDecimal("5.00"),  "DEDUCTION"},
                {"OTHERS",            new BigDecimal("5.00"),  "DEDUCTION"},
        };

        for (Object[] d : deductions) {
            Deduction deduction = new Deduction((String) d[0], (BigDecimal) d[1], (String) d[2]);
            deductionRepository.save(deduction);
        }
        log.info("Seeded {} deductions/allowances", deductions.length);
    }

    private void seedUsers() {
        if (userRepository.existsByEmail("admin@erp.rw")) {
            log.info("Admin user already exists, skipping user seeding...");
            return;
        }

        User admin = new User();
        admin.setEmail("admin@erp.rw");
        admin.setPassword(passwordEncoder.encode("admin123"));
        admin.setFirstName("System");
        admin.setLastName("Admin");
        admin.setPhone("+250780000001");
        admin.setRole("ROLE_ADMIN");
        admin.setStatus("ACTIVE");
        userRepository.save(admin);

        User manager = new User();
        manager.setEmail("manager@erp.rw");
        manager.setPassword(passwordEncoder.encode("manager123"));
        manager.setFirstName("Payroll");
        manager.setLastName("Manager");
        manager.setPhone("+250780000002");
        manager.setRole("ROLE_MANAGER");
        manager.setStatus("ACTIVE");
        userRepository.save(manager);

        log.info("Seeded admin (admin@erp.rw / admin123) and manager (manager@erp.rw / manager123)");
    }

    private void seedEmployees() {
        if (employeeRepository.count() > 0) {
            log.info("Employees already seeded, skipping...");
            return;
        }

        Object[][] data = {
                {"Alice",  "Uwimana",  "alice@erp.rw",   "Kigali",  "+250781000001", "1990-03-15", "EMP-001", "Engineering",  "Software Engineer",    new BigDecimal("850000.00"), "2022-01-10"},
                {"Bob",    "Niyonzima","bob@erp.rw",      "Musanze", "+250781000002", "1988-07-22", "EMP-002", "Finance",      "Accountant",           new BigDecimal("720000.00"), "2021-06-01"},
                {"Claire", "Mukamana", "claire@erp.rw",   "Huye",    "+250781000003", "1995-11-30", "EMP-003", "HR",           "HR Specialist",        new BigDecimal("680000.00"), "2023-03-15"},
        };

        for (Object[] d : data) {
            Employee emp = new Employee();
            emp.setFirstName((String) d[0]);
            emp.setLastName((String) d[1]);
            emp.setEmail((String) d[2]);
            emp.setDistrict((String) d[3]);
            emp.setMobile((String) d[4]);
            emp.setDateOfBirth(LocalDate.parse((String) d[5]));
            emp = employeeRepository.save(emp);

            Employment employment = new Employment();
            employment.setEmployee(emp);
            employment.setEmployeeId((String) d[6]);
            employment.setDepartment((String) d[7]);
            employment.setPosition((String) d[8]);
            employment.setBaseSalary((BigDecimal) d[9]);
            employment.setJoiningDate(LocalDate.parse((String) d[10]));
            employment.setStatus(EmployeeStatus.ACTIVE);
            employmentRepository.save(employment);

            User user = new User();
            user.setEmail(emp.getEmail());
            user.setPassword(passwordEncoder.encode("Password@1"));
            user.setFirstName(emp.getFirstName());
            user.setLastName(emp.getLastName());
            user.setPhone(emp.getMobile());
            user.setRole("ROLE_EMPLOYEE");
            user.setStatus("ACTIVE");
            user.setEmployee(emp);
            userRepository.save(user);
        }

        log.info("Seeded {} employees (password: Password@1)", data.length);
    }
}
