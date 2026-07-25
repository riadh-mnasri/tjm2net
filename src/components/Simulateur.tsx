"use client";

import { useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import {
  StatutCDI,
  StatutFreelance,
  TAUX,
  calculerCDI,
  calculerFreelanceAssimileSalarie,
  calculerFreelanceMicro,
  calculerFreelanceTNS,
} from "@/lib/calculs";

type Mode = "cdi" | "freelance";

function DetailRow({
  label,
  value,
  strong,
}: {
  label: string;
  value: string;
  strong?: boolean;
}) {
  return (
    <div
      className={`flex items-baseline justify-between gap-4 py-1.5 ${
        strong ? "font-semibold text-foreground" : "text-muted"
      }`}
    >
      <span>{label}</span>
      <span className="tabular-nums whitespace-nowrap">{value}</span>
    </div>
  );
}

function Field({
  label,
  help,
  children,
}: {
  label: string;
  help?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-foreground">{label}</span>
      {children}
      {help ? <span className="mt-1 block text-xs text-muted">{help}</span> : null}
    </label>
  );
}

const inputClass =
  "mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base text-foreground outline-none focus:border-primary focus:ring-2 focus:ring-primary/20";

export function Simulateur() {
  const t = useTranslations();
  const locale = useLocale();
  const [mode, setMode] = useState<Mode>("cdi");

  const [brutAnnuel, setBrutAnnuel] = useState(40000);
  const [statutCDI, setStatutCDI] = useState<StatutCDI>("non-cadre");
  const [impositionCDI, setImpositionCDI] = useState(0);

  const [tjmHT, setTjmHT] = useState(500);
  const [joursFactures, setJoursFactures] = useState<number>(TAUX.joursFacturesDefaut);
  const [statutFreelance, setStatutFreelance] = useState<StatutFreelance>("micro");
  const [fraisGestionPct, setFraisGestionPct] = useState<number>(
    Math.round(TAUX.fraisGestionPortageDefaut * 100)
  );
  const [chargesFixes, setChargesFixes] = useState<number>(TAUX.chargesFixesSasuDefaut);
  const [impositionFreelance, setImpositionFreelance] = useState(0);

  const money = (n: number) =>
    new Intl.NumberFormat(locale === "fr" ? "fr-FR" : "en-US", {
      maximumFractionDigits: 0,
    }).format(Math.round(n));

  const resultCDI = useMemo(
    () => calculerCDI({ brutAnnuel, statut: statutCDI, tauxImposition: impositionCDI }),
    [brutAnnuel, statutCDI, impositionCDI]
  );

  const resultMicro = useMemo(
    () =>
      calculerFreelanceMicro({
        tjmHT,
        joursFactures,
        tauxImposition: impositionFreelance,
      }),
    [tjmHT, joursFactures, impositionFreelance]
  );

  const resultSalarie = useMemo(
    () =>
      calculerFreelanceAssimileSalarie({
        tjmHT,
        joursFactures,
        tauxImposition: impositionFreelance,
        fraisEnAmont:
          statutFreelance === "portage" ? fraisGestionPct / 100 : chargesFixes,
        modeFrais: statutFreelance === "portage" ? "pourcentage" : "fixe",
      }),
    [tjmHT, joursFactures, impositionFreelance, statutFreelance, fraisGestionPct, chargesFixes]
  );

  const resultTNS = useMemo(
    () =>
      calculerFreelanceTNS({
        tjmHT,
        joursFactures,
        tauxImposition: impositionFreelance,
        chargesFixes,
      }),
    [tjmHT, joursFactures, impositionFreelance, chargesFixes]
  );

  const isMicro = statutFreelance === "micro";
  const isTNS = statutFreelance === "eurl";
  const netMensuelAvantImpot = isMicro
    ? resultMicro.netMensuelAvantImpot
    : isTNS
      ? resultTNS.netMensuelAvantImpot
      : resultSalarie.netMensuelAvantImpot;
  const netMensuelApresImpot = isMicro
    ? resultMicro.netMensuelApresImpot
    : isTNS
      ? resultTNS.netMensuelApresImpot
      : resultSalarie.netMensuelApresImpot;

  const displayedNetAvant =
    mode === "cdi" ? resultCDI.netMensuelAvantImpot : netMensuelAvantImpot;
  const displayedNetApres =
    mode === "cdi" ? resultCDI.netMensuelApresImpot : netMensuelApresImpot;
  const showApresImpot =
    mode === "cdi" ? impositionCDI > 0 : impositionFreelance > 0;

  const caAnnuelHT = tjmHT * joursFactures;
  const depassePlafond = isMicro && caAnnuelHT > TAUX.plafondMicroBNC;

  return (
    <div className="mx-auto max-w-3xl px-6 py-8">
      <div className="inline-flex rounded-full border border-border bg-surface p-1">
        {(["cdi", "freelance"] as Mode[]).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMode(m)}
            className={`rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
              mode === m
                ? m === "cdi"
                  ? "bg-primary text-primary-foreground"
                  : "bg-accent text-accent-foreground"
                : "text-muted hover:text-foreground"
            }`}
          >
            {t(`tabs.${m}`)}
          </button>
        ))}
      </div>

      <p className="mt-4 max-w-xl text-sm text-muted">
        {t(mode === "cdi" ? "cdi.intro" : "freelance.intro")}
      </p>

      <div className="mt-6 grid gap-8 sm:grid-cols-2">
        <div className="space-y-5">
          {mode === "cdi" ? (
            <>
              <Field label={`${t("cdi.brutLabel")} (${t("common.perYear")})`}>
                <input
                  type="number"
                  min={0}
                  step={500}
                  value={brutAnnuel}
                  onChange={(e) => setBrutAnnuel(Number(e.target.value))}
                  className={inputClass}
                />
              </Field>

              <Field label={t("cdi.statutLabel")}>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(["non-cadre", "cadre"] as StatutCDI[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatutCDI(s)}
                      className={`rounded-lg border px-3 py-2 text-sm font-medium transition-colors ${
                        statutCDI === s
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border text-muted hover:text-foreground"
                      }`}
                    >
                      {t(s === "cadre" ? "cdi.statutCadre" : "cdi.statutNonCadre")}
                    </button>
                  ))}
                </div>
              </Field>

              <Field
                label={`${t("common.impositionLabel")} (%)`}
                help={t("common.impositionHelp")}
              >
                <input
                  type="number"
                  min={0}
                  max={45}
                  step={1}
                  value={impositionCDI}
                  onChange={(e) => setImpositionCDI(Number(e.target.value))}
                  className={inputClass}
                />
              </Field>
            </>
          ) : (
            <>
              <Field label={`${t("freelance.tjmLabel")} (${t("common.perDay")})`}>
                <input
                  type="number"
                  min={0}
                  step={10}
                  value={tjmHT}
                  onChange={(e) => setTjmHT(Number(e.target.value))}
                  className={inputClass}
                />
              </Field>

              <Field label={t("freelance.joursLabel")} help={t("freelance.joursHelp")}>
                <input
                  type="number"
                  min={0}
                  max={365}
                  step={1}
                  value={joursFactures}
                  onChange={(e) => setJoursFactures(Number(e.target.value))}
                  className={inputClass}
                />
              </Field>

              <Field label={t("freelance.statutLabel")}>
                <div className="mt-1.5 space-y-2">
                  {(["micro", "portage", "sasu", "eurl"] as StatutFreelance[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatutFreelance(s)}
                      className={`block w-full rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors ${
                        statutFreelance === s
                          ? "border-accent bg-accent/10 text-accent"
                          : "border-border text-muted hover:text-foreground"
                      }`}
                    >
                      {t(
                        `freelance.statut${
                          s === "micro"
                            ? "Micro"
                            : s === "portage"
                              ? "Portage"
                              : s === "sasu"
                                ? "Sasu"
                                : "Eurl"
                        }`
                      )}
                    </button>
                  ))}
                </div>
              </Field>

              {statutFreelance === "portage" ? (
                <Field
                  label={`${t("freelance.fraisGestionLabel")} (%)`}
                  help={t("freelance.fraisGestionHelp")}
                >
                  <input
                    type="number"
                    min={0}
                    max={20}
                    step={0.5}
                    value={fraisGestionPct}
                    onChange={(e) => setFraisGestionPct(Number(e.target.value))}
                    className={inputClass}
                  />
                </Field>
              ) : null}

              {statutFreelance === "sasu" || statutFreelance === "eurl" ? (
                <Field
                  label={`${t("freelance.chargesFixesLabel")} (${t("common.perYear")})`}
                  help={t("freelance.chargesFixesHelp")}
                >
                  <input
                    type="number"
                    min={0}
                    step={100}
                    value={chargesFixes}
                    onChange={(e) => setChargesFixes(Number(e.target.value))}
                    className={inputClass}
                  />
                </Field>
              ) : null}

              <Field
                label={`${t("common.impositionLabel")} (%)`}
                help={t("common.impositionHelp")}
              >
                <input
                  type="number"
                  min={0}
                  max={45}
                  step={1}
                  value={impositionFreelance}
                  onChange={(e) => setImpositionFreelance(Number(e.target.value))}
                  className={inputClass}
                />
              </Field>

              {depassePlafond ? (
                <p className="rounded-lg border border-accent/40 bg-accent/10 px-3 py-2 text-sm text-accent">
                  {t("freelance.plafondWarning", {
                    ca: money(caAnnuelHT),
                    plafond: money(TAUX.plafondMicroBNC),
                  })}
                </p>
              ) : null}
            </>
          )}
        </div>

        <div>
          <div
            className={`rounded-2xl border p-5 ${
              mode === "cdi"
                ? "border-primary/30 bg-primary/5"
                : "border-accent/30 bg-accent/5"
            }`}
          >
            <p className="text-sm font-medium text-muted">
              {t("common.resultNetMensuelAvantImpot")}
            </p>
            <p
              className={`mt-1 font-[family-name:var(--font-display)] text-4xl font-extrabold tracking-tight ${
                mode === "cdi" ? "text-primary" : "text-accent"
              }`}
            >
              {money(displayedNetAvant)} €
            </p>

            {showApresImpot ? (
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-sm font-medium text-muted">
                  {t("common.resultNetMensuelApresImpot")}
                </p>
                <p className="mt-1 text-2xl font-bold text-foreground">
                  {money(displayedNetApres)} €
                </p>
              </div>
            ) : null}
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-surface p-5">
            <p className="mb-2 text-sm font-semibold text-foreground">
              {t("common.detailTitle")}
            </p>

            {mode === "cdi" ? (
              <>
                <DetailRow
                  label={t("cdi.detail.brut")}
                  value={`${money(resultCDI.brutAnnuel)} €`}
                />
                <DetailRow
                  label={t("cdi.detail.cotisations", {
                    taux: (resultCDI.tauxCotisationsSalariales * 100).toFixed(0),
                    statut: t(
                      statutCDI === "cadre" ? "cdi.statutCadre" : "cdi.statutNonCadre"
                    ),
                  })}
                  value={`− ${money(resultCDI.cotisationsSalariales)} €`}
                />
                <DetailRow
                  label={t("cdi.detail.netAnnuelAvantImpot")}
                  value={`${money(resultCDI.netAnnuelAvantImpot)} €`}
                  strong
                />
                {impositionCDI > 0 ? (
                  <>
                    <DetailRow
                      label={t("cdi.detail.impot", { taux: impositionCDI })}
                      value={`− ${money(resultCDI.impotEstime)} €`}
                    />
                    <DetailRow
                      label={t("cdi.detail.netAnnuelApresImpot")}
                      value={`${money(resultCDI.netAnnuelApresImpot)} €`}
                      strong
                    />
                  </>
                ) : null}
                <DetailRow
                  label={t("cdi.detail.diviser12")}
                  value={`${money(displayedNetAvant)} €`}
                  strong
                />
              </>
            ) : isMicro ? (
              <>
                <DetailRow
                  label={t("freelance.detailMicro.ca", {
                    tjm: money(tjmHT),
                    jours: joursFactures,
                  })}
                  value={`${money(resultMicro.caAnnuelHT)} €`}
                />
                <DetailRow
                  label={t("freelance.detailMicro.cotisations", {
                    taux: (resultMicro.tauxCotisationsSociales * 100).toFixed(1),
                  })}
                  value={`− ${money(resultMicro.cotisationsSociales)} €`}
                />
                <DetailRow
                  label={t("freelance.detailMicro.netAnnuelAvantImpot")}
                  value={`${money(resultMicro.netAnnuelAvantImpot)} €`}
                  strong
                />
                {impositionFreelance > 0 ? (
                  <>
                    <DetailRow
                      label={t("freelance.detailMicro.abattement", {
                        abattement: 34,
                        base: money(resultMicro.baseImposable),
                      })}
                      value=""
                    />
                    <DetailRow
                      label={t("freelance.detailMicro.impot", {
                        taux: impositionFreelance,
                      })}
                      value={`− ${money(resultMicro.impotEstime)} €`}
                    />
                    <DetailRow
                      label={t("freelance.detailMicro.netAnnuelApresImpot")}
                      value={`${money(resultMicro.netAnnuelApresImpot)} €`}
                      strong
                    />
                  </>
                ) : null}
                <DetailRow
                  label={t("freelance.detailMicro.diviser12")}
                  value={`${money(displayedNetAvant)} €`}
                  strong
                />
              </>
            ) : isTNS ? (
              <>
                <DetailRow
                  label={t("freelance.detailTNS.ca", {
                    tjm: money(tjmHT),
                    jours: joursFactures,
                  })}
                  value={`${money(resultTNS.caAnnuelHT)} €`}
                />
                <DetailRow
                  label={t("freelance.detailTNS.chargesFixes")}
                  value={`− ${money(resultTNS.chargesFixes)} €`}
                />
                <DetailRow
                  label={t("freelance.detailTNS.caDisponible")}
                  value={`${money(resultTNS.caDisponible)} €`}
                />
                <DetailRow
                  label={t("freelance.detailTNS.netAvantImpotTNS", {
                    taux: (TAUX.cotisationsTNS * 100).toFixed(0),
                  })}
                  value={`${money(resultTNS.netAnnuelAvantImpot)} €`}
                  strong
                />
                <DetailRow
                  label={t("freelance.detailTNS.cotisations", {
                    montant: money(resultTNS.cotisationsSociales),
                  })}
                  value=""
                />
                {impositionFreelance > 0 ? (
                  <>
                    <DetailRow
                      label={t("freelance.detailTNS.abattement", {
                        abattement: (TAUX.abattementFiscalTNS * 100).toFixed(0),
                        base: money(resultTNS.baseImposable),
                      })}
                      value=""
                    />
                    <DetailRow
                      label={t("freelance.detailTNS.impot", {
                        taux: impositionFreelance,
                      })}
                      value={`− ${money(resultTNS.impotEstime)} €`}
                    />
                    <DetailRow
                      label={t("freelance.detailTNS.netAnnuelApresImpot")}
                      value={`${money(resultTNS.netAnnuelApresImpot)} €`}
                      strong
                    />
                  </>
                ) : null}
                <DetailRow
                  label={t("freelance.detailTNS.diviser12")}
                  value={`${money(displayedNetAvant)} €`}
                  strong
                />
              </>
            ) : (
              <>
                <DetailRow
                  label={t("freelance.detailSalarie.ca", {
                    tjm: money(tjmHT),
                    jours: joursFactures,
                  })}
                  value={`${money(resultSalarie.caAnnuelHT)} €`}
                />
                <DetailRow
                  label={
                    statutFreelance === "portage"
                      ? t("freelance.detailSalarie.fraisPortage", {
                          taux: fraisGestionPct,
                        })
                      : t("freelance.detailSalarie.fraisSasu")
                  }
                  value={`− ${money(resultSalarie.caAnnuelHT - resultSalarie.caApresFrais)} €`}
                />
                <DetailRow
                  label={t("freelance.detailSalarie.caApresFrais")}
                  value={`${money(resultSalarie.caApresFrais)} €`}
                />
                <DetailRow
                  label={t("freelance.detailSalarie.brut", {
                    tauxPatronales: (TAUX.chargesPatronalesAssimileSalarie * 100).toFixed(0),
                  })}
                  value={`${money(resultSalarie.brutAnnuel)} €`}
                />
                <DetailRow
                  label={t("freelance.detailSalarie.cotisations", {
                    taux: (TAUX.chargesSalarialesAssimileSalarie * 100).toFixed(0),
                  })}
                  value={`− ${money(resultSalarie.cotisationsSalariales)} €`}
                />
                <DetailRow
                  label={t("freelance.detailSalarie.netAnnuelAvantImpot")}
                  value={`${money(resultSalarie.netAnnuelAvantImpot)} €`}
                  strong
                />
                {impositionFreelance > 0 ? (
                  <>
                    <DetailRow
                      label={t("freelance.detailSalarie.impot", {
                        taux: impositionFreelance,
                      })}
                      value={`− ${money(resultSalarie.impotEstime)} €`}
                    />
                    <DetailRow
                      label={t("freelance.detailSalarie.netAnnuelApresImpot")}
                      value={`${money(resultSalarie.netAnnuelApresImpot)} €`}
                      strong
                    />
                  </>
                ) : null}
                <DetailRow
                  label={t("freelance.detailSalarie.diviser12")}
                  value={`${money(displayedNetAvant)} €`}
                  strong
                />
              </>
            )}
          </div>

          <div className="mt-6 rounded-2xl border border-border bg-surface/50 p-5 text-sm text-muted">
            <p className="font-semibold text-foreground">{t("disclaimer.title")}</p>
            <p className="mt-1">{t("disclaimer.text")}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
