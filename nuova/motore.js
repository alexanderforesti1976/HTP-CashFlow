/* Motore del cash flow 2026-2027 — solo calcolo, nessun DOM. Usato dalla pagina e dal test (tools/test_motore.js).
   Dati passati e scadenzari: da dati.json (bloccati). Parametri futuri: oggetto P (modificabili nella pagina). Importi in euro. */
(function (root) {
  var MESI = ['Gen', 'Feb', 'Mar', 'Apr', 'Mag', 'Giu', 'Lug', 'Ago', 'Set', 'Ott', 'Nov', 'Dic'];
  var NOMI_MESI_ORD = { 'Gen 27': '2027-01', 'Feb 27': '2027-02', 'Mar 27': '2027-03', 'Apr 27': '2027-04', 'Mag 27': '2027-05' };
  // Fotovoltaico: risparmio e RID mensili indicativi (forma PVGIS a 15° sul totale E.ON 109.218 kWh/anno, autoconsumo 70%, 0,2925 €/kWh; RID 0,09 €/kWh)
  var FV_RISPARMIO = [987, 1253, 1975, 2240, 2551, 2715, 2889, 2551, 2011, 1454, 923, 814];
  var FV_RID = [130, 165, 260, 295, 336, 358, 381, 336, 265, 192, 122, 107];

  function parametriDefault(D) {
    var d = D.cf.defaults, G = D.cf.giacenze_30_06;
    // magazzino 31/12/2026 e 2027: valore di partenza = giacenze al 30/06 (indicazione di Alex 03/10), modificabile per categoria
    var F26 = { pf: G.prodotto_finito, sl: G.semilavorato, mp: G.materia_prima, imb: G.imballi };
    return {
      lav_interno_annuo: 5000, /* R303 (Alex 23/11): PM043 e codici PM025 trattati in interno: circa 5.000 EUR ANNUALI a costo SV in meno di lavorazioni c/terzi dal 01/2027 (non include il costo delle ore interne) */
      dividendo_ritenuta_pct: 1.2, /* R282 (Alex 22/11): imposta sul dividendo 1,2% (5% imponibile x 24% IRES) trattenuta alla fonte, versata il mese dopo */
      dividendo_2026_pct: 1, /* R281 (Alex 22/11): dividendo = 100% dell'utile netto 2026, pagato dopo l'approvazione del bilancio (maggio 2027), a HFA e HFV 50% e 50% */
      ferie_saldo_2026: 3655, /* R204/R209/R210: saldo ferie+ex festivita+ROL MATURATE meno GODUTE 2026 = 168,69 h gen-set (prospetto ratei Paghe Infinity settembre 2026) + 56,2 h stimate per ott-dic (stesso ritmo dei 9 mesi) = 224,9 h x 16,25 EUR/h (valore del rateo 2025: 32.136,45 / 1.977,70 h) */ cig_addizionale_pct: 9, cig_costo_ora: 19.14, cig_o_26q4: 0, /* R315: CIG MENSILE gen-2027 / dic-2028 (ore TOTALI al mese): 936 gen-set 2027, 464 ott-dic 2027 (valori di Alex, R305), 0 nel 2028 (R212) */ cig_m_2027_01: 936, cig_m_2027_02: 936, cig_m_2027_03: 936, cig_m_2027_04: 936, cig_m_2027_05: 936, cig_m_2027_06: 936, cig_m_2027_07: 936, cig_m_2027_08: 936, cig_m_2027_09: 936, cig_m_2027_10: 464, cig_m_2027_11: 464, cig_m_2027_12: 464, cig_m_2028_01: 0, cig_m_2028_02: 0, cig_m_2028_03: 0, cig_m_2028_04: 0, cig_m_2028_05: 0, cig_m_2028_06: 0, cig_m_2028_07: 0, cig_m_2028_08: 0, cig_m_2028_09: 0, cig_m_2028_10: 0, cig_m_2028_11: 0, cig_m_2028_12: 0, /* R305: valori di partenza = parametri della pagina di Alex (prima 432/360/360/360/360) */  /* CIG di Alex come nella sua pagina del 05/10/2026 17:35 (screenshot CE: personale 712.481 e 589.286), R166; prima 384/384/384/384/0 (R150) */
      ricavi27_k: 2000, ricavi28_k: 2000, persone_in_meno_28: 3, ammortamenti_2028: d.ammortamenti_2027, /* R174: CE 2028 sulla base del 2027, senza CIG, con 3 persone in meno (Alex 05/10) */ quota_non_confermato: 0, /* R305: era 90 */ /* impostati da Alex il 04/10/2026 sera, ricostruiti dal suo screenshot 05/10 13:09 (R158) */
      pct_lavorazioni: d.pct_lavorazioni, pct_provvigioni: d.pct_provvigioni,
      pct_provvigioni27: Math.round(d.pct_provvigioni * (1 - 25786 / 57138) * 1000) / 1000, /* dal 01/2027 senza l'agente Tusa (mastrini 2026: 25.786 su 57.138 = 45,1% delle provvigioni), R160 */
      pers_mese: d.pers_mese, affitti_mese: d.affitti_mese, energia_mese: d.energia_mese,
      altri_ricorrenti_mese: d.altri_ricorrenti_mese, pubblicita_2027: { '2027-01': 22062.64, '2027-04': 8000, '2028-01': 22062.64, '2028-04': 8000 }, /* R171-R173: nel 2027 restano A.S.D. Franciacorta Ski 13.611,94 + Sci Club Sarnico 2001 8.450,70 (gennaio, come i risconti 2026) e FP Sport 8.000 (aprile, come il 01/04/2026); in cassa nello stesso mese con IVA come gli altri costi; il resto di pubblicità e fiere non si spende più */ costi_irregolari_mese: d.costi_irregolari_mese,
      fv_produzione_pct: 100, fv_canone_da: '2026-11', fv_canone: 1393.58,
      g30_pf: G.prodotto_finito, g30_sl: G.semilavorato, g30_mp: G.materia_prima, g30_imb: G.imballi,
      f26_pf: F26.pf, f26_sl: F26.sl, f26_mp: F26.mp, f26_imb: F26.imb, f27_pf: F26.pf, f27_sl: F26.sl, f27_mp: F26.mp, f27_imb: F26.imb,
      imposte_2026: 0, acconto_prima_rata_pct: 50,
      ammortamenti_2026: d.ammortamenti_2026, ammortamenti_2027: d.ammortamenti_2027, rimanenze_finali_2027: d.rimanenze_finali_2026, rimanenze_finali_2026: d.rimanenze_finali_2026, var_ires: D.cf.ce2026.variazioni_fiscali['2026'].totale, var_ires_27: D.cf.ce2026.variazioni_fiscali['2027'].totale, add_irap: D.cf.ce2026.compenso_amministratore_anno + D.cf.ce2026.multe_indeducibili_gen_ago, add_irap_27: D.cf.ce2026.compenso_amministratore_anno
    };
  }

  function calcola(D, P) {
    var somma = function (p) { return (P[p + '_pf'] || 0) + (P[p + '_sl'] || 0) + (P[p + '_mp'] || 0) + (P[p + '_imb'] || 0); };
    P = Object.assign({}, P, { giacenza_30_06: somma('g30'), rimanenze_finali_2026: somma('f26'), rimanenze_finali_2027: somma('f27') });
    var C = D.cf, IR = C.iva.aliquota / 100, IE = C.iva.energia / 100, PL = C.iva.quota_plafond_acquisti / 100, QD = C.iva.quota_vendite_default / 100;
    var YM = []; for (var y = 2026; y <= 2028; y++) for (var mo = 1; mo <= 12; mo++) YM.push(y + '-' + (mo < 10 ? '0' : '') + mo);
    var FROM = YM.indexOf('2026-09');
    // CIG ordinaria (D.Lgs. 148/2015): l'integrazione (80% della retribuzione globale per le ore non lavorate) la paga l'INPS, quindi per le ore
    // in CIG l'azienda NON sostiene il costo del lavoratore (retribuzione e contributi); resta a carico dell'azienda il CONTRIBUTO ADDIZIONALE
    // (9%, 6% se nessuna CIG da 24 mesi; 12% e 15% oltre 52 e 104 settimane) sulla retribuzione globale (con ratei di 13a) delle ore non lavorate.
    // Risparmio mensile = lavoratori/20 x % ore x (costo mensile - addizionale% x retribuzione globale mensile).
    var retribGlobale = D.cf.ce2026.integrazioni._calcolo.stipendi_12_mesi / 12 * 13 / 12;
    // CIG: ore TOTALI di CIG di ciascun mese, tutti i lavoratori insieme (ott-dic 2026 un valore valido per i tre mesi; da gennaio 2027 un valore per ogni mese); 20 lavoratori; 173,33 ore = mese a tempo pieno (40 ore x 52 / 12)
    var trim = function (ym) { if (ym >= '2027-01') return 'm_' + ym.replace('-', '_'); return (ym >= '2026-10') ? 'o_26q4' : null; }; // R315: da gennaio 2027 un parametro per ogni mese (cig_m_AAAA_MM); ott-dic 2026 resta un valore al mese (cig_o_26q4)
    // due dimissioni senza sostituto (Alex 05/10, R164): uno cessato il 31/05/2026 (3.807 euro/mese = 4.570 x 5/6, già fuori dal costo di giugno-agosto reale) e uno da metà ottobre
    // (2.709 euro/mese = costo medio gen-giu; a ottobre metà). Costi dal prospetto costo orario gen-ago 2026 senza TFR e 13ª. DA RIVEDERE col bilancio al 30/09
    var dimessi = function (ym) { return (ym >= '2026-09' ? 3807 : 0) + (ym === '2026-10' ? 1355 : (ym > '2026-10' ? 2709 : 0)); };
    // ora di CIG (R165): ogni ora non lavorata risparmia il costo reale di un'ora lavorata (retribuzione + contributi + INAIL: 19,14 euro, prospetto costo orario gen-lug 2026,
    // 363.139 euro / 18.969 ore ordinarie) meno il contributo addizionale (9% della retribuzione globale oraria media); prima 15,09 euro/ora (costo mensile / ore teoriche)
    var oreCig = function (ym) { var q = trim(ym); return q ? Math.min(P['cig_' + q] || 0, 20 * 173.33) : 0; };
    var f28 = Math.max(0, 19 - P.persone_in_meno_28) / 19, pm28 = (P.pers_mese - 6516) * f28; // 2028 (R174-R175): senza CIG e con N persone in meno
    var cigRisp = P.cig_costo_ora - P.cig_addizionale_pct / 100 * retribGlobale / (20 * 173.33); // risparmio per ora di CIG
    var persM = function (ym) { if (ym >= '2028-01') return pm28 - oreCig(ym) * cigRisp; /* R212: CIG 2028 (partenza 0) */ return P.pers_mese - dimessi(ym) - oreCig(ym) * cigRisp; };
    // CIG anticipata dall'azienda in busta (voce "Anticipo CIG INPS", come nelle buste di aprile 2020) e recuperata il mese dopo con il conguaglio
    // sui contributi INPS: uscita nel mese e incasso il mese dopo, non è costo (credito verso l'INPS). Importo orario = minore tra 80% della paga
    // oraria media e massimale mensile INPS 2026 (circ. INPS 4/2026: 1.423,69 € lordi) / 176 ore (come in busta: 939,89 / 176 = 5,34 nel 2020); massimale 2027 = quello 2026 (non ancora noto)
    var cigAnt = function (ym) { var q = trim(ym); return q ? Math.min(P['cig_' + q] || 0, 20 * 173.33) * Math.min(0.80 * retribGlobale / (20 * 173.33), 1423.69 / 176) : 0; };
    var sumSD = 0, sum27 = 0;
    (D.mesi['10'] ? ['2026-11', '2026-12'] : ['2026-10', '2026-11', '2026-12']).forEach(function (ym) { sumSD += persM(ym); }); // R256: ottobre reale (dati.mesi['10']) come settembre; R199: settembre = bilancio 30/09 (dati.mesi['9']), si proiettano solo ott-dic
    ['2027-01', '2027-02', '2027-03', '2027-04', '2027-05', '2027-06', '2027-07', '2027-08', '2027-09', '2027-10', '2027-11', '2027-12'].forEach(function (ym) { sum27 += persM(ym); });
    var RT = { mat: 0, mat27: 0, sub: P.pct_lavorazioni / 100, prov: P.pct_provvigioni / 100, prov27: P.pct_provvigioni27 / 100 };
    var fvK = P.fv_produzione_pct / 100;
    var mesiNC = { '2026-09': 'Settembre', '2026-10': 'Ottobre', '2026-11': 'Novembre', '2026-12': 'Dicembre' };
    // ricavi mensili
    var W = {}; Object.keys(C.ricavi_2026_mensili).forEach(function (k) { W[k] = C.ricavi_2026_mensili[k]; });
    Object.keys(C.ricavi).forEach(function (k) { W[k] = C.ricavi[k]; });
    var ord27 = {}; Object.keys(C.ordini_2027).forEach(function (k) { ord27[NOMI_MESI_ORD[k] || k] = C.ordini_2027[k]; });
    var sumOrd = 0; Object.keys(ord27).forEach(function (k) { sumOrd += ord27[k]; });
    var sumW = 0; for (var m1 = 1; m1 <= 12; m1++) sumW += W['2026-' + (m1 < 10 ? '0' : '') + m1];
    var rev27 = P.ricavi27_k * 1000, REV = {}, REV27SH = {};
    YM.forEach(function (ym) {
      if (ym < '2027-01') {
        var nc = (C.non_confermato[mesiNC[ym]] || 0) * (1 - P.quota_non_confermato / 100);
        REV[ym] = (C.ricavi[ym] || 0) - nc;
      } else if (ym >= '2028-01') REV[ym] = P.ricavi28_k * 1000 * W['2026-' + ym.slice(5)] / sumW; // 2028 (R175): ricavi del campo, ripartiti sulla stagionalità del 2026, senza ordini noti
      else { var sh = rev27 * W['2026-' + ym.slice(5)] / sumW, o = ord27[ym] || 0; REV[ym] = Math.max(o, sh); REV27SH[ym] = [o, sh]; } // R325: ordini noti = minimo del mese; sopra gli ordini il mese vale la sua quota stagionale del campo ricavi 2027
    });
    // R325 (Alex 10/12): i mesi in cui gli ordini noti superano la quota restano agli ordini; gli altri mesi si riscalano in proporzione cosi' il totale 2027 resta quello del campo ricavi
    var bind27 = 0, free27 = 0, M27 = Object.keys(REV27SH);
    M27.forEach(function (k) { if (REV27SH[k][0] >= REV27SH[k][1]) bind27 += REV27SH[k][0]; else free27 += REV27SH[k][1]; });
    var sc27 = free27 > 0 ? Math.max(0, (rev27 - bind27) / free27) : 1;
    M27.forEach(function (k) { if (REV27SH[k][0] < REV27SH[k][1]) REV[k] = Math.max(REV27SH[k][0], REV27SH[k][1] * sc27); });
    var QS = function (ym) { return C.quota_iva_vendite[ym] !== undefined ? C.quota_iva_vendite[ym] : QD; };
    // Materie: consumo gen-giu = acquisti + rimanenze iniziali - giacenza al 30/06 (valore finale di Alex) = rapporto consumo/ricavi;
    // lug-dic e 2027: ACQUISTI in proporzione ai ricavi con quel rapporto; la giacenza finale (31/12) e un valore scelto da Alex:
    // consumo = acquisti + iniziali - finali, quindi ogni euro di giacenza finale in piu e un euro di risultato in piu.
    var Hh = D.h1;
    var X10 = D.mesi['10'] || { materie: 0, ricavi_operativi: 0 }; // R256: ottobre reale (bilancio 31/10)
    var rCons = (Hh.materie + D.mesi['7'].materie + D.mesi['8'].materie + D.mesi['9'].materie + X10.materie + C.ce2026.esistenze_iniziali - P.giacenza_30_06) / (Hh.ricavi_operativi + D.mesi['7'].ricavi_operativi + D.mesi['8'].ricavi_operativi + D.mesi['9'].ricavi_operativi + X10.ricavi_operativi); // R199: 9 mesi del bilancio 30/09, giacenza = stima Alex
    RT.mat = rCons; RT.mat27 = rCons;
    var purch = {}; YM.forEach(function (ym) { purch[ym] = (REV[ym] || 0) * ((ym >= '2027-01' ? RT.mat27 : RT.mat) + RT.sub) - (ym >= '2027-01' ? P.lav_interno_annuo / 12 : 0); });
    purch['2026-09'] = D.mesi['9'].materie + D.mesi['9'].lavorazioni_terzi; // R200: acquisti di settembre REALI dal bilancio 30/09 (materie + lavorazioni), non proiettati
    var fvSave = function (ym) { return ym < '2026-11' ? 0 : FV_RISPARMIO[+ym.slice(5) - 1] * fvK; };
    var fvRid = function (ym) { return ym < '2026-11' ? 0 : FV_RID[+ym.slice(5) - 1] * fvK; };
    // IVA
    var ivaDeb = {}, ivaCrd = {};
    YM.forEach(function (ym, i) {
      if (i < FROM) return;
      ivaDeb[ym] = (REV[ym] || 0) * QS(ym) * IR;
      var en = P.energia_mese - fvSave(ym);
      ivaCrd[ym] = (purch[ym] || 0) * (1 - PL) * IR + en * IE + (P.altri_ricorrenti_mese + P.costi_irregolari_mese + (P.pubblicita_2027[ym] || 0)) * IR + (ym >= P.fv_canone_da ? P.fv_canone * IR : 0);
    });
    var ivaBal = 0, ivaPay = {}, credDic = 0; // R258: ERARIO C/IVA = CREDITO (saldo dare nei mastrini, colonna attivita' del bilancio): 23.196,87 al 30/09, 28.164,62 al 31/10 (ottobre reale); nessun versamento a ottobre. R199 lo aveva letto come debito
    YM.forEach(function (ym, i) {
      if (i < FROM) return;
      if (ym <= '2026-10') { ivaBal = ym === '2026-10' ? -28164.62 : 0; return; }
      ivaBal += ivaDeb[ym] - ivaCrd[ym];
      if (ym === '2026-12') credDic = Math.max(0, -ivaBal);
      var nx = YM[i + 1]; if (nx && ivaBal > 0) { ivaPay[nx] = ivaBal; ivaBal = 0; }
    });
    var sumRoy = function (a, b, c) { return 0.015 * ((REV[a] || 0) + (REV[b] || 0) + (REV[c] || 0)); };
    var ROY = {
      '2026-10': 0.015 * (D.mesi['7'].ricavi_operativi + D.mesi['8'].ricavi_operativi + (REV['2026-09'] || 0)),
      '2027-01': sumRoy('2026-10', '2026-11', '2026-12'), '2027-04': sumRoy('2027-01', '2027-02', '2027-03'),
      '2027-07': sumRoy('2027-04', '2027-05', '2027-06'), '2027-10': sumRoy('2027-07', '2027-08', '2027-09'),
      '2028-01': sumRoy('2027-10', '2027-11', '2027-12'), '2028-04': sumRoy('2028-01', '2028-02', '2028-03'),
      '2028-07': sumRoy('2028-04', '2028-05', '2028-06'), '2028-10': sumRoy('2028-07', '2028-08', '2028-09')
    };
    var INAIL = ['2026-10', '2026-11', '2026-12', '2027-01', '2027-02', '2027-03', '2027-04'];
    // CE 2026: gen-ago reale, set-dic da regole (variabile in proporzione ai ricavi, fisso per mese); imposte automatiche
    var E = C.ce2026, H = D.h1, M7 = D.mesi['7'], M8 = D.mesi['8'], M9 = D.mesi['9'], M10 = D.mesi['10'] || null, m10 = function (k) { return M10 ? (M10[k] || 0) : 0; };
    var ric26 = H.ricavi_operativi + M7.ricavi_operativi + M8.ricavi_operativi, ricSD = 0; YM.slice(8, 12).forEach(function (ym) { if (ym === '2026-10' && M10) { ric26 += M10.ricavi_operativi; return; } ric26 += REV[ym]; if (ym > (M10 ? '2026-10' : '2026-09')) ricSD += REV[ym]; }); // gen-giu = ricavi reali della bozza (vendite + stampi + diversi), non la somma dei mesi di consegna
    var gsum = function (k) { return H[k] + M7[k] + M8[k] + (M9[k] || 0) + m10(k); };
    var SD = M10 ? ['2026-11', '2026-12'] : ['2026-10', '2026-11', '2026-12'];
    var ce = { ricavi: ric26 };
    ce.rim_fin = P.rimanenze_finali_2026; ce.rim_in = E.esistenze_iniziali; ce.rimanenze = ce.rim_fin - ce.rim_in;
    var EC = E.esistenze_iniziali_categorie;
    // A2 (valore della produzione): prodotti finiti + semilavorati; B11 (costi): materie prime + imballi/consumo
    ce.a2_in = EC.prodotti_finiti + EC.semilavorati; ce.a2_fin = P.f26_pf + P.f26_sl;
    ce.b11_in = EC.materie_prime + EC.materiali_consumo_imballi; ce.b11_fin = P.f26_mp + P.f26_imb;
    ce.materie = gsum('materie') + ricSD * RT.mat; ce.lavorazioni = gsum('lavorazioni_terzi') + ricSD * RT.sub;
    ce.provvigioni = gsum('provvigioni') + ricSD * RT.prov; ce.royalties = 0.015 * ric26;
    ce.personale = gsum('personale') + sumSD + E.integrazioni.tfr_da_aggiungere + E.integrazioni.tredicesima_con_contributi + E.integrazioni.ferie_rateo_fine_2026 + P.ferie_saldo_2026;
    ce.affitti = gsum('affitti') + SD.length * P.affitti_mese;
    var enSD = 0, canSD = 0; SD.forEach(function (ym) { enSD += P.energia_mese - fvSave(ym); if (ym >= P.fv_canone_da) canSD += P.fv_canone; });
    ce.energia = gsum('energia') + enSD;
    ce.altri = gsum('altri_costi') + SD.length * (P.altri_ricorrenti_mese + P.costi_irregolari_mese) + canSD;
    var lm = function (k) { return M7[k] + M8[k]; }, ricLM = lm('ricavi_operativi'), ricS9 = REV['2026-09'] || 0, enS9 = M9.energia; // terza colonna = settembre (bilancio 30/09) + proiezione ott-dic (R199)
    ce.parti = {
      ricavi: [H.ricavi_operativi, ricLM, ricSD + ricS9 + m10('ricavi_operativi')], materie: [H.materie, lm('materie'), M9.materie + m10('materie') + ricSD * RT.mat], lavorazioni: [H.lavorazioni_terzi, lm('lavorazioni_terzi'), M9.lavorazioni_terzi + m10('lavorazioni_terzi') + ricSD * RT.sub],
      provvigioni: [H.provvigioni, lm('provvigioni'), M9.provvigioni + m10('provvigioni') + ricSD * RT.prov], royalties: [0.015 * H.ricavi_operativi, 0.015 * ricLM, 0.015 * (ricSD + ricS9 + m10('ricavi_operativi'))],
      personale: [H.personale, lm('personale'), M9.personale + m10('personale') + sumSD], affitti: [H.affitti, lm('affitti'), M9.affitti + m10('affitti') + SD.length * P.affitti_mese], energia: [H.energia, lm('energia'), enS9 + m10('energia') + enSD],
      altri: [H.altri_costi, lm('altri_costi'), M9.altri_costi + m10('altri_costi') + SD.length * (P.altri_ricorrenti_mese + P.costi_irregolari_mese) + canSD]
    };
    ce.tfr13 = E.integrazioni.tfr_da_aggiungere + E.integrazioni.tredicesima_con_contributi; ce.ferie = E.integrazioni.ferie_rateo_fine_2026; ce.ferie_saldo = P.ferie_saldo_2026;
    ce.consumo_materie = ce.materie + ce.rim_in - ce.rim_fin; ce.consumo_pct_gen_giu = rCons; ce.acquisti_pct_setdic = RT.mat;
    ce.ammortamenti = P.ammortamenti_2026;
    ce.operativo = ce.ricavi + ce.rimanenze - ce.materie - ce.lavorazioni - ce.provvigioni - ce.royalties - ce.personale - ce.affitti - ce.energia - ce.altri - ce.ammortamenti;
    ce.int_passivi = E.interessi_passivi_gen_ago + E.interessi_passivi_set_dic_piani;
    ce.int_attivi = E.interessi_attivi_gen_ago + E.ricavi_titoli_gen_giu + 1900 * 2 + 5950.68;
    ce.ante_tfm = ce.operativo - ce.int_passivi + ce.int_attivi;
    ce.tfm = Math.max(0, 0.20 * ce.ante_tfm);
    ce.ante_imposte = ce.ante_tfm - ce.tfm;
    ce.imponibile_ires = ce.ante_imposte + P.var_ires; ce.ires = Math.max(0, 0.24 * ce.imponibile_ires);
    ce.imponibile_irap = ce.operativo + P.add_irap; ce.irap = Math.max(0, 0.039 * ce.imponibile_irap);
    ce.imposte = ce.ires + ce.irap; ce.utile = ce.ante_imposte - ce.imposte;
    // CE 2027: tutto da previsione con le stesse regole (ricavi dei parametri, variabili in %, fissi per mese, CIG 2027, fotovoltaico a regime)
    var Y27 = YM.slice(12, 24), ric27 = 0, en27 = 0, can27 = 0;
    Y27.forEach(function (ym) { ric27 += REV[ym]; en27 += P.energia_mese - fvSave(ym); if (ym >= P.fv_canone_da) can27 += P.fv_canone; });
    var scala = sum27 / (12 * P.pers_mese), // TFR e 13ª 2027 in proporzione al costo del personale del 2027 rispetto a un anno senza CIG (la CIG 2026 non li cambia)
         c7 = { ricavi: ric27 };
    c7.rim_fin = P.rimanenze_finali_2027; c7.rim_in = P.rimanenze_finali_2026; c7.rimanenze = c7.rim_fin - c7.rim_in;
    c7.a2_in = P.f26_pf + P.f26_sl; c7.a2_fin = P.f27_pf + P.f27_sl; c7.b11_in = P.f26_mp + P.f26_imb; c7.b11_fin = P.f27_mp + P.f27_imb;
    c7.materie = ric27 * RT.mat27; c7.lavorazioni = ric27 * RT.sub - P.lav_interno_annuo; c7.provvigioni = ric27 * RT.prov27; c7.royalties = 0.015 * ric27;
    c7.personale = sum27 + (E.integrazioni.tfr_da_aggiungere + E.integrazioni.tredicesima_con_contributi) * scala;
    c7.affitti = 12 * P.affitti_mese; c7.energia = en27; c7.altri = 12 * (P.altri_ricorrenti_mese + P.costi_irregolari_mese) + (P.pubblicita_2027['2027-01'] + P.pubblicita_2027['2027-04']) + can27;
    c7.consumo_materie = c7.materie + c7.rim_in - c7.rim_fin; c7.acquisti_pct = RT.mat27;
    c7.ammortamenti = P.ammortamenti_2027;
    c7.operativo = c7.ricavi + c7.rimanenze - c7.materie - c7.lavorazioni - c7.provvigioni - c7.royalties - c7.personale - c7.affitti - c7.energia - c7.altri - c7.ammortamenti;
    c7.int_passivi = E.interessi_passivi_2027_piani; c7.int_attivi = 1900 * 4 + 5950.68 * 2;
    c7.ante_tfm = c7.operativo - c7.int_passivi + c7.int_attivi; c7.tfm = Math.max(0, 0.20 * c7.ante_tfm); c7.ante_imposte = c7.ante_tfm - c7.tfm;
    c7.imponibile_ires = c7.ante_imposte + P.var_ires_27; c7.ires = Math.max(0, 0.24 * c7.imponibile_ires);
    c7.imponibile_irap = c7.operativo + P.add_irap_27; c7.irap = Math.max(0, 0.039 * c7.imponibile_irap);
    c7.imposte = c7.ires + c7.irap; c7.utile = c7.ante_imposte - c7.imposte;
    // CE 2028 (R174): stessa base del 2027 (stesse regole, stesse percentuali), SENZA CIG e con N persone in meno (campo `persone_in_meno_28`):
    // personale = costo mensile attuale (dopo le due dimissioni) x (organico - N) / organico; TFR e 13ª in proporzione; ricavi = campo `ricavi28_k`;
    // energia, affitti, altri costi e pubblicità come 2027; interessi passivi = STIMA (debito residuo 31/12/2027 che si estingue nel 2028 al tasso medio 2027)
    var ric28 = P.ricavi28_k * 1000,
        c8 = { ricavi: ric28 };
    c8.rim_fin = P.rimanenze_finali_2027; c8.rim_in = P.rimanenze_finali_2027; c8.rimanenze = 0;
    c8.a2_in = P.f27_pf + P.f27_sl; c8.a2_fin = P.f27_pf + P.f27_sl; c8.b11_in = P.f27_mp + P.f27_imb; c8.b11_fin = P.f27_mp + P.f27_imb;
    c8.materie = ric28 * RT.mat27; c8.lavorazioni = ric28 * RT.sub - P.lav_interno_annuo; c8.provvigioni = ric28 * RT.prov27; c8.royalties = 0.015 * ric28;
    c8.personale = 12 * pm28 - ['2028-01','2028-02','2028-03','2028-04','2028-05','2028-06','2028-07','2028-08','2028-09','2028-10','2028-11','2028-12'].reduce(function (a, ym) { return a + oreCig(ym) * cigRisp; }, 0) + (E.integrazioni.tfr_da_aggiungere + E.integrazioni.tredicesima_con_contributi) * pm28 / P.pers_mese;
    c8.affitti = c7.affitti; c8.energia = c7.energia; c8.altri = c7.altri;
    c8.consumo_materie = c8.materie + c8.rim_in - c8.rim_fin; c8.acquisti_pct = RT.mat27;
    c8.ammortamenti = P.ammortamenti_2028;
    c8.operativo = c8.ricavi + c8.rimanenze - c8.materie - c8.lavorazioni - c8.provvigioni - c8.royalties - c8.personale - c8.affitti - c8.energia - c8.altri - c8.ammortamenti;
    c8.int_passivi = E.interessi_passivi_2028_piani; c8.int_attivi = c7.int_attivi;
    c8.ante_tfm = c8.operativo - c8.int_passivi + c8.int_attivi; c8.tfm = Math.max(0, 0.20 * c8.ante_tfm); c8.ante_imposte = c8.ante_tfm - c8.tfm;
    c8.imponibile_ires = c8.ante_imposte + P.var_ires_27; c8.ires = Math.max(0, 0.24 * c8.imponibile_ires);
    c8.imponibile_irap = c8.operativo + P.add_irap_27; c8.irap = Math.max(0, 0.039 * c8.imponibile_irap);
    c8.imposte = c8.ires + c8.irap; c8.utile = c8.ante_imposte - c8.imposte;
    var OUT = YM.slice(YM.indexOf('2026-10')), rows = {}, cassa = C.cassa_30_09;
    var p1 = P.acconto_prima_rata_pct / 100, base26 = 116024 /* acconti 2026 = 2 x (IRES 47.027,50 + IRAP 10.984,50), mail Luca Rizzi 05/10 (R162): DA RIVEDERE col bilancio al 30/09 */, t26 = P.imposte_2026 > 0 ? P.imposte_2026 : ce.imposte;
    var cred = Math.max(0, base26 - t26), giu27 = t26 * p1 + (t26 - base26 > 0 ? t26 - base26 : -Math.min(cred, t26 * p1)), res = Math.max(0, cred - t26 * p1);
    // imposte 2028 (R175): acconti 2028 = 100% imposte 2027, saldo 2027 = imposte 2027 - acconti 2027 (che sono le imposte 2026), stessa regola del 2027
    var t27 = c7.imposte, cred27 = Math.max(0, t26 - t27), giu28 = t27 * p1 + (t27 - t26 > 0 ? t27 - t26 : -Math.min(cred27, t27 * p1)), res27 = Math.max(0, cred27 - t27 * p1);
    // 2027 cliente per cliente: ordini esistenti (per mesi di ritardo del loro cliente) + resto del mese con la quota 2026 per cliente (Terra Verde unita a Enextras)
    var rigaRec = function (ymr) {
      if (ymr >= '2027-01' && C.rec_quota_2027 && REV[ymr] > 0) {
        var o = (C.rec_ordini_2027 || {})[ymr] || [0, 0, 0, 0, 0, 0, 0], ot = o.reduce(function (a, b) { return a + b; }, 0), sc = ot > REV[ymr] ? REV[ymr] / ot : 1, rest = Math.max(0, REV[ymr] - ot * sc);
        return o.map(function (x, k) { return (x * sc + rest * C.rec_quota_2027[k]) / REV[ymr]; });
      }
      return C.rec_matrix[ymr] || C.rec_matrix['default'];
    };
    OUT.forEach(function (ym, i) {
      var L = {}, ix = YM.indexOf(ym), prev = YM[ix - 1], is27 = ym >= '2027-01';
      L.apertiCli = C.aperti_clienti[ym] || 0;
      var nu = 0; for (var j = FROM; j <= ix; j++) { var ymr = YM[j], k = ix - j, row = rigaRec(ymr); if (k <= 6) nu += (row[k] || 0) * (REV[ymr] || 0) * (1 + QS(ymr) * IR); }
      L.nuoviCli = nu;
      L.rid = i >= 2 ? fvRid(YM[ix - 2]) : 0;
      L.ivaRel = ym === '2027-04' ? credDic : 0;
      L.prov = (['2026-12', '2027-06', '2027-12', '2028-06', '2028-12'].indexOf(ym) >= 0 ? 5950.68 : 0) + (['2026-12', '2027-03', '2027-06', '2027-09', '2027-12', '2028-03', '2028-06', '2028-09', '2028-12'].indexOf(ym) >= 0 ? 1900 : 0);
      L.apertiFor = C.aperti_fornitori[ym] || 0;
      var nf = 0; for (var j2 = FROM; j2 <= ix; j2++) { var pm = YM[j2], k2 = ix - j2; if (k2 > 6) continue; var base = purch[pm] - (pm === '2026-09' ? C.acquisti_settembre_registrati : 0); nf += (((C.pay_matrix_ym && C.pay_matrix_ym[pm]) || C.pay_matrix[+pm.slice(5)] || [])[k2] || 0) * Math.max(0, base) * (1 + (1 - PL) * IR); }
      L.nuoviFor = nf;
      L.personale = persM(ym) + (ym === '2026-12' || ym === '2027-12' ? 35000 : 0) + (ym === '2028-12' ? 35000 * pm28 / P.pers_mese : 0) + (ym === '2027-01' ? 17200 : 0);
      L.affitti = P.affitti_mese;
      L.energia = (P.energia_mese - fvSave(prev)) * (1 + IE);
      L.altri = (P.altri_ricorrenti_mese + (P.pubblicita_2027[ym] || 0)) * (1 + IR);
      L.irreg = P.costi_irregolari_mese * (1 + IR);
      L.provvigioni = (REV[prev] || 0) * (ym >= '2027-01' ? RT.prov27 : RT.prov);
      L.royalties = ROY[ym] || 0;
      L.canone = ym >= P.fv_canone_da ? P.fv_canone * (1 + IR) : 0;
      L.finanz = C.finanziamenti_mensili[ym] || 0;
      L.rateAcconti = ym === '2026-10' ? 10606.70 : 0;
      L.accontiBase = ym === '2026-11' ? 58012 : (ym === '2027-06' ? giu27 : (ym === '2027-11' ? Math.max(0, t26 * (1 - p1) - res) : (ym === '2028-06' ? giu28 : (ym === '2028-11' ? Math.max(0, t27 * (1 - p1) - res27) : 0))));
      L.accertamenti = ['2026-12', '2027-03', '2027-06', '2027-09'].indexOf(ym) >= 0 ? 9462.94 : 0;
      L.inail = INAIL.indexOf(ym) >= 0 ? 1873.98 : 0;
      L.iva = ivaPay[ym] || 0;
      L.dividendo = ym === '2027-05' ? Math.max(0, ce.utile) * P.dividendo_2026_pct * (1 - P.dividendo_ritenuta_pct / 100) : 0;
      L.impDividendo = ym === '2027-06' ? Math.max(0, ce.utile) * P.dividendo_2026_pct * P.dividendo_ritenuta_pct / 100 : 0;
      L.cigAnticipo = cigAnt(ym); L.cigRimborso = prev >= '2026-10' ? cigAnt(prev) : 0;
      L.entrate = L.apertiCli + L.nuoviCli + L.rid + L.ivaRel + L.prov + L.cigRimborso;
      L.uscite = L.apertiFor + L.nuoviFor + L.personale + L.cigAnticipo + L.affitti + L.energia + L.altri + L.irreg + L.provvigioni + L.royalties + L.canone + L.finanz + L.rateAcconti + L.accontiBase + L.accertamenti + L.inail + L.iva + L.dividendo + L.impDividendo;
      L.netto = L.entrate - L.uscite; L.apertura = cassa; L.rettifica = 0;
      if (ym === '2026-10' && C.cassa_31_10) L.rettifica = C.cassa_31_10 - (cassa + L.netto); // R265: cassa reale al 31/10 (bilancio): rettifica = reale meno calcolo
      L.netto += L.rettifica; cassa += L.netto; L.chiusura = cassa;
      L.ricavi = REV[ym] || 0;
      rows[ym] = L;
    });
    var tot = function (anno, k) { var x = 0; OUT.forEach(function (ym) { if (ym.slice(0, 4) === anno) x += rows[ym][k]; }); return x; };
    var minC = Infinity, minM = '';
    OUT.forEach(function (ym) { if (ym <= '2027-12' && rows[ym].chiusura < minC) { minC = rows[ym].chiusura; minM = ym; } });
    return {
      mesi: OUT, righe: rows, ricavi: REV, ce: ce, ce27: c7, ce28: c8,
      riepilogo: {
        ord27_tot: sumOrd, ric27: rev27, /* R219: ordini noti 2027 e obiettivo, per la segnalazione SFORATO (nessun effetto sui calcoli) */
        cassa_2026: rows['2026-12'].chiusura, cassa_2027: rows['2027-12'].chiusura, cassa_2028: rows['2028-12'].chiusura, minimo: minC, mese_minimo: minM,
        entrate_2026: tot('2026', 'entrate'), uscite_2026: tot('2026', 'uscite'), entrate_2027: tot('2027', 'entrate'), uscite_2027: tot('2027', 'uscite'),
        imposte_2026: t26, utile_2026: ce.utile, utile_2027: c7.utile, utile_2028: c8.utile, netto_2026: tot('2026', 'netto'), netto_2027: tot('2027', 'netto'), entrate_2028: tot('2028', 'entrate'), uscite_2028: tot('2028', 'uscite'), netto_2028: tot('2028', 'netto')
      }
    };
  }
  // Indici economico-finanziari come li guardano le banche (stesse formule e soglie della vecchia app). Solo dati del modello e dei piani di ammortamento.
  function indici(D, r) {
    var B = D.indici_base, out = [];
    var an = [
      { y: 2026, ce: r.ce, cassa: r.riepilogo.cassa_2026, deb: B.debito_31_12_2026, rate: B.rate_2026 },
      { y: 2027, ce: r.ce27, cassa: r.riepilogo.cassa_2027, deb: B.debito_31_12_2027, rate: B.rate_2027 },
      { y: 2028, ce: r.ce28, cassa: r.riepilogo.cassa_2028, deb: B.debito_31_12_2028, rate: B.rate_2028 }
    ];
    var pn = B.pn_apertura_2026;
    an.forEach(function (a) {
      var c = a.ce; pn += c.utile; a.pn = pn;
      a.ebitda = c.operativo + c.ammortamenti; a.pfn = a.deb - a.cassa;
      a.v = {
        dscr: a.ebitda / a.rate, pfn_ebitda: a.pfn / a.ebitda, copertura: c.operativo / c.int_passivi,
        ebitda_m: a.ebitda / c.ricavi * 100, debt_equity: a.deb / pn, utile_m: c.utile / c.ricavi * 100, roe: c.utile / pn * 100
      };
    });
    return an;
  }
  // Rating bancario (stessa scala e stessi punteggi della vecchia app). 2024-2025 da bilanci; 2026-2028 con STIME (totale attivo, liquidità, circolante).
  function rating(D, r) {
    var B = D.indici_base, S = B.rating_stime, TA = B.totale_attivo_30_06_2026 / 1000;
    var sc = function (v, t) { for (var i = 0; i < t.length; i++) if (v <= t[i][0]) return t[i][1]; return t[t.length - 1][1]; };
    var punteggio = function (a) { var s = [sc(a[0], [[0, 1], [1, 2], [2, 3], [3.5, 4], [99, 5]]), sc(a[1], [[0.3, 1], [0.7, 2], [1.2, 3], [2, 4], [99, 5]]), sc(a[2], [[3, 5], [5, 4], [8, 3], [15, 2], [99, 1]]), sc(a[3], [[1, 5], [1.5, 4], [2, 3], [3, 2], [99, 1]]), sc(a[4], [[10, 5], [13, 4], [18, 3], [25, 2], [99, 1]]), sc(a[5], [[5, 5], [8, 4], [12, 3], [20, 2], [99, 1]]), sc(a[6], [[2, 5], [4, 4], [7, 3], [12, 2], [99, 1]]), sc(a[7], [[3, 5], [5, 4], [9, 3], [15, 2], [99, 1]]), sc(a[8], [[0.1, 5], [0.2, 4], [0.3, 3], [0.5, 2], [99, 1]])]; return s.reduce(function (x, y) { return x + y; }, 0) / s.length; };
    var classe = function (x) { return x <= 1.5 ? { c: 'C2', s: 'A / BBB+', col: '#0891b2', d: 'Rischio basso' } : x <= 2.0 ? { c: 'C3', s: 'A / BBB+', col: '#0891b2', d: 'Rischio contenuto' } : x <= 2.8 ? { c: 'C4', s: 'BBB / BB+', col: '#16a34a', d: 'Rischio moderato' } : x <= 3.5 ? { c: 'C5', s: 'BB', col: '#d97706', d: 'Rischio medio' } : { c: 'C6+', s: 'B', col: '#dc2626', d: 'Rischio elevato' }; };
    var out = [{ anno: '2024', nota: 'bilancio definitivo', p: punteggio(B.rating_storico['2024']) }, { anno: '2025', nota: 'bilancio definitivo', p: punteggio(B.rating_storico['2025']) }];
    indici(D, r).forEach(function (a) {
      var k = a.deb / 1000, cs = a.cassa / 1000, v = a.v;
      out.push({ anno: String(a.y), nota: 'proiezione con stime', p: punteggio([v.pfn_ebitda, v.debt_equity, v.copertura, (cs + k) / Math.max(1, k + S.liquidita_debiti_extra_k), v.ebitda_m, v.roe, a.ce.operativo / 1000 / TA * 100, v.utile_m, S['circolante_su_attivo_' + a.y]]) });
    });
    out.forEach(function (o) { o.k = classe(o.p); });
    return out;
  }
  function cigMensili(anno, q) { var o = {}; for (var m = 1; m <= 12; m++) o['cig_m_' + anno + '_' + (m < 10 ? '0' : '') + m] = q[Math.floor((m - 1) / 3)]; return o; } // per test e strumenti: stessi valori in ogni mese del trimestre
  root.Motore = { cigMensili: cigMensili, calcola: calcola, indici: indici, rating: rating, parametriDefault: parametriDefault, MESI: MESI };
  if (typeof module !== 'undefined') module.exports = root.Motore;
})(typeof window !== 'undefined' ? window : this);
