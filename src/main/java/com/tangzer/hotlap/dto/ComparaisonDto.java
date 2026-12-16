package com.tangzer.hotlap.dto;

import java.util.List;

public record ComparaisonDto(
        PiloteDto pilote1,
        PiloteDto pilote2,
        int victoires1,
        int victoires2,
        List<ComparaisonLigneDto> lignes
) {}
