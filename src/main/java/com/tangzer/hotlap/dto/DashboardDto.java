package com.tangzer.hotlap.dto;

import java.util.List;

public record DashboardDto(
        long nbChronos,
        long nbPilotes,
        long nbCircuits,
        long nbVoitures,
        List<ChronoRecentDto> derniersChronos,
        List<ChronoRecentDto> derniersRecords
) {}
