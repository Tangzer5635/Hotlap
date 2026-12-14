// LeaderboardLigneDto.java
package com.tangzer.hotlap.dto;

import com.tangzer.hotlap.entity.Jeu;
import java.time.LocalDate;

public record LeaderboardLigneDto(
        int position,
        Long piloteId,
        String pilote,
        String voiture,
        Jeu jeu,
        long tempsMs,
        long ecartMs,
        LocalDate dateTour
) {}