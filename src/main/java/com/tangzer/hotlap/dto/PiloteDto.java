package com.tangzer.hotlap.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record PiloteDto(
        Long id,
        @NotBlank(message = "Le pseudo est obligatoire")
        @Size(max = 20, message = "Pseudo : 20 caractères maximum")
        String pseudo,
        @Min(value = 0, message = "Numéro entre 0 et 999")
        @Max(value = 999, message = "Numéro entre 0 et 999")
        Integer numero,
        @Pattern(regexp = "^#[0-9a-fA-F]{6}$", message = "Couleur invalide (format #rrggbb)")
        String couleur
) {}
