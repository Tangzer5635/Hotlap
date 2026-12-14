package com.tangzer.hotlap.controller;

import com.tangzer.hotlap.dto.FichePiloteDto;
import com.tangzer.hotlap.dto.TourDto;
import com.tangzer.hotlap.service.PiloteService;
import org.springframework.web.bind.annotation.*;
import com.tangzer.hotlap.dto.ComparaisonDto;

import java.util.List;

@RestController
@RequestMapping("/api/pilotes")
@CrossOrigin(origins = "http://localhost:4200")
public class PiloteController {

    private final PiloteService service;

    public PiloteController(PiloteService service) {
        this.service = service;
    }

    @GetMapping("/{id}/fiche")
    public FichePiloteDto fiche(@PathVariable Long id) {
        return service.getFiche(id);
    }

    @GetMapping("/{id}/circuits/{circuitId}/tours")
    public List<TourDto> progression(@PathVariable Long id, @PathVariable Long circuitId) {
        return service.getProgression(id, circuitId);
    }

    @GetMapping("/comparaison")
    public ComparaisonDto comparer(@RequestParam Long p1, @RequestParam Long p2) {
        return service.comparer(p1, p2);
    }
}