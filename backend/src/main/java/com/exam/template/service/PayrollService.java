package com.exam.template.service;

import com.exam.template.dto.MessageResponse;
import com.exam.template.dto.PayslipResponse;
import com.exam.template.entity.*;
import com.exam.template.exception.PayrollException;
import com.exam.template.exception.ResourceNotFoundException;
import com.exam.template.repository.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Month;
import java.util.List;
import java.util.stream.Collectors;

@Service
public class PayrollService {

    private static final Logger log = LoggerFactory.getLogger(PayrollService.class);

    private final EmploymentRepository employmentRepository;
    private final DeductionRepository deductionRepository;
    private final PayslipRepository payslipRepository;
    private final MessageRepository messageRepository;
    private final EmployeeRepository employeeRepository;

    public PayrollService(EmploymentRepository employmentRepository,
                          DeductionRepository deductionRepository,
                          PayslipRepository payslipRepository,
                          MessageRepository messageRepository,
                          EmployeeRepository employeeRepository) {
        this.employmentRepository = employmentRepository;
        this.deductionRepository = deductionRepository;
        this.payslipRepository = payslipRepository;
        this.messageRepository = messageRepository;
        this.employeeRepository = employeeRepository;
    }

    @Transactional
    public List<PayslipResponse> processPayroll(int month, int year) {
        List<Employment> activeEmployments = employmentRepository.findByStatus(EmployeeStatus.ACTIVE);
        if (activeEmployments.isEmpty()) {
            throw new PayrollException("No active employees found for payroll processing");
        }

        List<Deduction> allDeductions = deductionRepository.findAll();

        List<Payslip> created = activeEmployments.stream()
                .filter(emp -> !payslipRepository.existsByEmployeeAndMonthAndYear(emp.getEmployee(), month, year))
                .map(emp -> buildPayslip(emp, month, year, allDeductions))
                .map(payslipRepository::save)
                .collect(Collectors.toList());

        log.info("Payroll processed for {}/{}: {} payslips generated", month, year, created.size());
        return created.stream().map(this::toPayslipResponse).collect(Collectors.toList());
    }

    @Transactional
    public PayslipResponse approvePayslip(Long payslipId) {
        Payslip payslip = payslipRepository.findById(payslipId)
                .orElseThrow(() -> new ResourceNotFoundException("Payslip not found with id: " + payslipId));

        if (payslip.getStatus() != PayslipStatus.PENDING) {
            throw new PayrollException("Payslip " + payslipId + " is already " + payslip.getStatus());
        }

        payslip.setStatus(PayslipStatus.PAID);
        payslip = payslipRepository.save(payslip);

        generateMessage(payslip);

        log.info("Payslip {} approved and set to PAID", payslipId);
        return toPayslipResponse(payslip);
    }

