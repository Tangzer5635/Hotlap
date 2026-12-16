package com.tangzer.hotlap.service;

import com.tangzer.hotlap.dto.ChronoCreateDto;
import com.tangzer.hotlap.dto.ResultatChronoDto;
import com.tangzer.hotlap.entity.*;
import com.tangzer.hotlap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
public class ChronoService {

    private final ChronoRepository chronoRepo;
    private final PiloteRepository piloteRepo;
    private final CircuitRepository circuitRepo;
    private final VoitureRepository voitureRepo;
    private final LeaderboardService leaderboard;

    public ChronoService(ChronoRepository chronoRepo, PiloteRepository piloteRepo,
                         CircuitRepository circuitRepo, VoitureRepository voitureRepo,
                         LeaderboardService leaderboard) {
        this.chronoRepo = chronoRepo;
        this.piloteRepo = piloteRepo;
        this.circuitRepo = circuitRepo;
        this.voitureRepo = voitureRepo;
        this.leaderboard = leaderboard;
    }

    @Transactional
    public ResultatChronoDto ajouter(ChronoCreateDto dto) {
        Pilote pilote = piloteRepo.findById(dto.piloteId())
                .orElseThrow(() -> Erreurs.introuvable("Pilote"));
        Circuit circuit = circuitRepo.findById(dto.circuitId())
                .orElseThrow(() -> Erreurs.introuvable("Circuit"));
        Voiture voiture = voitureRepo.findById(dto.voitureId())
                .orElseThrow(() -> Erreurs.introuvable("Voiture"));

        // 1. On regarde les records AVANT d'enregistrer le nouveau tour
        List<Chrono> avant = leaderboard.meilleursTours(circuit.getId(), null, null, null);
        Long ancienRecordCircuit = avant.isEmpty() ? null : avant.get(0).getTempsMs();
        Long ancienRecordPerso = null;
        for (Chrono c : avant) {
            if (c.getPilote().getId().equals(pilote.getId())) {
                ancienRecordPerso = c.getTempsMs();
                break;
            }
        }

        // 2. On enregistre
        Chrono chrono = new Chrono();
        chrono.setPilote(pilote);
        chrono.setCircuit(circuit);
        chrono.setVoiture(voiture);
        chrono.setTempsMs(dto.tempsMs());
        chrono.setJeu(dto.jeu());
        chrono.setMeteo(dto.meteo());
        chrono.setDateTour(dto.dateTour() != null ? dto.dateTour() : LocalDate.now());
        chrono.setCommentaire(dto.commentaire() == null || dto.commentaire().isBlank() ? null : dto.commentaire().trim());
        chrono = chronoRepo.save(chrono);

        // 3. On compare
        long temps = dto.tempsMs();
        boolean recordCircuit = ancienRecordCircuit == null || temps < ancienRecordCircuit;
        boolean recordPerso = ancienRecordPerso == null || temps < ancienRecordPerso;
        Long gainMs = recordPerso && ancienRecordPerso != null ? ancienRecordPerso - temps : null;

        // 4. Position du pilote dans le classement mis à jour
        List<Chrono> apres = leaderboard.meilleursTours(circuit.getId(), null, null, null);
        int position = 0;
        for (int i = 0; i < apres.size(); i++) {
            if (apres.get(i).getPilote().getId().equals(pilote.getId())) {
                position = i + 1;
                break;
            }
        }
        long ecartRecord = temps - apres.get(0).getTempsMs();

        return new ResultatChronoDto(
                chrono.getId(),
                circuit.getId(),
                circuit.getNom(),
                position,
                apres.size(),
                recordCircuit,
                recordPerso,
                gainMs,
                ecartRecord
        );
    }

    public void supprimer(Long id) {
        if (!chronoRepo.existsById(id)) {
            throw Erreurs.introuvable("Chrono");
        }
        chronoRepo.deleteById(id);
    }
}
