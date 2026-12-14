package com.tangzer.hotlap.repository;

import com.tangzer.hotlap.entity.Pilote;
import org.springframework.data.jpa.repository.JpaRepository;

public interface PiloteRepository extends JpaRepository<Pilote, Long> {
    boolean existsByPseudoIgnoreCase(String pseudo);
}