package com.tangzer.hotlap.service;

import com.tangzer.hotlap.dto.*;
import com.tangzer.hotlap.entity.*;

// Conversions entité -> DTO, regroupées ici pour ne pas les répéter dans chaque service
public final class Mapper {

    private Mapper() {
    }

    public static PiloteDto toDto(Pilote p) {
        return new PiloteDto(p.getId(), p.getPseudo(), p.getNumero(), p.getCouleur());
    }

    public static CircuitDto toDto(Circuit c) {
        return new CircuitDto(c.getId(), c.getNom(), c.getPays(), c.getLongueurKm());
    }

    public static VoitureDto toDto(Voiture v) {
        return new VoitureDto(v.getId(), v.getMarque(), v.getModele(), v.getCategorie());
    }

    public static String nomVoiture(Voiture v) {
        return v.getMarque() + " " + v.getModele();
    }

    public static ChronoRecentDto toRecent(Chrono c) {
        return new ChronoRecentDto(
                c.getId(),
                toDto(c.getPilote()),
                c.getCircuit().getId(),
                c.getCircuit().getNom(),
                nomVoiture(c.getVoiture()),
                c.getJeu(),
                c.getTempsMs(),
                c.getDateTour()
        );
    }

    public static TourDto toTour(Chrono c) {
        return new TourDto(
                c.getId(),
                c.getDateTour(),
                c.getTempsMs(),
                nomVoiture(c.getVoiture()),
                c.getJeu(),
                c.getMeteo(),
                c.getCommentaire()
        );
    }

    // Vitesse moyenne en km/h, arrondie au dixième (null si la longueur du circuit est inconnue)
    public static Double vitesseKmh(Double longueurKm, long tempsMs) {
        if (longueurKm == null || tempsMs <= 0) {
            return null;
        }
        double kmh = longueurKm / (tempsMs / 3_600_000.0);
        return Math.round(kmh * 10) / 10.0;
    }
}
