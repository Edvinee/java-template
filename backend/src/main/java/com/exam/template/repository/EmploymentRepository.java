package com.exam.template.repository;

import com.exam.template.entity.Employee;
import com.exam.template.entity.Employment;
import com.exam.template.entity.EmployeeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EmploymentRepository extends JpaRepository<Employment, Long> {

    Optional<Employment> findByEmployee(Employee employee);

    Optional<Employment> findByEmployeeId(String employeeId);

    boolean existsByEmployeeId(String employeeId);

    List<Employment> findByStatus(EmployeeStatus status);
}
