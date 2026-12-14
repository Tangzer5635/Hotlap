package com.tangzer.hotlap.dto;

import jakarta.validation.constraints.NotBlank;

public record VoitureDto(Long id, @NotBlank String marque, @NotBlank String modele, String categorie) {}