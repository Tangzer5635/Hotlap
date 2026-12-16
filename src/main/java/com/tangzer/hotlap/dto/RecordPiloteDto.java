package com.tangzer.hotlap.dto;

import com.tangzer.hotlap.entity.Jeu;

public record RecordPiloteDto(
        Long circuitId,
        String circuit,
        String voiture,
        Jeu jeu,
        long tempsMs,
        int position,
        int nbPilotes,
        long ecartRecordMs
) {}
