package com.tangzer.hotlap.repository;

import com.tangzer.hotlap.entity.Chrono;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ChronoRepository extends JpaRepository<Chrono, Long> {

    // Top 10 brut d'un circuit (un pilote peut apparaître plusieurs fois)
    List<Chrono> findTop10ByCircuitIdOrderByTempsMsAsc(Long circuitId);

    // Tous les tours d'un pilote sur un circuit, du meilleur au moins bon
    List<Chrono> findByPiloteIdAndCircuitIdOrderByTempsMsAsc(Long piloteId, Long circuitId);

    // Leaderboard : le meilleur tour de chaque pilote sur un circuit
    @Query("""
        SELECT c FROM Chrono c
        WHERE c.circuit.id = :circuitId
          AND c.tempsMs = (
              SELECT MIN(c2.tempsMs) FROM Chrono c2
              WHERE c2.circuit.id = :circuitId
                AND c2.pilote.id = c.pilote.id
          )
        ORDER BY c.tempsMs ASC
        """)
    List<Chrono> findLeaderboard(@Param("circuitId") Long circuitId);

    long countByPiloteId(Long piloteId);

    List<Chrono> findByPiloteIdAndCircuitIdOrderByDateTourAscIdAsc(Long piloteId, Long circuitId);

    List<Chrono> findByCircuitIdOrderByTempsMsAscIdAsc(Long circuitId);
}