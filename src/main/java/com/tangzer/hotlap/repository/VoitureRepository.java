package com.tangzer.hotlap.repository;

import com.tangzer.hotlap.entity.Voiture;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface VoitureRepository extends JpaRepository<Voiture, Long> {

    List<Voiture> findAllByOrderByMarqueAscModeleAsc();
}
