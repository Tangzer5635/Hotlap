package com.tangzer.hotlap.dto;

import com.tangzer.hotlap.entity.Jeu;
import com.tangzer.hotlap.entity.Meteo;

import java.time.LocalDate;

public record LeaderboardLigneDto(
        int position,
        Long chronoId,
        PiloteDto pilote,
        String voiture,
        String categorie,
        Jeu jeu,
        Meteo meteo,
        long tempsMs,
        long ecartMs,
        Double vitesseKmh,
        LocalDate dateTour,
        String commentaire
) {}
