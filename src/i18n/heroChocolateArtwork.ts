import type { Lang } from "./types";
import lvArtwork from "@/assets/hero-chocolate-printing.webp.asset.json";
import enArtwork from "@/assets/hero-chocolate-printing-en.webp.asset.json";
import ruArtwork from "@/assets/hero-chocolate-printing-ru.webp.asset.json";
import etArtwork from "@/assets/hero-chocolate-printing-et.webp.asset.json";
import ltArtwork from "@/assets/hero-chocolate-printing-lt.webp.asset.json";
import svArtwork from "@/assets/hero-chocolate-printing-sv.webp.asset.json";
import noArtwork from "@/assets/hero-chocolate-printing-no.webp.asset.json";
import fiArtwork from "@/assets/hero-chocolate-printing-fi.webp.asset.json";
import daArtwork from "@/assets/hero-chocolate-printing-da.webp.asset.json";
import deArtwork from "@/assets/hero-chocolate-printing-de.webp.asset.json";
import frArtwork from "@/assets/hero-chocolate-printing-fr.webp.asset.json";
import itArtwork from "@/assets/hero-chocolate-printing-it.webp.asset.json";
import esArtwork from "@/assets/hero-chocolate-printing-es.webp.asset.json";
import arArtwork from "@/assets/hero-chocolate-printing-ar.webp.asset.json";
import nlArtwork from "@/assets/hero-chocolate-printing-nl.webp.asset.json";
import plArtwork from "@/assets/hero-chocolate-printing-pl.webp.asset.json";
import csArtwork from "@/assets/hero-chocolate-printing-cs.webp.asset.json";
import ptArtwork from "@/assets/hero-chocolate-printing-pt.webp.asset.json";
import elArtwork from "@/assets/hero-chocolate-printing-el.webp.asset.json";
import trArtwork from "@/assets/hero-chocolate-printing-tr.webp.asset.json";
import huArtwork from "@/assets/hero-chocolate-printing-hu.webp.asset.json";
import roArtwork from "@/assets/hero-chocolate-printing-ro.webp.asset.json";
import bgArtwork from "@/assets/hero-chocolate-printing-bg.webp.asset.json";
import hrArtwork from "@/assets/hero-chocolate-printing-hr.webp.asset.json";
import skArtwork from "@/assets/hero-chocolate-printing-sk.webp.asset.json";
import slArtwork from "@/assets/hero-chocolate-printing-sl.webp.asset.json";
import ukArtwork from "@/assets/hero-chocolate-printing-uk.webp.asset.json";
import srArtwork from "@/assets/hero-chocolate-printing-sr.webp.asset.json";
import mkArtwork from "@/assets/hero-chocolate-printing-mk.webp.asset.json";
import sqArtwork from "@/assets/hero-chocolate-printing-sq.webp.asset.json";
import isArtwork from "@/assets/hero-chocolate-printing-is.webp.asset.json";
import zhArtwork from "@/assets/hero-chocolate-printing-zh.webp.asset.json";
import jaArtwork from "@/assets/hero-chocolate-printing-ja.webp.asset.json";
import koArtwork from "@/assets/hero-chocolate-printing-ko.webp.asset.json";
import hiArtwork from "@/assets/hero-chocolate-printing-hi.webp.asset.json";
import bnArtwork from "@/assets/hero-chocolate-printing-bn.webp.asset.json";
import urArtwork from "@/assets/hero-chocolate-printing-ur.webp.asset.json";
import faArtwork from "@/assets/hero-chocolate-printing-fa.webp.asset.json";
import heArtwork from "@/assets/hero-chocolate-printing-he.webp.asset.json";
import thArtwork from "@/assets/hero-chocolate-printing-th.webp.asset.json";
import viArtwork from "@/assets/hero-chocolate-printing-vi.webp.asset.json";
import idArtwork from "@/assets/hero-chocolate-printing-id.webp.asset.json";
import msArtwork from "@/assets/hero-chocolate-printing-ms.webp.asset.json";
import tlArtwork from "@/assets/hero-chocolate-printing-tl.webp.asset.json";
import swArtwork from "@/assets/hero-chocolate-printing-sw.webp.asset.json";
import amArtwork from "@/assets/hero-chocolate-printing-am.webp.asset.json";
import kaArtwork from "@/assets/hero-chocolate-printing-ka.webp.asset.json";
import azArtwork from "@/assets/hero-chocolate-printing-az.webp.asset.json";
import kkArtwork from "@/assets/hero-chocolate-printing-kk.webp.asset.json";
import hyArtwork from "@/assets/hero-chocolate-printing-hy.webp.asset.json";
import beArtwork from "@/assets/hero-chocolate-printing-be.webp.asset.json";
import taArtwork from "@/assets/hero-chocolate-printing-ta.webp.asset.json";
import kmArtwork from "@/assets/hero-chocolate-printing-km.webp.asset.json";
import mnArtwork from "@/assets/hero-chocolate-printing-mn.webp.asset.json";

