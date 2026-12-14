package com.tangzer.hotlap.service;

import com.tangzer.hotlap.dto.*;
import com.tangzer.hotlap.entity.*;
import com.tangzer.hotlap.repository.*;
import org.springframework.stereotype.Service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
public class ReferentielService {

    private final PiloteRepository piloteRepo;
    private final CircuitRepository circuitRepo;
    private final VoitureRepository voitureRepo;

    public ReferentielService(PiloteRepository p, CircuitRepository c, VoitureRepository v) {
        this.piloteRepo = p;
        this.circuitRepo = c;
        this.voitureRepo = v;
    }

    public List<PiloteDto> getPilotes() {
        List<PiloteDto> res = new ArrayList<>();
        for (Pilote p : piloteRepo.findAll()) {
            res.add(new PiloteDto(p.getId(), p.getPseudo()));
        }
        return res;
    }

    public List<CircuitDto> getCircuits() {
        List<CircuitDto> res = new ArrayList<>();
        for (Circuit c : circuitRepo.findAll()) {
            res.add(new CircuitDto(c.getId(), c.getNom(), c.getPays(), c.getLongueurKm()));
        }
        return res;
    }

    public List<VoitureDto> getVoitures() {
        List<VoitureDto> res = new ArrayList<>();
        for (Voiture v : voitureRepo.findAll()) {
            res.add(new VoitureDto(v.getId(), v.getMarque(), v.getModele(), v.getCategorie()));
        }
        return res;
    }

        public PiloteDto ajouterPilote(PiloteDto dto) {
        String pseudo = dto.pseudo().trim();
        if (piloteRepo.existsByPseudoIgnoreCase(pseudo)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Pseudo déjà pris");
        }
        Pilote p = new Pilote();
        p.setPseudo(pseudo);
        p = piloteRepo.save(p);
        return new PiloteDto(p.getId(), p.getPseudo());
    }

    public CircuitDto ajouterCircuit(CircuitDto dto) {
        Circuit c = new Circuit();
        c.setNom(dto.nom().trim());
        c.setPays(dto.pays());
        c.setLongueurKm(dto.longueurKm());
        c = circuitRepo.save(c);
        return new CircuitDto(c.getId(), c.getNom(), c.getPays(), c.getLongueurKm());
    }

    public VoitureDto ajouterVoiture(VoitureDto dto) {
        Voiture v = new Voiture();
        v.setMarque(dto.marque().trim());
        v.setModele(dto.modele().trim());
        v.setCategorie(dto.categorie());
        v = voitureRepo.save(v);
        return new VoitureDto(v.getId(), v.getMarque(), v.getModele(), v.getCategorie());
    }
}