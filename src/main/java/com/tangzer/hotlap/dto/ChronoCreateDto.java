// ChronoCreateDto.java
package com.tangzer.hotlap.dto;

import com.tangzer.hotlap.entity.Jeu;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import java.time.LocalDate;

public record ChronoCreateDto(
        @NotNull Long piloteId,
        @NotNull Long circuitId,
        @NotNull Long voitureId,
        @NotNull @Positive Long tempsMs,
        @NotNull Jeu jeu,
        LocalDate dateTour
) {}