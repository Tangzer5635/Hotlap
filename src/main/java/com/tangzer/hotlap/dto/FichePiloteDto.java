// FichePiloteDto.java
package com.tangzer.hotlap.dto;

import java.util.List;

public record FichePiloteDto(
        Long id,
        String pseudo,
        long nbTours,
        int nbVictoires,
        List<RecordPiloteDto> records
) {}