    @Transactional(readOnly = true)
    public List<PayslipResponse> findAll() {
        return payslipRepository.findAll().stream()
                .map(this::toPayslipResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PayslipResponse> findByMonthAndYear(int month, int year) {
        return payslipRepository.findByMonthAndYear(month, year).stream()
                .map(this::toPayslipResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public PayslipResponse findById(Long id) {
        Payslip p = payslipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payslip not found with id: " + id));
        return toPayslipResponse(p);
    }

    @Transactional(readOnly = true)
    public List<PayslipResponse> findByEmployee(Employee employee) {
        return payslipRepository.findByEmployee(employee).stream()
                .map(this::toPayslipResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<PayslipResponse> findPendingByEmployee(Employee employee) {
        return payslipRepository.findByEmployeeAndStatus(employee, PayslipStatus.PENDING).stream()
                .map(this::toPayslipResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public List<MessageResponse> findMessagesByEmployee(Employee employee) {
        return messageRepository.findByEmployeeOrderByCreatedAtDesc(employee).stream()
                .map(this::toMessageResponse)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public String generatePayslipText(Long id) {
        Payslip p = payslipRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payslip not found with id: " + id));

        Employment employment = employmentRepository.findByEmployee(p.getEmployee()).orElse(null);
        String empCode = employment != null ? employment.getEmployeeId() : "N/A";
        String dept = employment != null ? employment.getDepartment() : "N/A";
        String pos = employment != null ? employment.getPosition() : "N/A";
        String monthName = Month.of(p.getMonth()).name();

        List<Deduction> deductions = deductionRepository.findAll();

        StringBuilder sb = new StringBuilder();
        sb.append("========================================\n");
        sb.append("       RWANDA GOVERNMENT ERP\n");
        sb.append("   PAYSLIP - ").append(monthName).append(" ").append(p.getYear()).append("\n");
        sb.append("========================================\n");
        sb.append(String.format("Employee   : %s%n", p.getEmployee().getFullName()));
        sb.append(String.format("Employee ID: %s%n", empCode));
        sb.append(String.format("Department : %s%n", dept));
        sb.append(String.format("Position   : %s%n", pos));
        sb.append("========================================\n");
        sb.append("EARNINGS:\n");
        sb.append(String.format("  Base Salary              : %,.2f RWF%n", p.getBaseSalary()));
        sb.append(String.format("  House Allowance (%.0f%%)   : %,.2f RWF%n",
                getPct(deductions, "HOUSING"), p.getHouseAllowance()));
        sb.append(String.format("  Transport Allowance (%.0f%%): %,.2f RWF%n",
                getPct(deductions, "TRANSPORT"), p.getTransportAllowance()));
        sb.append(String.format("  GROSS SALARY             : %,.2f RWF%n", p.getGrossSalary()));
        sb.append("========================================\n");
        sb.append("DEDUCTIONS:\n");
        sb.append(String.format("  Employee Tax (%.0f%%)       : %,.2f RWF%n",
                getPct(deductions, "EMPLOYEE_TAX"), p.getEmployeeTax()));
        sb.append(String.format("  Pension (%.0f%%)            : %,.2f RWF%n",
                getPct(deductions, "PENSION"), p.getPension()));
        sb.append(String.format("  Medical Insurance (%.0f%%)  : %,.2f RWF%n",
                getPct(deductions, "MEDICAL_INSURANCE"), p.getMedicalInsurance()));
        sb.append(String.format("  Others (%.0f%%)             : %,.2f RWF%n",
                getPct(deductions, "OTHERS"), p.getOthers()));
        sb.append(String.format("  TOTAL DEDUCTIONS         : %,.2f RWF%n", p.getTotalDeductions()));
        sb.append("========================================\n");
        sb.append(String.format("NET SALARY                 : %,.2f RWF%n", p.getNetSalary()));
        sb.append("========================================\n");
        sb.append(String.format("Status: %s%n", p.getStatus()));
        sb.append("========================================\n");
        return sb.toString();
    }

    private double getPct(List<Deduction> deductions, String name) {
        return deductions.stream()
                .filter(d -> d.getName().equalsIgnoreCase(name))
                .findFirst()
                .map(d -> d.getPercentage().doubleValue())
                .orElse(0.0);
    }

    private Payslip buildPayslip(Employment employment, int month, int year, List<Deduction> deductions) {
        BigDecimal base = employment.getBaseSalary();

        BigDecimal housePct = findPct(deductions, "HOUSING",           new BigDecimal("14.00"));
        BigDecimal transPct = findPct(deductions, "TRANSPORT",         new BigDecimal("14.00"));
        BigDecimal taxPct   = findPct(deductions, "EMPLOYEE_TAX",      new BigDecimal("30.00"));
        BigDecimal pensPct  = findPct(deductions, "PENSION",           new BigDecimal("6.00"));
        BigDecimal medPct   = findPct(deductions, "MEDICAL_INSURANCE", new BigDecimal("5.00"));
        BigDecimal othPct   = findPct(deductions, "OTHERS",            new BigDecimal("5.00"));

        BigDecimal house     = pct(base, housePct);
        BigDecimal transport = pct(base, transPct);
        BigDecimal gross     = base.add(house).add(transport);

        BigDecimal tax       = pct(base, taxPct);
        BigDecimal pension   = pct(base, pensPct);
        BigDecimal medical   = pct(base, medPct);
        BigDecimal others    = pct(base, othPct);
        BigDecimal totalDed  = tax.add(pension).add(medical).add(others);

        if (totalDed.compareTo(gross) > 0) {
            throw new PayrollException("Total deductions exceed gross salary for: "
                    + employment.getEmployee().getEmail());
        }

        BigDecimal net = base.subtract(totalDed);

        Payslip payslip = new Payslip();
        payslip.setEmployee(employment.getEmployee());
        payslip.setMonth(month);
        payslip.setYear(year);
        payslip.setBaseSalary(base);
        payslip.setHouseAllowance(house);
        payslip.setTransportAllowance(transport);
        payslip.setGrossSalary(gross);
        payslip.setEmployeeTax(tax);
        payslip.setPension(pension);
        payslip.setMedicalInsurance(medical);
        payslip.setOthers(others);
        payslip.setTotalDeductions(totalDed);
        payslip.setNetSalary(net);
        payslip.setStatus(PayslipStatus.PENDING);
        return payslip;
    }

    private void generateMessage(Payslip payslip) {
        Employee employee = payslip.getEmployee();
        Employment employment = employmentRepository.findByEmployee(employee).orElse(null);
        String empCode = employment != null ? employment.getEmployeeId() : "N/A";
        String monthName = Month.of(payslip.getMonth()).name();

        String text = "Dear " + employee.getFirstName() + ",\n"
                + "Your salary of " + monthName + "/" + payslip.getYear() + " from Rwanda Government ERP\n"
                + payslip.getNetSalary() + " has been credited to your\n"
                + empCode + " account successfully.";

        Message msg = new Message();
        msg.setEmployee(employee);
        msg.setMessage(text);
        msg.setMonth(payslip.getMonth());
        msg.setYear(payslip.getYear());
        messageRepository.save(msg);
    }

    private BigDecimal findPct(List<Deduction> deductions, String name, BigDecimal fallback) {
        return deductions.stream()
                .filter(d -> d.getName().equalsIgnoreCase(name))
                .findFirst()
                .map(Deduction::getPercentage)
                .orElse(fallback);
    }

    private BigDecimal pct(BigDecimal base, BigDecimal percentage) {
        return base.multiply(percentage).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_UP);
    }

    private PayslipResponse toPayslipResponse(Payslip p) {
        Employment employment = employmentRepository.findByEmployee(p.getEmployee()).orElse(null);
        PayslipResponse r = new PayslipResponse();
        r.setId(p.getId());
        r.setEmployeeId(p.getEmployee().getId());
        r.setEmployeeName(p.getEmployee().getFullName());
        r.setEmployeeCode(employment != null ? employment.getEmployeeId() : null);
        r.setDepartment(employment != null ? employment.getDepartment() : null);
        r.setPosition(employment != null ? employment.getPosition() : null);
        r.setMonth(p.getMonth());
        r.setYear(p.getYear());
        r.setBaseSalary(p.getBaseSalary());
        r.setHouseAllowance(p.getHouseAllowance());
        r.setTransportAllowance(p.getTransportAllowance());
        r.setGrossSalary(p.getGrossSalary());
        r.setEmployeeTax(p.getEmployeeTax());
        r.setPension(p.getPension());
        r.setMedicalInsurance(p.getMedicalInsurance());
        r.setOthers(p.getOthers());
        r.setTotalDeductions(p.getTotalDeductions());
        r.setNetSalary(p.getNetSalary());
        r.setStatus(p.getStatus());
        r.setCreatedAt(p.getCreatedAt());
        return r;
    }

    private MessageResponse toMessageResponse(Message m) {
        MessageResponse r = new MessageResponse();
        r.setId(m.getId());
        r.setEmployeeId(m.getEmployee().getId());
        r.setEmployeeName(m.getEmployee().getFullName());
        r.setMessage(m.getMessage());
        r.setMonth(m.getMonth());
        r.setYear(m.getYear());
        r.setCreatedAt(m.getCreatedAt());
        return r;
    }
}
