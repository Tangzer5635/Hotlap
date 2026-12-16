package com.tangzer.hotlap.config;

import com.tangzer.hotlap.dto.ErreurDto;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

// Transforme les erreurs en JSON simple { status, message } que le front affiche dans un toast
@RestControllerAdvice
public class GestionErreurs {

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<ErreurDto> erreurMetier(ResponseStatusException e) {
        int status = e.getStatusCode().value();
        return ResponseEntity.status(status).body(new ErreurDto(status, e.getReason()));
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErreurDto> validation(MethodArgumentNotValidException e) {
        String message = "Données invalides";
        if (!e.getBindingResult().getFieldErrors().isEmpty()) {
            FieldError erreur = e.getBindingResult().getFieldErrors().get(0);
            message = erreur.getDefaultMessage();
        }
        return ResponseEntity.badRequest().body(new ErreurDto(400, message));
    }
}
