package com.exam.template.repository;

import com.exam.template.entity.Employee;
import com.exam.template.entity.Payslip;
import com.exam.template.entity.PayslipStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PayslipRepository extends JpaRepository<Payslip, Long> {

    boolean existsByEmployeeAndMonthAndYear(Employee employee, int month, int year);

    List<Payslip> findByEmployee(Employee employee);

    List<Payslip> findByMonthAndYear(int month, int year);

    List<Payslip> findByStatus(PayslipStatus status);

    List<Payslip> findByEmployeeAndStatus(Employee employee, PayslipStatus status);
}
