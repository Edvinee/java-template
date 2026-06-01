package com.exam.template.controller;

import com.exam.template.dto.DeductionRequest;
import com.exam.template.dto.DeductionResponse;
import com.exam.template.service.DeductionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/deductions")
@Tag(name = "Deductions", description = "Payroll deductions and allowances configuration")
public class DeductionController {

    private final DeductionService deductionService;

    public DeductionController(DeductionService deductionService) {
        this.deductionService = deductionService;
    }

    @PostMapping
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_MANAGER')")
    @Operation(summary = "Create a deduction/allowance (Admin, Manager)")
    public ResponseEntity<DeductionResponse> create(@Valid @RequestBody DeductionRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(deductionService.create(request));
    }

    @GetMapping
    @Operation(summary = "List all deductions and allowances")
    public ResponseEntity<List<DeductionResponse>> getAll() {
        return ResponseEntity.ok(deductionService.findAll());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get deduction by ID")
    public ResponseEntity<DeductionResponse> getById(@PathVariable Long id) {
        return ResponseEntity.ok(deductionService.findById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_MANAGER')")
    @Operation(summary = "Update deduction (Admin, Manager)")
    public ResponseEntity<DeductionResponse> update(@PathVariable Long id,
                                                    @Valid @RequestBody DeductionRequest request) {
        return ResponseEntity.ok(deductionService.update(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyAuthority('ROLE_ADMIN', 'ROLE_MANAGER')")
    @Operation(summary = "Delete deduction (Admin, Manager)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        deductionService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
