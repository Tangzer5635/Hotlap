package com.tangzer.hotlap.repository;

import com.tangzer.hotlap.entity.Circuit;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CircuitRepository extends JpaRepository<Circuit, Long> {
}