/** Approved native-language chocolate sculptures; only the active image is requested. */
export const heroChocolateArtwork: Record<Lang, { url: string; width: number; height: number }> = {
  lv: { url: lvArtwork.url, width: 1884, height: 320 },
  en: { url: enArtwork.url, width: 1884, height: 320 },
  ru: { url: ruArtwork.url, width: 2155, height: 282 },
  et: { url: etArtwork.url, width: 2113, height: 371 },
  lt: { url: ltArtwork.url, width: 2116, height: 419 },
  sv: { url: svArtwork.url, width: 2123, height: 414 },
  no: { url: noArtwork.url, width: 2053, height: 367 },
  fi: { url: fiArtwork.url, width: 2127, height: 414 },
  da: { url: daArtwork.url, width: 2087, height: 416 },
  de: { url: deArtwork.url, width: 2150, height: 297 },
  fr: { url: frArtwork.url, width: 2160, height: 310 },
  it: { url: itArtwork.url, width: 2142, height: 319 },
  es: { url: esArtwork.url, width: 2159, height: 323 },
  ar: { url: arArtwork.url, width: 2148, height: 397 },
  nl: { url: nlArtwork.url, width: 2090, height: 320 },
  pl: { url: plArtwork.url, width: 2135, height: 260 },
  cs: { url: csArtwork.url, width: 2111, height: 372 },
  pt: { url: ptArtwork.url, width: 2150, height: 299 },
  el: { url: elArtwork.url, width: 2130, height: 288 },
  tr: { url: trArtwork.url, width: 2160, height: 397 },
  hu: { url: huArtwork.url, width: 2160, height: 351 },
  ro: { url: roArtwork.url, width: 2157, height: 289 },
  bg: { url: bgArtwork.url, width: 2144, height: 299 },
  hr: { url: hrArtwork.url, width: 2144, height: 295 },
  sk: { url: skArtwork.url, width: 2140, height: 373 },
  sl: { url: slArtwork.url, width: 2091, height: 289 },
  uk: { url: ukArtwork.url, width: 2116, height: 328 },
  sr: { url: srArtwork.url, width: 2080, height: 363 },
  bs: { url: srArtwork.url, width: 2080, height: 363 },
  mk: { url: mkArtwork.url, width: 2140, height: 288 },
  sq: { url: sqArtwork.url, width: 2143, height: 307 },
  is: { url: isArtwork.url, width: 2147, height: 334 },
  zh: { url: zhArtwork.url, width: 1905, height: 426 },
  ja: { url: jaArtwork.url, width: 2150, height: 364 },
  ko: { url: koArtwork.url, width: 1972, height: 445 },
  hi: { url: hiArtwork.url, width: 2034, height: 393 },
  bn: { url: bnArtwork.url, width: 2120, height: 516 },
  ur: { url: urArtwork.url, width: 1982, height: 399 },
  fa: { url: faArtwork.url, width: 2150, height: 441 },
  he: { url: heArtwork.url, width: 2130, height: 382 },
  th: { url: thArtwork.url, width: 2153, height: 326 },
  vi: { url: viArtwork.url, width: 2032, height: 313 },
  id: { url: idArtwork.url, width: 2158, height: 333 },
  ms: { url: msArtwork.url, width: 2160, height: 344 },
  tl: { url: tlArtwork.url, width: 2157, height: 269 },
  sw: { url: swArtwork.url, width: 2160, height: 270 },
  am: { url: amArtwork.url, width: 2102, height: 287 },
  ka: { url: kaArtwork.url, width: 2140, height: 308 },
  az: { url: azArtwork.url, width: 2155, height: 311 },
  kk: { url: kkArtwork.url, width: 2136, height: 254 },
  hy: { url: hyArtwork.url, width: 2137, height: 229 },
  be: { url: beArtwork.url, width: 2144, height: 321 },
  ta: { url: taArtwork.url, width: 2153, height: 304 },
  km: { url: kmArtwork.url, width: 2084, height: 409 },
  mn: { url: mnArtwork.url, width: 2150, height: 282 },
};
