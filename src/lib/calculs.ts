export type StatutCDI = "cadre" | "non-cadre";
export type StatutFreelance = "micro" | "portage" | "sasu" | "eurl";

export const TAUX = {
  cotisationsCDINonCadre: 0.23,
  cotisationsCDICadre: 0.25,
  cotisationsMicroBNC: 0.211,
  plafondMicroBNC: 77700,
  abattementFiscalMicroBNC: 0.34,
  chargesPatronalesAssimileSalarie: 0.42,
  chargesSalarialesAssimileSalarie: 0.25,
  fraisGestionPortageDefaut: 0.07,
  chargesFixesSasuDefaut: 2500,
  cotisationsTNS: 0.4,
  abattementFiscalTNS: 0.1,
  chargesFixesEurlDefaut: 2500,
  joursFacturesDefaut: 210,
} as const;

export interface ResultatCDI {
  brutAnnuel: number;
  tauxCotisationsSalariales: number;
  cotisationsSalariales: number;
  netAnnuelAvantImpot: number;
  netMensuelAvantImpot: number;
  impotEstime: number;
  netAnnuelApresImpot: number;
  netMensuelApresImpot: number;
}

export function calculerCDI(params: {
  brutAnnuel: number;
  statut: StatutCDI;
  tauxImposition: number;
}): ResultatCDI {
  const { brutAnnuel, statut, tauxImposition } = params;
  const tauxCotisationsSalariales =
    statut === "cadre" ? TAUX.cotisationsCDICadre : TAUX.cotisationsCDINonCadre;
  const cotisationsSalariales = brutAnnuel * tauxCotisationsSalariales;
  const netAnnuelAvantImpot = brutAnnuel - cotisationsSalariales;
  const impotEstime = netAnnuelAvantImpot * (tauxImposition / 100);
  const netAnnuelApresImpot = netAnnuelAvantImpot - impotEstime;

  return {
    brutAnnuel,
    tauxCotisationsSalariales,
    cotisationsSalariales,
    netAnnuelAvantImpot,
    netMensuelAvantImpot: netAnnuelAvantImpot / 12,
    impotEstime,
    netAnnuelApresImpot,
    netMensuelApresImpot: netAnnuelApresImpot / 12,
  };
}

export interface ResultatMicro {
  tjmHT: number;
  joursFactures: number;
  caAnnuelHT: number;
  depassePlafond: boolean;
  tauxCotisationsSociales: number;
  cotisationsSociales: number;
  netAnnuelAvantImpot: number;
  netMensuelAvantImpot: number;
  baseImposable: number;
  impotEstime: number;
  netAnnuelApresImpot: number;
  netMensuelApresImpot: number;
}

export function calculerFreelanceMicro(params: {
  tjmHT: number;
  joursFactures: number;
  tauxImposition: number;
}): ResultatMicro {
  const { tjmHT, joursFactures, tauxImposition } = params;
  const caAnnuelHT = tjmHT * joursFactures;
  const cotisationsSociales = caAnnuelHT * TAUX.cotisationsMicroBNC;
  const netAnnuelAvantImpot = caAnnuelHT - cotisationsSociales;
  const baseImposable = caAnnuelHT * (1 - TAUX.abattementFiscalMicroBNC);
  const impotEstime = baseImposable * (tauxImposition / 100);
  const netAnnuelApresImpot = netAnnuelAvantImpot - impotEstime;

  return {
    tjmHT,
    joursFactures,
    caAnnuelHT,
    depassePlafond: caAnnuelHT > TAUX.plafondMicroBNC,
    tauxCotisationsSociales: TAUX.cotisationsMicroBNC,
    cotisationsSociales,
    netAnnuelAvantImpot,
    netMensuelAvantImpot: netAnnuelAvantImpot / 12,
    baseImposable,
    impotEstime,
    netAnnuelApresImpot,
    netMensuelApresImpot: netAnnuelApresImpot / 12,
  };
}

