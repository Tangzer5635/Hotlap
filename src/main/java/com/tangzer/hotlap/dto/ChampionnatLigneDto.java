package com.tangzer.hotlap.dto;

public record ChampionnatLigneDto(
        int position,
        PiloteDto pilote,
        int points,
        int victoires,
        int podiums,
        int circuits
) {}
