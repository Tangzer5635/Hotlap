package com.tangzer.hotlap.controller;

import com.tangzer.hotlap.dto.ChronoCreateDto;
import com.tangzer.hotlap.dto.CircuitResumeDto;
import com.tangzer.hotlap.dto.LeaderboardLigneDto;
import com.tangzer.hotlap.dto.ResultatChronoDto;
import com.tangzer.hotlap.entity.Jeu;
import com.tangzer.hotlap.entity.Meteo;
import com.tangzer.hotlap.service.ChronoService;
import com.tangzer.hotlap.service.LeaderboardService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api")
public class ChronoController {

    private final ChronoService chronoService;
    private final LeaderboardService leaderboardService;

    public ChronoController(ChronoService chronoService, LeaderboardService leaderboardService) {
        this.chronoService = chronoService;
        this.leaderboardService = leaderboardService;
    }

    @GetMapping("/circuits/resume")
    public List<CircuitResumeDto> circuitsResume() {
        return leaderboardService.getCircuitsResume();
    }

    @GetMapping("/circuits/{id}/leaderboard")
    public List<LeaderboardLigneDto> leaderboard(@PathVariable Long id,
                                                 @RequestParam(required = false) Jeu jeu,
                                                 @RequestParam(required = false) String categorie,
                                                 @RequestParam(required = false) Meteo meteo) {
        return leaderboardService.getLeaderboard(id, jeu, categorie, meteo);
    }

    @PostMapping("/chronos")
    @ResponseStatus(HttpStatus.CREATED)
    public ResultatChronoDto ajouter(@Valid @RequestBody ChronoCreateDto dto) {
        return chronoService.ajouter(dto);
    }

    @DeleteMapping("/chronos/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void supprimer(@PathVariable Long id) {
        chronoService.supprimer(id);
    }
}
