package com.tangzer.hotlap.repository;

import com.tangzer.hotlap.entity.Pilote;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface PiloteRepository extends JpaRepository<Pilote, Long> {

    List<Pilote> findAllByOrderByPseudoAsc();

    boolean existsByPseudoIgnoreCase(String pseudo);

    // pour la modification : même pseudo mais sur un AUTRE pilote
    boolean existsByPseudoIgnoreCaseAndIdNot(String pseudo, Long id);
}
