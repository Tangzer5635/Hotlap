package com.tangzer.hotlap.dto;

import java.util.List;

public record ComparaisonDto(
        String pilote1,
        String pilote2,
        int victoires1,
        int victoires2,
        List<ComparaisonLigneDto> lignes
) {}