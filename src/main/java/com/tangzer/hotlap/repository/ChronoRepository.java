package com.tangzer.hotlap.repository;

import com.tangzer.hotlap.entity.Chrono;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface ChronoRepository extends JpaRepository<Chrono, Long> {

    // Tous les tours d'un circuit, du plus rapide au plus lent (base du leaderboard)
    List<Chrono> findByCircuitIdOrderByTempsMsAscIdAsc(Long circuitId);

    // Progression d'un pilote sur un circuit, du plus ancien au plus récent
    List<Chrono> findByPiloteIdAndCircuitIdOrderByDateTourAscIdAsc(Long piloteId, Long circuitId);

    // Fil d'activité de l'accueil
    List<Chrono> findTop8ByOrderByIdDesc();

    // Historique complet dans l'ordre de saisie (pour retrouver les records battus)
    List<Chrono> findAllByOrderByIdAsc();

    long countByPiloteId(Long piloteId);

    long countByCircuitId(Long circuitId);

    // Suppressions en cascade quand on supprime un pilote / circuit / voiture
    void deleteByPiloteId(Long piloteId);

    void deleteByCircuitId(Long circuitId);

    void deleteByVoitureId(Long voitureId);
}
