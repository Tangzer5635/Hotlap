package com.tangzer.hotlap.controller;

import com.tangzer.hotlap.dto.ChampionnatLigneDto;
import com.tangzer.hotlap.dto.DashboardDto;
import com.tangzer.hotlap.entity.Jeu;
import com.tangzer.hotlap.service.StatsService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class StatsController {

    private final StatsService service;

    public StatsController(StatsService service) {
        this.service = service;
    }

    @GetMapping("/dashboard")
    public DashboardDto dashboard() {
        return service.getDashboard();
    }

    @GetMapping("/championnat")
    public List<ChampionnatLigneDto> championnat(@RequestParam(required = false) Jeu jeu) {
        return service.getChampionnat(jeu);
    }
}
