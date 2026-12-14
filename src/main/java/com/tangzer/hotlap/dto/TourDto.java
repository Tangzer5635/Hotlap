// TourDto.java
package com.tangzer.hotlap.dto;

import com.tangzer.hotlap.entity.Jeu;
import java.time.LocalDate;

public record TourDto(Long id, LocalDate dateTour, long tempsMs, String voiture, Jeu jeu) {}