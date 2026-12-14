package com.tangzer.hotlap.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;

@Entity
@Getter @Setter @NoArgsConstructor
public class Chrono {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long tempsMs; // 1:42.345 -> 102345

    @Column(nullable = false)
    private LocalDate dateTour;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false)
    private Jeu jeu;

    @ManyToOne(optional = false)
    private Pilote pilote;

    @ManyToOne(optional = false)
    private Circuit circuit;

    @ManyToOne(optional = false)
    private Voiture voiture;
}