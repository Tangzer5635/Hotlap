package com.tangzer.hotlap.dto;

// Carte d'un circuit : infos + détenteur du record
public record CircuitResumeDto(
        Long id,
        String nom,
        String pays,
        Double longueurKm,
        long nbChronos,
        int nbPilotes,
        Long recordMs,
        PiloteDto recordPilote
) {}
