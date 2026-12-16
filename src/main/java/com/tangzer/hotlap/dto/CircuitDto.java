package com.tangzer.hotlap.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Positive;

public record CircuitDto(
        Long id,
        @NotBlank(message = "Le nom du circuit est obligatoire")
        String nom,
        String pays,
        @Positive(message = "La longueur doit être positive")
        Double longueurKm
) {}
