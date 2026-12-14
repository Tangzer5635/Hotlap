package com.tangzer.hotlap.service;

import com.tangzer.hotlap.dto.*;
import com.tangzer.hotlap.entity.*;
import com.tangzer.hotlap.repository.*;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class PiloteService {

    private final PiloteRepository piloteRepo;
    private final CircuitRepository circuitRepo;
    private final ChronoRepository chronoRepo;

    public PiloteService(PiloteRepository p, CircuitRepository c, ChronoRepository ch) {
        this.piloteRepo = p;
        this.circuitRepo = c;
        this.chronoRepo = ch;
    }

    public FichePiloteDto getFiche(Long piloteId) {
        Pilote pilote = piloteRepo.findById(piloteId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pilote introuvable"));

        List<RecordPiloteDto> records = new ArrayList<>();
        int victoires = 0;

        for (Circuit circuit : circuitRepo.findAll()) {
            List<Chrono> classement = chronoRepo.findLeaderboard(circuit.getId());

            for (int i = 0; i < classement.size(); i++) {
                Chrono c = classement.get(i);
                if (c.getPilote().getId().equals(piloteId)) {
                    int position = i + 1;
                    if (position == 1) {
                        victoires++;
                    }
                    records.add(new RecordPiloteDto(
                            circuit.getId(),
                            circuit.getNom(),
                            c.getVoiture().getMarque() + " " + c.getVoiture().getModele(),
                            c.getTempsMs(),
                            position,
                            classement.size()
                    ));
                    break;
                }
            }
        }

        return new FichePiloteDto(
                pilote.getId(),
                pilote.getPseudo(),
                chronoRepo.countByPiloteId(piloteId),
                victoires,
                records
        );
    }

    public List<TourDto> getProgression(Long piloteId, Long circuitId) {
        List<TourDto> res = new ArrayList<>();
        for (Chrono c : chronoRepo.findByPiloteIdAndCircuitIdOrderByDateTourAscIdAsc(piloteId, circuitId)) {
            res.add(new TourDto(
                    c.getId(),
                    c.getDateTour(),
                    c.getTempsMs(),
                    c.getVoiture().getMarque() + " " + c.getVoiture().getModele(),
                    c.getJeu()
            ));
        }
        return res;
    }

    public ComparaisonDto comparer(Long id1, Long id2) {
        Pilote p1 = piloteRepo.findById(id1)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pilote 1 introuvable"));
        Pilote p2 = piloteRepo.findById(id2)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Pilote 2 introuvable"));

        List<ComparaisonLigneDto> lignes = new ArrayList<>();
        int v1 = 0;
        int v2 = 0;

        for (Circuit circuit : circuitRepo.findAll()) {
            Long t1 = null;
            Long t2 = null;
            for (Chrono c : chronoRepo.findLeaderboard(circuit.getId())) {
                if (t1 == null && c.getPilote().getId().equals(id1)) t1 = c.getTempsMs();
                if (t2 == null && c.getPilote().getId().equals(id2)) t2 = c.getTempsMs();
            }

            if (t1 == null && t2 == null) {
                continue;
            }
            if (t1 != null && (t2 == null || t1 < t2)) v1++;
            else if (t2 != null && (t1 == null || t2 < t1)) v2++;

            lignes.add(new ComparaisonLigneDto(circuit.getId(), circuit.getNom(), t1, t2));
        }

        return new ComparaisonDto(p1.getPseudo(), p2.getPseudo(), v1, v2, lignes);
    }
}