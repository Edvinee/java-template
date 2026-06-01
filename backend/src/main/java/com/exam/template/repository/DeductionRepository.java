package com.exam.template.repository;

import com.exam.template.entity.Deduction;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface DeductionRepository extends JpaRepository<Deduction, Long> {

    Optional<Deduction> findByName(String name);

    boolean existsByName(String name);

    List<Deduction> findByDeductionType(String deductionType);
}
