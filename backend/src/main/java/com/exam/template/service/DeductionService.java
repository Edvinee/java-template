package com.exam.template.service;

import com.exam.template.dto.DeductionRequest;
import com.exam.template.dto.DeductionResponse;
import com.exam.template.entity.Deduction;
import com.exam.template.exception.DuplicateResourceException;
import com.exam.template.exception.ResourceNotFoundException;
import com.exam.template.repository.DeductionRepository;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class DeductionService {

    private static final Logger log = LoggerFactory.getLogger(DeductionService.class);

    private final DeductionRepository deductionRepository;

    public DeductionService(DeductionRepository deductionRepository) {
        this.deductionRepository = deductionRepository;
    }

    public DeductionResponse create(DeductionRequest request) {
        if (deductionRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Deduction '" + request.getName() + "' already exists");
        }
        validateType(request.getDeductionType());
        Deduction deduction = new Deduction(request.getName(), request.getPercentage(), request.getDeductionType().toUpperCase());
        deduction = deductionRepository.save(deduction);
        log.info("Deduction created: {}", deduction.getName());
        return toResponse(deduction);
    }

    public List<DeductionResponse> findAll() {
        return deductionRepository.findAll().stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    public DeductionResponse findById(Long id) {
        Deduction d = deductionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Deduction not found with id: " + id));
        return toResponse(d);
    }

    public DeductionResponse update(Long id, DeductionRequest request) {
        Deduction d = deductionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Deduction not found with id: " + id));

        if (!d.getName().equals(request.getName()) && deductionRepository.existsByName(request.getName())) {
            throw new DuplicateResourceException("Deduction '" + request.getName() + "' already exists");
        }
        validateType(request.getDeductionType());

        d.setName(request.getName());
        d.setPercentage(request.getPercentage());
        d.setDeductionType(request.getDeductionType().toUpperCase());
        d = deductionRepository.save(d);
        log.info("Deduction updated: {}", d.getName());
        return toResponse(d);
    }

    public void delete(Long id) {
        Deduction d = deductionRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Deduction not found with id: " + id));
        deductionRepository.delete(d);
        log.info("Deduction deleted: {}", d.getName());
    }

    private void validateType(String type) {
        if (!"DEDUCTION".equalsIgnoreCase(type) && !"ALLOWANCE".equalsIgnoreCase(type)) {
            throw new IllegalArgumentException("deductionType must be DEDUCTION or ALLOWANCE");
        }
    }

    private DeductionResponse toResponse(Deduction d) {
        DeductionResponse r = new DeductionResponse();
        r.setId(d.getId());
        r.setName(d.getName());
        r.setPercentage(d.getPercentage());
        r.setDeductionType(d.getDeductionType());
        r.setCreatedAt(d.getCreatedAt());
        return r;
    }
}
