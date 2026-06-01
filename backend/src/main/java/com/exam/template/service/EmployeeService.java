package com.exam.template.service;

import com.exam.template.dto.EmployeeRequest;
import com.exam.template.dto.EmployeeResponse;
import com.exam.template.entity.Employee;
import com.exam.template.entity.EmployeeStatus;
import com.exam.template.entity.Employment;
import com.exam.template.entity.User;
import com.exam.template.exception.DuplicateResourceException;
import com.exam.template.exception.ResourceNotFoundException;
import com.exam.template.repository.EmployeeRepository;
import com.exam.template.repository.EmploymentRepository;
import com.exam.template.repository.UserRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class EmployeeService {

    private static final Logger log = LoggerFactory.getLogger(EmployeeService.class);

    private final EmployeeRepository employeeRepository;
    private final EmploymentRepository employmentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public EmployeeService(EmployeeRepository employeeRepository,
                           EmploymentRepository employmentRepository,
                           UserRepository userRepository,
                           PasswordEncoder passwordEncoder) {
        this.employeeRepository = employeeRepository;
        this.employmentRepository = employmentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional
    public EmployeeResponse create(EmployeeRequest request) {
        if (employeeRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Employee with email '" + request.getEmail() + "' already exists");
        }
        if (employmentRepository.existsByEmployeeId(request.getEmployeeId())) {
            throw new DuplicateResourceException("Employee code '" + request.getEmployeeId() + "' already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("User account for '" + request.getEmail() + "' already exists");
        }

        Employee employee = new Employee();
        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setEmail(request.getEmail());
        employee.setDistrict(request.getDistrict());
        employee.setMobile(request.getMobile());
        employee.setDateOfBirth(request.getDateOfBirth());
        employee = employeeRepository.save(employee);

        Employment employment = new Employment();
        employment.setEmployee(employee);
        employment.setEmployeeId(request.getEmployeeId());
        employment.setDepartment(request.getDepartment());
        employment.setPosition(request.getPosition());
        employment.setBaseSalary(request.getBaseSalary());
        employment.setJoiningDate(request.getJoiningDate());
        employment.setStatus(EmployeeStatus.ACTIVE);
        employment = employmentRepository.save(employment);

        String rawPassword = (request.getPassword() != null && !request.getPassword().isBlank())
                ? request.getPassword() : "Password@1";

        User user = new User();
        user.setEmail(employee.getEmail());
        user.setPassword(passwordEncoder.encode(rawPassword));
        user.setFirstName(employee.getFirstName());
        user.setLastName(employee.getLastName());
        user.setPhone(employee.getMobile());
        user.setRole("ROLE_EMPLOYEE");
        user.setStatus("ACTIVE");
        user.setEmployee(employee);
        userRepository.save(user);

        log.info("Employee created: {} ({})", employee.getEmail(), employment.getEmployeeId());
        return toResponse(employee, employment);
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> findAll() {
        return employeeRepository.findAll().stream()
                .map(this::toResponseWithEmployment)
                .collect(Collectors.toList());
    }

    @Transactional(readOnly = true)
    public EmployeeResponse findById(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        return toResponseWithEmployment(employee);
    }

    @Transactional(readOnly = true)
    public EmployeeResponse findByEmail(String email) {
        Employee employee = employeeRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with email: " + email));
        return toResponseWithEmployment(employee);
    }

    @Transactional
    public EmployeeResponse update(Long id, EmployeeRequest request) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));

        if (!employee.getEmail().equals(request.getEmail())
                && employeeRepository.existsByEmail(request.getEmail())) {
            throw new DuplicateResourceException("Email '" + request.getEmail() + "' is already in use");
        }

        employee.setFirstName(request.getFirstName());
        employee.setLastName(request.getLastName());
        employee.setEmail(request.getEmail());
        employee.setDistrict(request.getDistrict());
        employee.setMobile(request.getMobile());
        employee.setDateOfBirth(request.getDateOfBirth());
        employee = employeeRepository.save(employee);

        Employment employment = employmentRepository.findByEmployee(employee)
                .orElseThrow(() -> new ResourceNotFoundException("Employment record not found for employee id: " + id));

        employment.setDepartment(request.getDepartment());
        employment.setPosition(request.getPosition());
        employment.setBaseSalary(request.getBaseSalary());
        employment.setJoiningDate(request.getJoiningDate());
        employment = employmentRepository.save(employment);

        log.info("Employee updated: {}", employee.getEmail());
        return toResponse(employee, employment);
    }

    @Transactional
    public void delete(Long id) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        userRepository.findByEmail(employee.getEmail()).ifPresent(userRepository::delete);
        employmentRepository.findByEmployee(employee).ifPresent(employmentRepository::delete);
        employeeRepository.delete(employee);
        log.info("Employee deleted: {}", employee.getEmail());
    }

    @Transactional
    public EmployeeResponse updateStatus(Long id, String status) {
        Employee employee = employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
        Employment employment = employmentRepository.findByEmployee(employee)
                .orElseThrow(() -> new ResourceNotFoundException("Employment not found for employee id: " + id));

        EmployeeStatus newStatus;
        try {
            newStatus = EmployeeStatus.valueOf(status.toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new IllegalArgumentException("Invalid status. Use ACTIVE or INACTIVE");
        }
        employment.setStatus(newStatus);
        employmentRepository.save(employment);

        log.info("Employee {} status updated to {}", employee.getEmail(), newStatus);
        return toResponse(employee, employment);
    }

    private EmployeeResponse toResponseWithEmployment(Employee employee) {
        Employment employment = employmentRepository.findByEmployee(employee).orElse(null);
        return toResponse(employee, employment);
    }

    private EmployeeResponse toResponse(Employee employee, Employment employment) {
        EmployeeResponse r = new EmployeeResponse();
        r.setId(employee.getId());
        r.setFirstName(employee.getFirstName());
        r.setLastName(employee.getLastName());
        r.setEmail(employee.getEmail());
        r.setDistrict(employee.getDistrict());
        r.setMobile(employee.getMobile());
        r.setDateOfBirth(employee.getDateOfBirth());
        r.setCreatedAt(employee.getCreatedAt());
        if (employment != null) {
            r.setEmployeeId(employment.getEmployeeId());
            r.setDepartment(employment.getDepartment());
            r.setPosition(employment.getPosition());
            r.setBaseSalary(employment.getBaseSalary());
            r.setStatus(employment.getStatus());
            r.setJoiningDate(employment.getJoiningDate());
        }
        return r;
    }
}
