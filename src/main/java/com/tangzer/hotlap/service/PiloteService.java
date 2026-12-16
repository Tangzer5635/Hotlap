package com.tangzer.hotlap.service;

import com.tangzer.hotlap.dto.*;
import com.tangzer.hotlap.entity.Chrono;
import com.tangzer.hotlap.entity.Circuit;
import com.tangzer.hotlap.entity.Pilote;
import com.tangzer.hotlap.repository.ChronoRepository;
import com.tangzer.hotlap.repository.CircuitRepository;
import com.tangzer.hotlap.repository.PiloteRepository;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

// Fiche pilote, progression et duel
@Service
public class PiloteService {

    private final PiloteRepository piloteRepo;
    private final CircuitRepository circuitRepo;
    private final ChronoRepository chronoRepo;
    private final LeaderboardService leaderboard;

    public PiloteService(PiloteRepository piloteRepo, CircuitRepository circuitRepo,
                         ChronoRepository chronoRepo, LeaderboardService leaderboard) {
        this.piloteRepo = piloteRepo;
        this.circuitRepo = circuitRepo;
        this.chronoRepo = chronoRepo;
        this.leaderboard = leaderboard;
    }

    public FichePiloteDto getFiche(Long piloteId) {
        Pilote pilote = piloteRepo.findById(piloteId)
                .orElseThrow(() -> Erreurs.introuvable("Pilote"));

        List<RecordPiloteDto> records = new ArrayList<>();
        int victoires = 0;
        int podiums = 0;
        int points = 0;

        for (Circuit circuit : circuitRepo.findAllByOrderByNomAsc()) {
            List<Chrono> classement = leaderboard.meilleursTours(circuit.getId(), null, null, null);

            for (int i = 0; i < classement.size(); i++) {
                Chrono c = classement.get(i);
                if (!c.getPilote().getId().equals(piloteId)) {
                    continue;
                }
                int position = i + 1;
                if (position == 1) {
                    victoires++;
                }
                if (position <= 3) {
                    podiums++;
                }
                points += Points.pour(position);

                records.add(new RecordPiloteDto(
                        circuit.getId(),
                        circuit.getNom(),
                        Mapper.nomVoiture(c.getVoiture()),
                        c.getJeu(),
                        c.getTempsMs(),
                        position,
                        classement.size(),
                        c.getTempsMs() - classement.get(0).getTempsMs()
                ));
                break;
            }
        }

        return new FichePiloteDto(
                Mapper.toDto(pilote),
                chronoRepo.countByPiloteId(piloteId),
                victoires,
                podiums,
                points,
                records
        );
    }

    public List<TourDto> getProgression(Long piloteId, Long circuitId) {
        List<TourDto> res = new ArrayList<>();
        for (Chrono c : chronoRepo.findByPiloteIdAndCircuitIdOrderByDateTourAscIdAsc(piloteId, circuitId)) {
            res.add(Mapper.toTour(c));
        }
        return res;
    }

    public ComparaisonDto comparer(Long id1, Long id2) {
        if (id1.equals(id2)) {
            throw Erreurs.requeteInvalide("Choisis deux pilotes différents");
        }
        Pilote p1 = piloteRepo.findById(id1).orElseThrow(() -> Erreurs.introuvable("Pilote 1"));
        Pilote p2 = piloteRepo.findById(id2).orElseThrow(() -> Erreurs.introuvable("Pilote 2"));

        List<ComparaisonLigneDto> lignes = new ArrayList<>();
        int v1 = 0;
        int v2 = 0;

        for (Circuit circuit : circuitRepo.findAllByOrderByNomAsc()) {
            Long t1 = null;
            Long t2 = null;
            for (Chrono c : leaderboard.meilleursTours(circuit.getId(), null, null, null)) {
                if (t1 == null && c.getPilote().getId().equals(id1)) {
                    t1 = c.getTempsMs();
                }
                if (t2 == null && c.getPilote().getId().equals(id2)) {
                    t2 = c.getTempsMs();
                }
            }

            if (t1 == null && t2 == null) {
                continue; // aucun des deux n'a roulé ici
            }
            // pas de temps = forfait
            if (t1 != null && (t2 == null || t1 < t2)) {
                v1++;
            } else if (t2 != null && (t1 == null || t2 < t1)) {
                v2++;
            }
            lignes.add(new ComparaisonLigneDto(circuit.getId(), circuit.getNom(), t1, t2));
        }

        return new ComparaisonDto(Mapper.toDto(p1), Mapper.toDto(p2), v1, v2, lignes);
    }
}
