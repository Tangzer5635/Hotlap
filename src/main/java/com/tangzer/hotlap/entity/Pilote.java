package com.tangzer.hotlap.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Entity
@Getter @Setter @NoArgsConstructor
public class Pilote {

    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String pseudo;

    private Integer numero; // numéro de course, ex : 7

    private String couleur; // couleur du pilote dans l'appli, ex : #ffd400
}
