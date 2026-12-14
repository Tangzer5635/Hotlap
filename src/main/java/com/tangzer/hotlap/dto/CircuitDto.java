package com.tangzer.hotlap.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record CircuitDto(Long id, @NotBlank String nom, String pays, @Positive Double longueurKm) {}