package com.tangzer.hotlap.dto;

import com.tangzer.hotlap.entity.Jeu;
import com.tangzer.hotlap.entity.Meteo;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;

import java.time.LocalDate;

public record ChronoCreateDto(
        @NotNull(message = "Pilote obligatoire") Long piloteId,
        @NotNull(message = "Circuit obligatoire") Long circuitId,
        @NotNull(message = "Voiture obligatoire") Long voitureId,
        @NotNull(message = "Temps obligatoire")
        @Positive(message = "Temps invalide")
        @Max(value = 1_800_000, message = "Un tour de plus de 30 minutes ? Vraiment ?")
        Long tempsMs,
        @NotNull(message = "Jeu obligatoire") Jeu jeu,
        @NotNull(message = "Météo obligatoire") Meteo meteo,
        @PastOrPresent(message = "La date ne peut pas être dans le futur") LocalDate dateTour,
        @Size(max = 255, message = "Commentaire : 255 caractères maximum") String commentaire
) {}
