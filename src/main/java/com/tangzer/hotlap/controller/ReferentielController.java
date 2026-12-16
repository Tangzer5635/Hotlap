package com.tangzer.hotlap.controller;

import com.tangzer.hotlap.dto.CircuitDto;
import com.tangzer.hotlap.dto.PiloteDto;
import com.tangzer.hotlap.dto.VoitureDto;
import com.tangzer.hotlap.service.ReferentielService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ReferentielController {

    private final ReferentielService service;

    public ReferentielController(ReferentielService service) {
        this.service = service;
    }

    // ---------- Pilotes ----------

    @GetMapping("/pilotes")
    public List<PiloteDto> pilotes() {
        return service.getPilotes();
    }

    @PostMapping("/pilotes")
    @ResponseStatus(HttpStatus.CREATED)
    public PiloteDto creerPilote(@Valid @RequestBody PiloteDto dto) {
        return service.creerPilote(dto);
    }

    @PutMapping("/pilotes/{id}")
    public PiloteDto modifierPilote(@PathVariable Long id, @Valid @RequestBody PiloteDto dto) {
        return service.modifierPilote(id, dto);
    }

    @DeleteMapping("/pilotes/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerPilote(@PathVariable Long id) {
        service.supprimerPilote(id);
    }

    // ---------- Circuits ----------

    @GetMapping("/circuits")
    public List<CircuitDto> circuits() {
        return service.getCircuits();
    }

    @PostMapping("/circuits")
    @ResponseStatus(HttpStatus.CREATED)
    public CircuitDto creerCircuit(@Valid @RequestBody CircuitDto dto) {
        return service.creerCircuit(dto);
    }

    @PutMapping("/circuits/{id}")
    public CircuitDto modifierCircuit(@PathVariable Long id, @Valid @RequestBody CircuitDto dto) {
        return service.modifierCircuit(id, dto);
    }

    @DeleteMapping("/circuits/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerCircuit(@PathVariable Long id) {
        service.supprimerCircuit(id);
    }

    // ---------- Voitures ----------

    @GetMapping("/voitures")
    public List<VoitureDto> voitures() {
        return service.getVoitures();
    }

    @PostMapping("/voitures")
    @ResponseStatus(HttpStatus.CREATED)
    public VoitureDto creerVoiture(@Valid @RequestBody VoitureDto dto) {
        return service.creerVoiture(dto);
    }

    @PutMapping("/voitures/{id}")
    public VoitureDto modifierVoiture(@PathVariable Long id, @Valid @RequestBody VoitureDto dto) {
        return service.modifierVoiture(id, dto);
    }

    @DeleteMapping("/voitures/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimerVoiture(@PathVariable Long id) {
        service.supprimerVoiture(id);
    }
}
