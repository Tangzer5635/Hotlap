package com.tangzer.hotlap.service;

import org.springframework.http.HttpStatus;
import org.springframework.web.server.ResponseStatusException;

// Raccourcis pour lever des erreurs HTTP lisibles
public final class Erreurs {

    private Erreurs() {
    }

    public static ResponseStatusException introuvable(String quoi) {
        return new ResponseStatusException(HttpStatus.NOT_FOUND, quoi + " introuvable");
    }

    public static ResponseStatusException conflit(String message) {
        return new ResponseStatusException(HttpStatus.CONFLICT, message);
    }

    public static ResponseStatusException requeteInvalide(String message) {
        return new ResponseStatusException(HttpStatus.BAD_REQUEST, message);
    }
}
