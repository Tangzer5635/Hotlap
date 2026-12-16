import { Injectable, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';

export type TypeToast = 'info' | 'succes' | 'erreur' | 'record';

export interface Toast {
  id: number;
  message: string;
  type: TypeToast;
}

// Petites notifications en bas à droite, qui disparaissent toutes seules
@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts = signal<Toast[]>([]);
  private compteur = 0;

  afficher(message: string, type: TypeToast = 'info') {
    const toast: Toast = { id: ++this.compteur, message, type };
    this.toasts.update(liste => [...liste, toast]);
    setTimeout(() => this.fermer(toast.id), 4000);
  }

  fermer(id: number) {
    this.toasts.update(liste => liste.filter(t => t.id !== id));
  }

  // Affiche le message renvoyé par le back ({ status, message }) ou un message générique
  erreur(e: unknown) {
    let message = 'Erreur serveur';
    if (e instanceof HttpErrorResponse) {
      if (e.status === 0) {
        message = 'Le back ne répond pas';
      } else if (e.error?.message) {
        message = e.error.message;
      }
    }
    this.afficher(message, 'erreur');
  }
}