export interface ResultatAssimileSalarie {
  tjmHT: number;
  joursFactures: number;
  caAnnuelHT: number;
  fraisEnAmont: number;
  caApresFrais: number;
  brutAnnuel: number;
  cotisationsSalariales: number;
  netAnnuelAvantImpot: number;
  netMensuelAvantImpot: number;
  impotEstime: number;
  netAnnuelApresImpot: number;
  netMensuelApresImpot: number;
}

/**
 * Modèle commun au portage salarial et à la SASU : dans les deux cas le
 * freelance est assimilé salarié, donc soumis aux mêmes charges patronales
 * et salariales qu'un cadre en CDI. Seule la façon d'obtenir le "brut" de
 * départ diffère (frais de gestion en % pour le portage, frais fixes en €
 * pour la SASU).
 */
export function calculerFreelanceAssimileSalarie(params: {
  tjmHT: number;
  joursFactures: number;
  tauxImposition: number;
  fraisEnAmont: number;
  modeFrais: "pourcentage" | "fixe";
}): ResultatAssimileSalarie {
  const { tjmHT, joursFactures, tauxImposition, fraisEnAmont, modeFrais } = params;
  const caAnnuelHT = tjmHT * joursFactures;
  const caApresFrais =
    modeFrais === "pourcentage"
      ? caAnnuelHT * (1 - fraisEnAmont)
      : Math.max(0, caAnnuelHT - fraisEnAmont);
  const brutAnnuel = caApresFrais / (1 + TAUX.chargesPatronalesAssimileSalarie);
  const cotisationsSalariales = brutAnnuel * TAUX.chargesSalarialesAssimileSalarie;
  const netAnnuelAvantImpot = brutAnnuel - cotisationsSalariales;
  const impotEstime = netAnnuelAvantImpot * (tauxImposition / 100);
  const netAnnuelApresImpot = netAnnuelAvantImpot - impotEstime;

  return {
    tjmHT,
    joursFactures,
    caAnnuelHT,
    fraisEnAmont,
    caApresFrais,
    brutAnnuel,
    cotisationsSalariales,
    netAnnuelAvantImpot,
    netMensuelAvantImpot: netAnnuelAvantImpot / 12,
    impotEstime,
    netAnnuelApresImpot,
    netMensuelApresImpot: netAnnuelApresImpot / 12,
  };
}

export interface ResultatTNS {
  tjmHT: number;
  joursFactures: number;
  caAnnuelHT: number;
  chargesFixes: number;
  caDisponible: number;
  netAnnuelAvantImpot: number;
  netMensuelAvantImpot: number;
  cotisationsSociales: number;
  baseImposable: number;
  impotEstime: number;
  netAnnuelApresImpot: number;
  netMensuelApresImpot: number;
}

/**
 * EURL avec gérant associé unique (régime TNS) : contrairement à la SASU,
 * les cotisations sociales ne se décomposent pas en charges patronales et
 * salariales, mais forment un seul bloc assis sur la rémunération nette
 * elle-même (d'où la division unique, plutôt que deux déductions en cascade).
 */
export function calculerFreelanceTNS(params: {
  tjmHT: number;
  joursFactures: number;
  tauxImposition: number;
  chargesFixes: number;
}): ResultatTNS {
  const { tjmHT, joursFactures, tauxImposition, chargesFixes } = params;
  const caAnnuelHT = tjmHT * joursFactures;
  const caDisponible = Math.max(0, caAnnuelHT - chargesFixes);
  const netAnnuelAvantImpot = caDisponible / (1 + TAUX.cotisationsTNS);
  const cotisationsSociales = caDisponible - netAnnuelAvantImpot;
  const baseImposable = netAnnuelAvantImpot * (1 - TAUX.abattementFiscalTNS);
  const impotEstime = baseImposable * (tauxImposition / 100);
  const netAnnuelApresImpot = netAnnuelAvantImpot - impotEstime;

  return {
    tjmHT,
    joursFactures,
    caAnnuelHT,
    chargesFixes,
    caDisponible,
    netAnnuelAvantImpot,
    netMensuelAvantImpot: netAnnuelAvantImpot / 12,
    cotisationsSociales,
    baseImposable,
    impotEstime,
    netAnnuelApresImpot,
    netMensuelApresImpot: netAnnuelApresImpot / 12,
  };
}
