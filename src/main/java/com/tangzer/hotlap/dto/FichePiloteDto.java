package com.tangzer.hotlap.dto;

import java.util.List;

public record FichePiloteDto(
        PiloteDto pilote,
        long nbTours,
        int nbVictoires,
        int nbPodiums,
        int points,
        List<RecordPiloteDto> records
) {}
