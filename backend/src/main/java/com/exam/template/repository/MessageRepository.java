package com.exam.template.repository;

import com.exam.template.entity.Employee;
import com.exam.template.entity.Message;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MessageRepository extends JpaRepository<Message, Long> {

    List<Message> findByEmployee(Employee employee);

    List<Message> findByEmployeeOrderByCreatedAtDesc(Employee employee);
}
