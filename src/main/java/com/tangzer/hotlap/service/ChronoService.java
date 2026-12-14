package com.tangzer.hotlap.service;

import com.tangzer.hotlap.dto.ChronoCreateDto;
import com.tangzer.hotlap.dto.LeaderboardLigneDto;
import com.tangzer.hotlap.entity.*;
import com.tangzer.hotlap.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Service
public class ChronoService {

    private final ChronoRepository chronoRepo;
    private final PiloteRepository piloteRepo;
    private final CircuitRepository circuitRepo;
    private final VoitureRepository voitureRepo;

    public ChronoService(ChronoRepository ch, PiloteRepository p, CircuitRepository c, VoitureRepository v) {
        this.chronoRepo = ch;
        this.piloteRepo = p;
        this.circuitRepo = c;
        this.voitureRepo = v;
    }

        public List<LeaderboardLigneDto> getLeaderboard(Long circuitId, Jeu jeu, String categorie) {
        if (!circuitRepo.existsById(circuitId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Circuit introuvable");
        }

        List<LeaderboardLigneDto> res = new ArrayList<>();
        Set<Long> pilotesDejaClasses = new HashSet<>();
        Long meilleur = null;

        for (Chrono c : chronoRepo.findByCircuitIdOrderByTempsMsAscIdAsc(circuitId)) {
            if (jeu != null && c.getJeu() != jeu) {
                continue;
            }
            if (categorie != null && !categorie.equalsIgnoreCase(c.getVoiture().getCategorie())) {
                continue;
            }
            if (pilotesDejaClasses.contains(c.getPilote().getId())) {
                continue; // on a déjà son meilleur tour (liste triée)
            }
            pilotesDejaClasses.add(c.getPilote().getId());

            if (meilleur == null) {
                meilleur = c.getTempsMs();
            }
            Voiture v = c.getVoiture();
            res.add(new LeaderboardLigneDto(
                    res.size() + 1,
                    c.getPilote().getId(),
                    c.getPilote().getPseudo(),
                    v.getMarque() + " " + v.getModele(),
                    c.getJeu(),
                    c.getTempsMs(),
                    c.getTempsMs() - meilleur,
                    c.getDateTour()
            ));
        }
        return res;
    }

    public void ajouter(ChronoCreateDto dto) {
        Chrono c = new Chrono();
        c.setPilote(piloteRepo.findById(dto.piloteId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pilote introuvable")));
        c.setCircuit(circuitRepo.findById(dto.circuitId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Circuit introuvable")));
        c.setVoiture(voitureRepo.findById(dto.voitureId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Voiture introuvable")));
        c.setTempsMs(dto.tempsMs());
        c.setJeu(dto.jeu());
        c.setDateTour(dto.dateTour() != null ? dto.dateTour() : LocalDate.now());
        chronoRepo.save(c);
    }
}