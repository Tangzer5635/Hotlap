package com.tangzer.hotlap.service;

import com.tangzer.hotlap.dto.ChampionnatLigneDto;
import com.tangzer.hotlap.dto.ChronoRecentDto;
import com.tangzer.hotlap.dto.DashboardDto;
import com.tangzer.hotlap.entity.Chrono;
import com.tangzer.hotlap.entity.Circuit;
import com.tangzer.hotlap.entity.Jeu;
import com.tangzer.hotlap.entity.Pilote;
import com.tangzer.hotlap.repository.*;
import org.springframework.stereotype.Service;

import java.util.*;

// Accueil (dashboard) et championnat
@Service
public class StatsService {

    private static final int NB_DERNIERS_RECORDS = 5;

    private final ChronoRepository chronoRepo;
    private final PiloteRepository piloteRepo;
    private final CircuitRepository circuitRepo;
    private final VoitureRepository voitureRepo;
    private final LeaderboardService leaderboard;

    public StatsService(ChronoRepository chronoRepo, PiloteRepository piloteRepo,
                        CircuitRepository circuitRepo, VoitureRepository voitureRepo,
                        LeaderboardService leaderboard) {
        this.chronoRepo = chronoRepo;
        this.piloteRepo = piloteRepo;
        this.circuitRepo = circuitRepo;
        this.voitureRepo = voitureRepo;
        this.leaderboard = leaderboard;
    }

    public DashboardDto getDashboard() {
        List<ChronoRecentDto> derniersChronos = new ArrayList<>();
        for (Chrono c : chronoRepo.findTop8ByOrderByIdDesc()) {
            derniersChronos.add(Mapper.toRecent(c));
        }

        return new DashboardDto(
                chronoRepo.count(),
                piloteRepo.count(),
                circuitRepo.count(),
                voitureRepo.count(),
                derniersChronos,
                getDerniersRecords()
        );
    }

    // On rejoue l'historique dans l'ordre de saisie : chaque tour qui bat le record du moment est un "record battu"
    private List<ChronoRecentDto> getDerniersRecords() {
        Map<Long, Long> recordParCircuit = new HashMap<>();
        List<Chrono> records = new ArrayList<>();

        for (Chrono c : chronoRepo.findAllByOrderByIdAsc()) {
            Long circuitId = c.getCircuit().getId();
            Long record = recordParCircuit.get(circuitId);
            if (record == null || c.getTempsMs() < record) {
                recordParCircuit.put(circuitId, c.getTempsMs());
                records.add(c);
            }
        }

        // Les plus récents d'abord
        List<ChronoRecentDto> res = new ArrayList<>();
        for (int i = records.size() - 1; i >= 0 && res.size() < NB_DERNIERS_RECORDS; i--) {
            res.add(Mapper.toRecent(records.get(i)));
        }
        return res;
    }

    // Classement général : points F1 sur chaque circuit (optionnellement pour un seul jeu)
    public List<ChampionnatLigneDto> getChampionnat(Jeu jeu) {
        Map<Long, Cumul> cumuls = new LinkedHashMap<>();

        for (Circuit circuit : circuitRepo.findAll()) {
            List<Chrono> classement = leaderboard.meilleursTours(circuit.getId(), jeu, null, null);
            for (int i = 0; i < classement.size(); i++) {
                Pilote p = classement.get(i).getPilote();
                Cumul cumul = cumuls.get(p.getId());
                if (cumul == null) {
                    cumul = new Cumul(p);
                    cumuls.put(p.getId(), cumul);
                }
                int position = i + 1;
                cumul.points += Points.pour(position);
                cumul.circuits++;
                if (position == 1) {
                    cumul.victoires++;
                }
                if (position <= 3) {
                    cumul.podiums++;
                }
            }
        }

        // Tri : points, puis victoires, puis podiums
        List<Cumul> liste = new ArrayList<>(cumuls.values());
        liste.sort(Comparator.comparingInt((Cumul c) -> c.points)
                .thenComparingInt(c -> c.victoires)
                .thenComparingInt(c -> c.podiums)
                .reversed());

        List<ChampionnatLigneDto> res = new ArrayList<>();
        for (int i = 0; i < liste.size(); i++) {
            Cumul c = liste.get(i);
            res.add(new ChampionnatLigneDto(i + 1, Mapper.toDto(c.pilote), c.points, c.victoires, c.podiums, c.circuits));
        }
        return res;
    }

    // Compteurs d'un pilote pendant le calcul du championnat
    private static class Cumul {
        private final Pilote pilote;
        private int points;
        private int victoires;
        private int podiums;
        private int circuits;

        Cumul(Pilote pilote) {
            this.pilote = pilote;
        }
    }
}
