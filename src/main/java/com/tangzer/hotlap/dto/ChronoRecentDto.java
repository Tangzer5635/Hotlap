package com.tangzer.hotlap.dto;

import com.tangzer.hotlap.entity.Jeu;

import java.time.LocalDate;

public record ChronoRecentDto(
        Long id,
        PiloteDto pilote,
        Long circuitId,
        String circuit,
        String voiture,
        Jeu jeu,
        long tempsMs,
        LocalDate dateTour
) {}
