package com.tangzer.hotlap.service;

// Barème F1 : 25-18-15-12-10-8-6-4-2-1 pour les 10 premiers de chaque circuit
public final class Points {

    private static final int[] BAREME = {25, 18, 15, 12, 10, 8, 6, 4, 2, 1};

    private Points() {
    }

    public static int pour(int position) {
        if (position < 1 || position > BAREME.length) {
            return 0;
        }
        return BAREME[position - 1];
    }
}
