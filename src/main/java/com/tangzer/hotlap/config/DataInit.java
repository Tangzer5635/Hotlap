package com.tangzer.hotlap.config;

import com.tangzer.hotlap.entity.*;
import com.tangzer.hotlap.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataInit implements CommandLineRunner {

    private final PiloteRepository piloteRepo;
    private final CircuitRepository circuitRepo;
    private final VoitureRepository voitureRepo;
    private final ChronoRepository chronoRepo;

    public DataInit(PiloteRepository p, CircuitRepository c, VoitureRepository v, ChronoRepository ch) {
        this.piloteRepo = p;
        this.circuitRepo = c;
        this.voitureRepo = v;
        this.chronoRepo = ch;
    }

    @Override
    public void run(String... args) {
        if (chronoRepo.count() > 0) {
            return;
        }

        Pilote tangzer = pilote("Tangzer");
        Pilote rival = pilote("Rival");

        Circuit spa = circuit("Spa-Francorchamps", "Belgique", 7.004);
        Circuit monza = circuit("Monza", "Italie", 5.793);
        circuit("Red Bull Ring", "Autriche", 4.318);

        Voiture ferrari = voiture("Ferrari", "296 GT3", "GT3");
        Voiture porsche = voiture("Porsche", "911 GT3 R", "GT3");

        chrono(tangzer, spa, ferrari, 138_412L, Jeu.ASSETTO_CORSA);
        chrono(tangzer, spa, ferrari, 137_905L, Jeu.ASSETTO_CORSA);
        chrono(rival, spa, porsche, 138_120L, Jeu.ASSETTO_CORSA);
        chrono(tangzer, monza, porsche, 107_330L, Jeu.FORZA_MOTORSPORT);
        chrono(rival, monza, ferrari, 106_980L, Jeu.FORZA_MOTORSPORT);
    }

    private Pilote pilote(String pseudo) {
        Pilote p = new Pilote();
        p.setPseudo(pseudo);
        return piloteRepo.save(p);
    }

    private Circuit circuit(String nom, String pays, double km) {
        Circuit c = new Circuit();
        c.setNom(nom);
        c.setPays(pays);
        c.setLongueurKm(km);
        return circuitRepo.save(c);
    }

    private Voiture voiture(String marque, String modele, String categorie) {
        Voiture v = new Voiture();
        v.setMarque(marque);
        v.setModele(modele);
        v.setCategorie(categorie);
        return voitureRepo.save(v);
    }

    private void chrono(Pilote p, Circuit c, Voiture v, long ms, Jeu jeu) {
        Chrono ch = new Chrono();
        ch.setPilote(p);
        ch.setCircuit(c);
        ch.setVoiture(v);
        ch.setTempsMs(ms);
        ch.setJeu(jeu);
        ch.setDateTour(LocalDate.now());
        chronoRepo.save(ch);
    }
}