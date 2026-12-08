import ExcelJS from "exceljs";
import { requireAuth } from "@/lib/auth";
import { toutes, type Recette } from "@/lib/recettes";
import { moisCourant, nomMois, totaux } from "@/lib/format";
import { preferences } from "@/lib/preferences";

// Fichier Excel présenté comme « Recette Merix.xlsx » : une feuille par mois,
// bloc RECETTE, tableau bleu, prix impayés et services non terminés en rouge.
const ROUGE = "FFFF0000";
const MILLIERS = '_-* #,##0\ _€_-;\-* #,##0\ _€_-;_-* "-"??\ _€_-;_-@_-';

// /export?annee=2026 (année en cours si absente)
export async function GET(requete: Request) {
  await requireAuth();
  const { langue, t } = await preferences();
  const demande = new URL(requete.url).searchParams.get("annee");
  const annee = demande && /^\d{4}$/.test(demande) ? demande : moisCourant().slice(0, 4);
  const rows = (await toutes()).filter((r) => r.mois.startsWith(annee));

  const classeur = new ExcelJS.Workbook();
  const mois = [...new Set(rows.map((r) => r.mois))].sort();

  mois.forEach((m, i) => {
    // même ordre que la saisie, comme dans le fichier d'origine
    const lignes: Recette[] = rows.filter((r) => r.mois === m).sort((a, b) => a.id - b.id);
    const nom = nomMois(m, langue).normalize("NFD").replace(/[\u0300-\u036f]/g, ""); // « Aout », « Decembre »
    const feuille = classeur.addWorksheet(nom);
    feuille.columns = [11.5, 22, 24, 20, 14, 12, 12].map((width) => ({ width }));

    feuille.addTable({
      name: `Tableau${i + 1}`,
      ref: "A2",
      headerRow: true,
      style: { theme: "TableStyleMedium2", showRowStripes: true },
      columns: [t.date, t.client, t.titre, t.service, t.prix, t.charge, t.reste].map((name) => ({ name, filterButton: true })),
      rows: lignes.map((r) => [
        r.date ? new Date(`${r.date}T00:00:00Z`) : null,
        r.client,
        r.titre || null,
        r.service || null,
        r.prix,
        r.charge || null,
        r.reste || null,
      ]),
    });

    lignes.forEach((r, j) => {
      const ligne = feuille.getRow(j + 3);
      ligne.getCell(1).numFmt = "mm-dd-yy"; // format de date court d'Excel (selon la région du PC)
      for (const col of [5, 6, 7]) ligne.getCell(col).numFmt = MILLIERS;
      if (r.non_termine) ligne.getCell(4).font = { name: "Calibri", size: 11, color: { argb: ROUGE } };
      if (r.impaye) ligne.getCell(5).font = { name: "Calibri", size: 11, color: { argb: ROUGE } };
    });

    feuille.getCell("D1").value = t.recette.toUpperCase();
    const total = feuille.getCell("E1");
    total.value = { formula: "SUM(E3:E1048576)-SUM(F3:F1048576)", result: totaux(lignes).net };
    total.numFmt = MILLIERS;
    total.fill = { type: "pattern", pattern: "solid", fgColor: { argb: "FFFFFF00" } };
  });

  if (mois.length === 0) classeur.addWorksheet("Merix");
  else classeur.views = [{ x: 0, y: 0, width: 20000, height: 12000, firstSheet: 0, activeTab: mois.length - 1, visibility: "visible" }];

  const contenu = await classeur.xlsx.writeBuffer();
  return new Response(contenu as ArrayBuffer, {
    headers: {
      "Content-Type": "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="Recette Merix ${annee}.xlsx"`,
    },
  });
}
