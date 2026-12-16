package com.tangzer.hotlap.dto;

// Format unique des erreurs renvoyées au front : { "status": 409, "message": "..." }
public record ErreurDto(int status, String message) {}
