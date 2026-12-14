// RecordPiloteDto.java
package com.tangzer.hotlap.dto;

public record RecordPiloteDto(
        Long circuitId,
        String circuit,
        String voiture,
        long tempsMs,
        int position,
        int nbPilotes
) {}