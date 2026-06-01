package com.exam.template.dto;

import com.exam.template.entity.PayslipStatus;
import java.math.BigDecimal;
import java.time.LocalDateTime;

public class PayslipResponse {

    private Long id;
    private Long employeeId;
    private String employeeName;
    private String employeeCode;
    private String department;
    private String position;

    private int month;
    private int year;

    private BigDecimal baseSalary;
    private BigDecimal houseAllowance;
    private BigDecimal transportAllowance;
    private BigDecimal grossSalary;

    private BigDecimal employeeTax;
    private BigDecimal pension;
    private BigDecimal medicalInsurance;
    private BigDecimal others;
    private BigDecimal totalDeductions;

    private BigDecimal netSalary;
    private PayslipStatus status;
    private LocalDateTime createdAt;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Long getEmployeeId() { return employeeId; }
    public void setEmployeeId(Long employeeId) { this.employeeId = employeeId; }

    public String getEmployeeName() { return employeeName; }
    public void setEmployeeName(String employeeName) { this.employeeName = employeeName; }

    public String getEmployeeCode() { return employeeCode; }
    public void setEmployeeCode(String employeeCode) { this.employeeCode = employeeCode; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }

    public String getPosition() { return position; }
    public void setPosition(String position) { this.position = position; }

    public int getMonth() { return month; }
    public void setMonth(int month) { this.month = month; }

    public int getYear() { return year; }
    public void setYear(int year) { this.year = year; }

    public BigDecimal getBaseSalary() { return baseSalary; }
    public void setBaseSalary(BigDecimal baseSalary) { this.baseSalary = baseSalary; }

    public BigDecimal getHouseAllowance() { return houseAllowance; }
    public void setHouseAllowance(BigDecimal houseAllowance) { this.houseAllowance = houseAllowance; }

    public BigDecimal getTransportAllowance() { return transportAllowance; }
    public void setTransportAllowance(BigDecimal transportAllowance) { this.transportAllowance = transportAllowance; }

    public BigDecimal getGrossSalary() { return grossSalary; }
    public void setGrossSalary(BigDecimal grossSalary) { this.grossSalary = grossSalary; }

    public BigDecimal getEmployeeTax() { return employeeTax; }
    public void setEmployeeTax(BigDecimal employeeTax) { this.employeeTax = employeeTax; }

    public BigDecimal getPension() { return pension; }
    public void setPension(BigDecimal pension) { this.pension = pension; }

    public BigDecimal getMedicalInsurance() { return medicalInsurance; }
    public void setMedicalInsurance(BigDecimal medicalInsurance) { this.medicalInsurance = medicalInsurance; }

    public BigDecimal getOthers() { return others; }
    public void setOthers(BigDecimal others) { this.others = others; }

    public BigDecimal getTotalDeductions() { return totalDeductions; }
    public void setTotalDeductions(BigDecimal totalDeductions) { this.totalDeductions = totalDeductions; }

    public BigDecimal getNetSalary() { return netSalary; }
    public void setNetSalary(BigDecimal netSalary) { this.netSalary = netSalary; }

    public PayslipStatus getStatus() { return status; }
    public void setStatus(PayslipStatus status) { this.status = status; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
}
