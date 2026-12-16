package com.tangzer.hotlap.service;

import com.tangzer.hotlap.dto.CircuitDto;
import com.tangzer.hotlap.dto.PiloteDto;
import com.tangzer.hotlap.dto.VoitureDto;
import com.tangzer.hotlap.entity.Circuit;
import com.tangzer.hotlap.entity.Pilote;
import com.tangzer.hotlap.entity.Voiture;
import com.tangzer.hotlap.repository.*;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.List;

// CRUD des pilotes, circuits et voitures (page Garage)
@Service
public class ReferentielService {

    private static final String COULEUR_DEFAUT = "#ffd400";

    private final PiloteRepository piloteRepo;
    private final CircuitRepository circuitRepo;
    private final VoitureRepository voitureRepo;
    private final ChronoRepository chronoRepo;

    public ReferentielService(PiloteRepository piloteRepo, CircuitRepository circuitRepo,
                              VoitureRepository voitureRepo, ChronoRepository chronoRepo) {
        this.piloteRepo = piloteRepo;
        this.circuitRepo = circuitRepo;
        this.voitureRepo = voitureRepo;
        this.chronoRepo = chronoRepo;
    }

    // ===================== PILOTES =====================

    public List<PiloteDto> getPilotes() {
        List<PiloteDto> res = new ArrayList<>();
        for (Pilote p : piloteRepo.findAllByOrderByPseudoAsc()) {
            res.add(Mapper.toDto(p));
        }
        return res;
    }

    public PiloteDto creerPilote(PiloteDto dto) {
        if (piloteRepo.existsByPseudoIgnoreCase(dto.pseudo().trim())) {
            throw Erreurs.conflit("Ce pseudo existe déjà");
        }
        Pilote p = new Pilote();
        remplir(p, dto);
        return Mapper.toDto(piloteRepo.save(p));
    }

    public PiloteDto modifierPilote(Long id, PiloteDto dto) {
        Pilote p = piloteRepo.findById(id).orElseThrow(() -> Erreurs.introuvable("Pilote"));
        if (piloteRepo.existsByPseudoIgnoreCaseAndIdNot(dto.pseudo().trim(), id)) {
            throw Erreurs.conflit("Ce pseudo existe déjà");
        }
        remplir(p, dto);
        return Mapper.toDto(piloteRepo.save(p));
    }

    @Transactional
    public void supprimerPilote(Long id) {
        Pilote p = piloteRepo.findById(id).orElseThrow(() -> Erreurs.introuvable("Pilote"));
        chronoRepo.deleteByPiloteId(id);
        piloteRepo.delete(p);
    }

    private void remplir(Pilote p, PiloteDto dto) {
        p.setPseudo(dto.pseudo().trim());
        p.setNumero(dto.numero());
        p.setCouleur(dto.couleur() == null || dto.couleur().isBlank() ? COULEUR_DEFAUT : dto.couleur());
    }

    // ===================== CIRCUITS =====================

    public List<CircuitDto> getCircuits() {
        List<CircuitDto> res = new ArrayList<>();
        for (Circuit c : circuitRepo.findAllByOrderByNomAsc()) {
            res.add(Mapper.toDto(c));
        }
        return res;
    }

    public CircuitDto creerCircuit(CircuitDto dto) {
        Circuit c = new Circuit();
        remplir(c, dto);
        return Mapper.toDto(circuitRepo.save(c));
    }

    public CircuitDto modifierCircuit(Long id, CircuitDto dto) {
        Circuit c = circuitRepo.findById(id).orElseThrow(() -> Erreurs.introuvable("Circuit"));
        remplir(c, dto);
        return Mapper.toDto(circuitRepo.save(c));
    }

    @Transactional
    public void supprimerCircuit(Long id) {
        Circuit c = circuitRepo.findById(id).orElseThrow(() -> Erreurs.introuvable("Circuit"));
        chronoRepo.deleteByCircuitId(id);
        circuitRepo.delete(c);
    }

    private void remplir(Circuit c, CircuitDto dto) {
        c.setNom(dto.nom().trim());
        c.setPays(dto.pays() == null ? null : dto.pays().trim());
        c.setLongueurKm(dto.longueurKm());
    }

    // ===================== VOITURES =====================

    public List<VoitureDto> getVoitures() {
        List<VoitureDto> res = new ArrayList<>();
        for (Voiture v : voitureRepo.findAllByOrderByMarqueAscModeleAsc()) {
            res.add(Mapper.toDto(v));
        }
        return res;
    }

    public VoitureDto creerVoiture(VoitureDto dto) {
        Voiture v = new Voiture();
        remplir(v, dto);
        return Mapper.toDto(voitureRepo.save(v));
    }

    public VoitureDto modifierVoiture(Long id, VoitureDto dto) {
        Voiture v = voitureRepo.findById(id).orElseThrow(() -> Erreurs.introuvable("Voiture"));
        remplir(v, dto);
        return Mapper.toDto(voitureRepo.save(v));
    }

    @Transactional
    public void supprimerVoiture(Long id) {
        Voiture v = voitureRepo.findById(id).orElseThrow(() -> Erreurs.introuvable("Voiture"));
        chronoRepo.deleteByVoitureId(id);
        voitureRepo.delete(v);
    }

    private void remplir(Voiture v, VoitureDto dto) {
        v.setMarque(dto.marque().trim());
        v.setModele(dto.modele().trim());
        // "gt3" et "GT3" doivent tomber dans la même catégorie pour les filtres
        v.setCategorie(dto.categorie() == null || dto.categorie().isBlank() ? null : dto.categorie().trim().toUpperCase());
    }
}
