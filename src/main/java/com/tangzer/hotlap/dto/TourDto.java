package com.tangzer.hotlap.dto;

import com.tangzer.hotlap.entity.Jeu;
import com.tangzer.hotlap.entity.Meteo;

import java.time.LocalDate;

public record TourDto(
        Long id,
        LocalDate dateTour,
        long tempsMs,
        String voiture,
        Jeu jeu,
        Meteo meteo,
        String commentaire
) {}
