package com.tangzer.hotlap.dto;

import jakarta.validation.constraints.NotBlank;

public record VoitureDto(
        Long id,
        @NotBlank(message = "La marque est obligatoire")
        String marque,
        @NotBlank(message = "Le modèle est obligatoire")
        String modele,
        String categorie
) {}
