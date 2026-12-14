package com.tangzer.hotlap.controller;

import com.tangzer.hotlap.dto.ChronoCreateDto;
import com.tangzer.hotlap.dto.LeaderboardLigneDto;
import com.tangzer.hotlap.service.ChronoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;
import com.tangzer.hotlap.entity.Jeu;

import java.util.List;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:4200")
public class ChronoController {

    private final ChronoService service;

    public ChronoController(ChronoService service) {
        this.service = service;
    }

        @GetMapping("/circuits/{id}/leaderboard")
    public List<LeaderboardLigneDto> leaderboard(@PathVariable Long id,
                                                 @RequestParam(required = false) Jeu jeu,
                                                 @RequestParam(required = false) String categorie) {
        return service.getLeaderboard(id, jeu, categorie);
    }

    @PostMapping("/chronos")
    @ResponseStatus(HttpStatus.CREATED)
    public void ajouter(@Valid @RequestBody ChronoCreateDto dto) {
        service.ajouter(dto);
    }
}