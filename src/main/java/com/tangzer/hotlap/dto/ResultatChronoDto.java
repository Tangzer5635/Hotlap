package com.tangzer.hotlap.dto;

// Réponse après l'ajout d'un chrono : où il se classe et s'il bat un record
public record ResultatChronoDto(
        Long chronoId,
        Long circuitId,
        String circuit,
        int position,
        int nbPilotes,
        boolean recordCircuit,
        boolean recordPerso,
        Long gainMs,        // temps gagné sur l'ancien record perso (null si premier tour)
        long ecartRecordMs  // écart au record du circuit (0 si c'est le record)
) {}
