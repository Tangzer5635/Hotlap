package com.tangzer.hotlap.config;

import com.tangzer.hotlap.entity.*;
import com.tangzer.hotlap.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

// Remplit la base au premier démarrage (uniquement si elle est vide)
@Component
public class DataInit implements CommandLineRunner {

    private final PiloteRepository piloteRepo;
    private final CircuitRepository circuitRepo;
    private final VoitureRepository voitureRepo;
    private final ChronoRepository chronoRepo;

    public DataInit(PiloteRepository piloteRepo, CircuitRepository circuitRepo,
                    VoitureRepository voitureRepo, ChronoRepository chronoRepo) {
        this.piloteRepo = piloteRepo;
        this.circuitRepo = circuitRepo;
        this.voitureRepo = voitureRepo;
        this.chronoRepo = chronoRepo;
    }

    @Override
    public void run(String... args) {
        if (piloteRepo.count() > 0) {
            return;
        }

        Pilote tangzer = pilote("Tangzer", 7, "#ffd400");
        Pilote rival = pilote("Rival", 16, "#ff4d4d");
        Pilote mitix = pilote("MiTix", 44, "#4dd0ff");
        Pilote ghost = pilote("Ghost", 1, "#ff8a00");

        Circuit spa = circuit("Spa-Francorchamps", "Belgique", 7.004);
        Circuit monza = circuit("Monza", "Italie", 5.793);
        Circuit rbr = circuit("Red Bull Ring", "Autriche", 4.318);
        Circuit nurburgring = circuit("Nürburgring GP", "Allemagne", 5.148);
        Circuit silverstone = circuit("Silverstone", "Royaume-Uni", 5.891);
        Circuit suzuka = circuit("Suzuka", "Japon", 5.807);
        Circuit imola = circuit("Imola", "Italie", 4.909);

        Voiture ferrari = voiture("Ferrari", "296 GT3", "GT3");
        Voiture porsche = voiture("Porsche", "911 GT3 R", "GT3");
        Voiture bmw = voiture("BMW", "M4 GT3", "GT3");
        Voiture mclaren = voiture("McLaren", "720S GT3 Evo", "GT3");
        Voiture mx5 = voiture("Mazda", "MX-5 Cup", "TOURISME");
        voiture("Ferrari", "SF-23", "F1");

        // Du plus ancien au plus récent (l'ordre compte pour les "derniers records" de l'accueil)
        chrono(tangzer, spa, ferrari, "2:18.412", Jeu.ASSETTO_CORSA, Meteo.SEC, 30, "Premier essai, setup de base");
        chrono(rival, spa, porsche, "2:18.120", Jeu.ASSETTO_CORSA, Meteo.SEC, 25, null);
        chrono(tangzer, spa, ferrari, "2:17.905", Jeu.ASSETTO_CORSA, Meteo.SEC, 22, null);
        chrono(tangzer, monza, porsche, "1:47.330", Jeu.FORZA_MOTORSPORT, Meteo.SEC, 20, null);
        chrono(rival, monza, ferrari, "1:46.980", Jeu.FORZA_MOTORSPORT, Meteo.SEC, 18, null);
        chrono(tangzer, suzuka, mclaren, "2:01.300", Jeu.ASSETTO_CORSA, Meteo.SEC, 16, null);
        chrono(tangzer, spa, ferrari, "2:18.000", Jeu.ASSETTO_CORSA, Meteo.SEC, 15, "Trop large à Pouhon");
        chrono(mitix, rbr, bmw, "1:25.300", Jeu.ASSETTO_CORSA, Meteo.SEC, 14, null);
        chrono(ghost, suzuka, ferrari, "2:00.880", Jeu.ASSETTO_CORSA, Meteo.SEC, 13, null);
        chrono(rival, suzuka, porsche, "2:01.950", Jeu.ASSETTO_CORSA, Meteo.SEC, 13, null);
        chrono(mitix, spa, bmw, "2:19.340", Jeu.ASSETTO_CORSA, Meteo.SEC, 12, null);
        chrono(tangzer, nurburgring, bmw, "1:54.800", Jeu.ASSETTO_CORSA_COMPETIZIONE, Meteo.SEC, 11, null);
        chrono(rival, nurburgring, bmw, "1:55.230", Jeu.ASSETTO_CORSA_COMPETIZIONE, Meteo.SEC, 11, null);
        chrono(rival, spa, porsche, "2:17.500", Jeu.ASSETTO_CORSA, Meteo.SEC, 10, null);
        chrono(tangzer, spa, ferrari, "2:31.880", Jeu.ASSETTO_CORSA, Meteo.PLUIE, 9, "Sous la pluie, l'enfer");
        chrono(rival, silverstone, mclaren, "1:58.400", Jeu.IRACING, Meteo.SEC, 9, null);
        chrono(tangzer, silverstone, ferrari, "1:58.950", Jeu.IRACING, Meteo.SEC, 9, null);
        chrono(rival, spa, porsche, "2:30.950", Jeu.ASSETTO_CORSA, Meteo.PLUIE, 8, null);
        chrono(mitix, rbr, bmw, "1:24.870", Jeu.ASSETTO_CORSA, Meteo.SEC, 7, null);
        chrono(tangzer, rbr, ferrari, "1:25.010", Jeu.ASSETTO_CORSA, Meteo.SEC, 7, null);
        chrono(tangzer, spa, ferrari, "2:17.200", Jeu.ASSETTO_CORSA, Meteo.SEC, 6, "Setup aéro bas, ça paie");
        chrono(mitix, imola, mx5, "1:58.220", Jeu.ASSETTO_CORSA, Meteo.SEC, 6, null);
        chrono(mitix, monza, mclaren, "1:47.610", Jeu.FORZA_MOTORSPORT, Meteo.SEC, 5, null);
        chrono(tangzer, imola, mx5, "1:57.900", Jeu.ASSETTO_CORSA, Meteo.SEC, 5, "MX-5 Cup, que du plaisir");
        chrono(ghost, nurburgring, porsche, "1:54.110", Jeu.ASSETTO_CORSA_COMPETIZIONE, Meteo.SEC, 4, null);
        chrono(ghost, spa, mclaren, "2:17.050", Jeu.ASSETTO_CORSA_COMPETIZIONE, Meteo.SEC, 3, null);
        chrono(rival, imola, mx5, "1:58.600", Jeu.ASSETTO_CORSA, Meteo.SEC, 3, null);
        chrono(tangzer, monza, porsche, "1:47.020", Jeu.FORZA_MOTORSPORT, Meteo.SEC, 2, "Enfin sous 1:47.1");
        chrono(mitix, silverstone, bmw, "2:12.400", Jeu.IRACING, Meteo.PLUIE, 2, "Aquaplaning à Copse");
        chrono(ghost, rbr, mclaren, "1:24.420", Jeu.ASSETTO_CORSA_COMPETIZIONE, Meteo.SEC, 1, null);
    }

    private Pilote pilote(String pseudo, int numero, String couleur) {
        Pilote p = new Pilote();
        p.setPseudo(pseudo);
        p.setNumero(numero);
        p.setCouleur(couleur);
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

    private void chrono(Pilote p, Circuit c, Voiture v, String temps, Jeu jeu, Meteo meteo,
                        int ilYaJours, String commentaire) {
        Chrono ch = new Chrono();
        ch.setPilote(p);
        ch.setCircuit(c);
        ch.setVoiture(v);
        ch.setTempsMs(enMs(temps));
        ch.setJeu(jeu);
        ch.setMeteo(meteo);
        ch.setDateTour(LocalDate.now().minusDays(ilYaJours));
        ch.setCommentaire(commentaire);
        chronoRepo.save(ch);
    }

    // "2:17.905" -> 137905
    private long enMs(String temps) {
        String[] minSec = temps.split(":");
        String[] secMs = minSec[1].split("\\.");
        return Long.parseLong(minSec[0]) * 60_000
                + Long.parseLong(secMs[0]) * 1_000
                + Long.parseLong(secMs[1]);
    }
}
