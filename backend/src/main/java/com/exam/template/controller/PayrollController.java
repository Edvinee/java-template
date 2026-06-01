package com.exam.template.controller;

import com.exam.template.dto.MessageResponse;
import com.exam.template.dto.PayrollRequest;
import com.exam.template.dto.PayslipResponse;
import com.exam.template.entity.Employee;
import com.exam.template.exception.ResourceNotFoundException;
import com.exam.template.repository.EmployeeRepository;
import com.exam.template.service.PayrollService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.util.List;

@RestController
@RequestMapping("/api/payroll")
@Tag(name = "Payroll", description = "Payroll processing, approval, and payslip management")
public class PayrollController {

    private final PayrollService payrollService;
    private final EmployeeRepository employeeRepository;

    public PayrollController(PayrollService payrollService, EmployeeRepository employeeRepository) {
        this.payrollService = payrollService;
        this.employeeRepository = employeeRepository;
    }

    @PostMapping("/process")
    @PreAuthorize("hasAuthority('ROLE_MANAGER')")
    @Operation(summary = "Process payroll for a given month and year (Manager only)")
    public ResponseEntity<List<PayslipResponse>> processPayroll(@Valid @RequestBody PayrollRequest request) {
        List<PayslipResponse> payslips = payrollService.processPayroll(request.getMonth(), request.getYear());
        return ResponseEntity.status(HttpStatus.CREATED).body(payslips);
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAuthority('ROLE_ADMIN')")
    @Operation(summary = "Approve a payslip and trigger salary credit message (Admin only)")
    public ResponseEntity<PayslipResponse> approvePayslip(@PathVariable Long id) {
        return ResponseEntity.ok(payrollService.approvePayslip(id));
    }

    @GetMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_MANAGER')")
    @Operation(summary = "List all payslips (Admin, Manager)")
    public ResponseEntity<List<PayslipResponse>> getAll() {
        return ResponseEntity.ok(payrollService.findAll());
    }

    @GetMapping("/filter")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_MANAGER')")
    @Operation(summary = "Filter payslips by month and year (Admin, Manager)")
    public ResponseEntity<List<PayslipResponse>> getByMonthYear(@RequestParam int month,
                                                                 @RequestParam int year) {
        return ResponseEntity.ok(payrollService.findByMonthAndYear(month, year));
    }

    @GetMapping("/{id}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get a single payslip by ID")
    public ResponseEntity<PayslipResponse> getById(@PathVariable Long id, Authentication authentication) {
        PayslipResponse payslip = payrollService.findById(id);
        enforceEmployeeOwnership(payslip, authentication);
        return ResponseEntity.ok(payslip);
    }

    @GetMapping("/mine")
    @PreAuthorize("hasAuthority('ROLE_EMPLOYEE')")
    @Operation(summary = "Get own payslips (Employee only)")
    public ResponseEntity<List<PayslipResponse>> getMyPayslips(Authentication authentication) {
        Employee employee = resolveEmployee(authentication.getName());
        return ResponseEntity.ok(payrollService.findByEmployee(employee));
    }

    @GetMapping("/mine/pending")
    @PreAuthorize("hasAuthority('ROLE_EMPLOYEE')")
    @Operation(summary = "Get own pending payslips – view pending salary (Employee only)")
    public ResponseEntity<List<PayslipResponse>> getMyPendingPayslips(Authentication authentication) {
        Employee employee = resolveEmployee(authentication.getName());
        return ResponseEntity.ok(payrollService.findPendingByEmployee(employee));
    }

    @GetMapping("/{id}/download")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Download payslip as text file")
    public ResponseEntity<byte[]> downloadPayslip(@PathVariable Long id, Authentication authentication) {
        PayslipResponse payslip = payrollService.findById(id);
        enforceEmployeeOwnership(payslip, authentication);

        String content = payrollService.generatePayslipText(id);
        byte[] bytes = content.getBytes(StandardCharsets.UTF_8);

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.TEXT_PLAIN);
        headers.setContentDispositionFormData("attachment",
                "payslip-" + payslip.getEmployeeCode() + "-" + payslip.getMonth() + "-" + payslip.getYear() + ".txt");
        headers.setContentLength(bytes.length);

        return new ResponseEntity<>(bytes, headers, HttpStatus.OK);
    }

    @GetMapping("/messages/mine")
    @PreAuthorize("hasAuthority('ROLE_EMPLOYEE')")
    @Operation(summary = "Get salary credit messages for current employee (Employee only)")
    public ResponseEntity<List<MessageResponse>> getMyMessages(Authentication authentication) {
        Employee employee = resolveEmployee(authentication.getName());
        return ResponseEntity.ok(payrollService.findMessagesByEmployee(employee));
    }

    private Employee resolveEmployee(String email) {
        return employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Employee profile not found for: " + email));
    }

    private void enforceEmployeeOwnership(PayslipResponse payslip, Authentication auth) {
        boolean isEmployee = auth.getAuthorities().stream()
                .anyMatch(a -> a.getAuthority().equals("ROLE_EMPLOYEE"));
        if (isEmployee) {
            Employee employee = resolveEmployee(auth.getName());
            if (!payslip.getEmployeeId().equals(employee.getId())) {
                throw new ResourceNotFoundException("Payslip not found with id: " + payslip.getId());
            }
        }
    }
}
