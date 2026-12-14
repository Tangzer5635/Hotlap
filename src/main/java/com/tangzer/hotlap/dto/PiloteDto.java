package com.tangzer.hotlap.dto;

import jakarta.validation.constraints.NotBlank;

public record PiloteDto(Long id, @NotBlank String pseudo) {}