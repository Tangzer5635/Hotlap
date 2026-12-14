package com.tangzer.hotlap.controller;

import com.tangzer.hotlap.dto.*;
import com.tangzer.hotlap.service.ReferentielService;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200")
public class ReferentielController {

    private final ReferentielService service;

    public ReferentielController(ReferentielService service) {
        this.service = service;
    }

    @GetMapping("/pilotes")
    public List<PiloteDto> pilotes() {
        return service.getPilotes();
    }

    @GetMapping("/circuits")
    public List<CircuitDto> circuits() {
        return service.getCircuits();
    }

    @GetMapping("/voitures")
    public List<VoitureDto> voitures() {
        return service.getVoitures();
    }

        @PostMapping("/pilotes")
    @ResponseStatus(HttpStatus.CREATED)
    public PiloteDto ajouterPilote(@Valid @RequestBody PiloteDto dto) {
        return service.ajouterPilote(dto);
    }

    @PostMapping("/circuits")
    @ResponseStatus(HttpStatus.CREATED)
    public CircuitDto ajouterCircuit(@Valid @RequestBody CircuitDto dto) {
        return service.ajouterCircuit(dto);
    }

    @PostMapping("/voitures")
    @ResponseStatus(HttpStatus.CREATED)
    public VoitureDto ajouterVoiture(@Valid @RequestBody VoitureDto dto) {
        return service.ajouterVoiture(dto);
    }
}