package com.exam.template.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

@Entity
@Table(name = "deductions")
public class Deduction extends BaseEntity {

    @NotBlank
    @Column(unique = true, nullable = false)
    private String name;

    @NotNull
    @Column(nullable = false, precision = 5, scale = 2)
    private BigDecimal percentage;

    /**
     * DEDUCTION = reduces net salary; ALLOWANCE = added to base salary for gross
     */
    @NotBlank
    @Column(name = "deduction_type", nullable = false)
    private String deductionType;

    public Deduction() {}

    public Deduction(String name, BigDecimal percentage, String deductionType) {
        this.name = name;
        this.percentage = percentage;
        this.deductionType = deductionType;
    }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public BigDecimal getPercentage() { return percentage; }
    public void setPercentage(BigDecimal percentage) { this.percentage = percentage; }

    public String getDeductionType() { return deductionType; }
    public void setDeductionType(String deductionType) { this.deductionType = deductionType; }
}
