package com.tangzer.hotlap.service;

import com.tangzer.hotlap.dto.CircuitResumeDto;
import com.tangzer.hotlap.dto.LeaderboardLigneDto;
import com.tangzer.hotlap.dto.PiloteDto;
import com.tangzer.hotlap.entity.*;
import com.tangzer.hotlap.repository.ChronoRepository;
import com.tangzer.hotlap.repository.CircuitRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class LeaderboardService {

    private final ChronoRepository chronoRepo;
    private final CircuitRepository circuitRepo;

    public LeaderboardService(ChronoRepository chronoRepo, CircuitRepository circuitRepo) {
        this.chronoRepo = chronoRepo;
        this.circuitRepo = circuitRepo;
    }

    /**
     * Cœur de l'appli : le meilleur tour de chaque pilote sur un circuit, du plus rapide au plus lent.
     * Les filtres sont optionnels (null = pas de filtre).
     * Utilisé par le leaderboard, la fiche pilote, le duel, le championnat et l'accueil.
     */
    public List<Chrono> meilleursTours(Long circuitId, Jeu jeu, String categorie, Meteo meteo) {
        List<Chrono> res = new ArrayList<>();
        Set<Long> pilotesDejaClasses = new HashSet<>();

        for (Chrono c : chronoRepo.findByCircuitIdOrderByTempsMsAscIdAsc(circuitId)) {
            if (jeu != null && c.getJeu() != jeu) {
                continue;
            }
            if (meteo != null && c.getMeteo() != meteo) {
                continue;
            }
            if (categorie != null && !categorie.isBlank()
                    && !categorie.equalsIgnoreCase(c.getVoiture().getCategorie())) {
                continue;
            }
            // La liste est triée : le premier tour rencontré pour un pilote est son meilleur
            if (pilotesDejaClasses.add(c.getPilote().getId())) {
                res.add(c);
            }
        }
        return res;
    }

    public List<LeaderboardLigneDto> getLeaderboard(Long circuitId, Jeu jeu, String categorie, Meteo meteo) {
        Circuit circuit = circuitRepo.findById(circuitId)
                .orElseThrow(() -> Erreurs.introuvable("Circuit"));

        List<Chrono> tours = meilleursTours(circuitId, jeu, categorie, meteo);
        List<LeaderboardLigneDto> res = new ArrayList<>();
        if (tours.isEmpty()) {
            return res;
        }

        long meilleur = tours.get(0).getTempsMs();
        for (int i = 0; i < tours.size(); i++) {
            Chrono c = tours.get(i);
            res.add(new LeaderboardLigneDto(
                    i + 1,
                    c.getId(),
                    Mapper.toDto(c.getPilote()),
                    Mapper.nomVoiture(c.getVoiture()),
                    c.getVoiture().getCategorie(),
                    c.getJeu(),
                    c.getMeteo(),
                    c.getTempsMs(),
                    c.getTempsMs() - meilleur,
                    Mapper.vitesseKmh(circuit.getLongueurKm(), c.getTempsMs()),
                    c.getDateTour(),
                    c.getCommentaire()
            ));
        }
        return res;
    }

    // Les cartes de la page Circuits, avec le détenteur du record
    public List<CircuitResumeDto> getCircuitsResume() {
        List<CircuitResumeDto> res = new ArrayList<>();

        for (Circuit c : circuitRepo.findAllByOrderByNomAsc()) {
            List<Chrono> classement = meilleursTours(c.getId(), null, null, null);

            Long recordMs = null;
            PiloteDto recordPilote = null;
            if (!classement.isEmpty()) {
                recordMs = classement.get(0).getTempsMs();
                recordPilote = Mapper.toDto(classement.get(0).getPilote());
            }

            res.add(new CircuitResumeDto(
                    c.getId(),
                    c.getNom(),
                    c.getPays(),
                    c.getLongueurKm(),
                    chronoRepo.countByCircuitId(c.getId()),
                    classement.size(),
                    recordMs,
                    recordPilote
            ));
        }
        return res;
    }
}
