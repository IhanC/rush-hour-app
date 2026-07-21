import { useState, useCallback, useRef, useEffect } from "react";
import { Shuffle, Play, Square, RotateCcw } from "lucide-react";

// ---------- constants ----------
const SIZE = 6;
const EXIT_ROW = 2;
const CELL = 56;

// ---------- THEME ----------
// Everything visual lives here. Tweak these tokens (plus PALETTE below for car
// colors) to restyle the whole game without touching any game logic below.
const THEME = {
  bg: "#F2E9D4",       // page background — flat cream
  cream: "#f0e6d2",    // hero car body
  board: "#32292C",    // puzzle board background — dark
  selected: "#F3B255", // fill for the active/selected state of a toggle button
  border: "#3F292B",   // button border color
  gold: "#d9a441",     // accent (hero badge)
  rust: "#c1552c",     // accent (exit marker)
  maroon: "#8c3a2b",   // accent (taillights)
  sage: "#7a8c5a",     // success / solved state
  dark: "#2b2015",     // ink color — outlines, borders, primary text on cream
  glass: "#dfe4dc",    // car windshield color
  fontDisplay: "'Limelight', cursive",              // title only ("Rush Hour")
  fontButton: "'Montserrat', sans-serif",            // actual <button> labels
  fontBody: "'Montserrat', sans-serif",              // everything else: captions, labels, list text
};

const PALETTE = [
  "#C85856", "#E0864A", "#BF3B39",
  "#2C807E", "#B8C8C0", "#8AABA5",
  "#ABCA6B", "#3D8F54",
];
const LABELS = "BCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

const DIFFICULTIES = {
  easy: { label: "Easy", desc: "4-9 moves" },
  medium: { label: "Medium", desc: "10-16 moves" },
  hard: { label: "Hard", desc: "17-25 moves" },
  expert: { label: "Expert", desc: "26+ moves" },
};

// Pre-solved Rush Hour puzzle database.
// easy/medium/hard generated with Michael Fogleman's rush library (github.com/fogleman/rush),
// each verified solvable with exact optimal move count. expert boards are the wall-free
// hardest puzzles from his complete database (michaelfogleman.com/rush/).
// Format: [optimalMoves, boardString] where boardString is 36 chars row-major,
// o=empty, A=hero car, B-Z=other pieces.
const PUZZLE_DB = {
  easy: [
    [4, "BBBCCCDDoEooAAoEoooooEooFoooooFGGGHH"],
    [4, "BBBCDoEEoCDoAAoCDFGHoooFGHoooooooooo"],
    [4, "BBBooCDDEEECAAoooCoFooGGoFoHHHoFoooo"],
    [4, "BBoooCDDDEECAAFooCGoFoHHGooooooooooo"],
    [4, "BCCoDEBFFoDEAAooDEGoooooGooooooooHHH"],
    [4, "BCCooDBEEEoDAAoooDoFoGGGoFooHHoooooo"],
    [4, "BCDoEEBCDooFAADooFoGoooooGHHoooGoooo"],
    [4, "oBBCDoEEFCDoAAFCDoGHooooGHoooooHoooo"],
    [4, "oBCCoooBDEooAADEooFooGGGFoooooFHHHoo"],
    [4, "oBCCoooBDoooAADoEoooooEoooFFooGGHHoo"],
    [4, "oBooCDoBooCDAAoEFDGGoEFoHHHoFooooooo"],
    [4, "oBoooCoBDDoCAAoEooFooEooFooGooFHHGoo"],
    [4, "oBoooCoBoooCAAooDEFFFoDEooooGGHHHooo"],
    [4, "ooBBooCCDoooAADooEFFGGGEooooooHHHooo"],
    [4, "ooooBBCCCoDEAAooDEFFooooooooGGHHHooo"],
    [4, "ooooBBCCooooAAooDEFFooDEooGGGoHHoooo"],
    [4, "ooooBBoooCCCAAooDoEEEoDoooFoGoHHFoGo"],
    [4, "oooooBoooCCBAAoDoEFFoDoEoGHHoEoGoooo"],
    [5, "BBBCoDEEFCoDAAFCGDHoFoGoHooooooooooo"],
    [5, "BBBCooDDoCooAAoCoEFooGGEFooooooooHHo"],
    [5, "BBBoCoDDEECoAAoFCGoooFoGoooooooooHHH"],
    [5, "BBCoooDDCoooAACoooEEEoooooFFooooGGHH"],
    [5, "BBooCDEEEoCDAAFoCDoGFoHHoGoooooooooo"],
    [5, "BBooCDEEooCDAAooCFooGGGFooHHHFoooooo"],
    [5, "BBoooCDDoooCAAoooCoEooFFoEooGGooooHH"],
    [5, "BoCoooBoCDDDAACooEFooooEFGGooEFHHooo"],
    [5, "ooBBoCooDooCAADoECFGHoEoFGHoooFGHooo"],
    [5, "ooBCCCDDBoEFAABoEFoooooFGoooooGHHooo"],
    [5, "ooBooCDDBEECAABFGCHooFGoHoooooHooooo"],
    [5, "oooBBBooooCCAAooDEFFFoDEooooGHooooGH"],
    [5, "oooBBCDDEEFCAAooFCoooGGGooooooooooHH"],
    [5, "oooBBoCCoDEoAAoDEFoooooFooooGGHHHooo"],
    [5, "oooBBooooCCoAADEooFFDEooGGHHHooooooo"],
    [5, "oooBCoDDoBCoAAEBCFGHEooFGHoooooHoooo"],
    [5, "oooBooCCoBooAADEFGHHDEFGoooEoooooooo"],
    [5, "oooooBooCCCBAAooDEFFooDEooGGGEooooHH"],
    [5, "oooooBoooCCBAAoDoEFFFDoEoGGGoEooooHH"],
    [5, "ooooooBBCDDoAACoEFGGGoEFoooHHHoooooo"],
    [5, "oooooooBBBCCAADoooEoDFooEGGFooEHHHoo"],
    [6, "BBBCDEFFoCDEAAoCDEoooGGGoooooooooHHH"],
    [6, "BBBoCoDDDoCoAAooCEoooFFEoooGGGoooHHH"],
    [6, "BBooCoDDDoCoAAooCEooFFFEooooGGooooHH"],
    [6, "BoCDDDBoCEoFoAAEoFoGoEHHoGoooooGoooo"],
    [6, "BoCoooBoCDooAACDoooEFFoooEGGoooEHHoo"],
    [6, "BooCCDBoooEDAAooEDooooFFooooGGooooHH"],
    [6, "BoooCCBoDDDEAAoFGEoooFGooooFHoooooHo"],
    [6, "oBBBCCooDooEAADFoEoooFGGooooooooHHoo"],
    [6, "oBCooooBCoooAACooDEFFooDEooGooHHHGoo"],
    [6, "ooBBCDoooECDAAFECDoGFooooGHooooGHooo"],
    [6, "ooBCCCDDBEFGAABEFGoooEHGooooHoooooHo"],
    [6, "ooBCCCooBDDDAABooEooFFoEooGGoEooHHoo"],
    [6, "ooBCCCooBooDAABooDEEFFFGoooHoGoooHoo"],
    [6, "oooBBBoooCCCAAoDoEoooDoEoooDFFGGHHoo"],
    [6, "oooBoCDDDBECAAoBEFGoHHHFGooooFoooooo"],
    [6, "ooooBoCCooBoAAooBDEFGGGDEFooHHEooooo"],
    [6, "oooooBCCCoDBAAEoDBFoEGHHFoEGoooooooo"],
    [6, "oooooBooCDDBAACEFBGGGEFoooHHFooooooo"],
    [7, "BBCCDEooooDEooAADEoooFooGGGFoooooFHH"],
    [7, "BoooCoBoDoCEAADoCEooFGHHooFGoooooooo"],
    [7, "ooBCooooBCDDAABCEFooGGEFooooHoooooHo"],
    [7, "ooBoooooBoCoAADoCoooDEEoooDFoGHHHFoG"],
    [7, "oooBBBoCCDEEAAoDFoooooFoGGGHHooooooo"],
    [7, "oooBBCoooooCAAoDoCoEoDFFoEoGGGoooHHH"],
    [7, "oooBCCoooBDEAAoBDEooooFFoooGGooooHHo"],
    [7, "oooooBCCoDEBAAoDEBoooFFFoooGGGooooHH"],
    [8, "BoCDDDBoCEFoBAAEFGoooHFGoooHoooooHoo"],
    [8, "BoCoDDBoCEEEAACoooooooooFFFooGHHHooG"],
    [8, "oBBBCoDDooCoooAACoooooEEoooFGGoooFHH"],
    [8, "oBBBCooooDCEAAoDCEoooDFFoooGGHoooooH"],
    [8, "oBCDDDoBCoooAACoEoooFFEoooooGoooHHGo"],
    [8, "ooBCCCooBDDDAABooooooooEFFFooEooGGHH"],
    [8, "ooBCCCooBDDDoAAEoFoGGEoFoooooHoooooH"],
    [8, "oooBBBoooCDEoAACDEoooCooooFGGoooFHHH"],
    [8, "oooBBBoooCooAADCEFooDCEFooDGGooooHHo"],
    [8, "oooBCCoooBoDAAoBEDooooEoooooFoGGHHFo"],
    [8, "ooooBCooooBCooAABDEEEFoDoooFGGoooFHH"],
    [9, "BBCCCooDooEooDAAEoooFGEoooFGooooFGHH"],
    [9, "oBBBCoooDDCEAAoFCEoooFGGoooFoooooHHH"],
    [9, "ooBoooooBoooAACDooEoCDooEFFDoGEoHHHG"],
    [9, "ooooBCoDDDBCooAABCEEoFoooGoFoooGoHHH"],
  ],
  medium: [
    [10, "BBBCDEFFFCDEooAADoooooooooGHHHooGooo"],
    [10, "BBBCDoEEECDoooAADoooooooooFGGGooFHHH"],
    [10, "BBBCoDoEECoDoAACooooooooooFGGGooFHHH"],
    [10, "BBBCoDoooCoDAAECoFGoEooFGoHoooooHooo"],
    [10, "BBBoCDoEooCDoEAACDooFGooooFGooooFGHH"],
    [10, "BBBoCDooooCDAAEooFGoEooFGoHoooGoHooo"],
    [10, "BBBoCDooooCDooAACDooEEooooFGGGooFoHH"],
    [10, "BBBoCDooooCDooAACDooooEEooFGGGooFoHH"],
    [10, "BBBoCoooDDCoooAACoooEFooooEFGGooEFHH"],
    [10, "BBBoCoooDDCoooAACoooooEEooFGGGooFHHH"],
    [10, "BBBoCoooooCoooAACDoooEoDooFEGGooFEHH"],
    [10, "BBCCCDoooooDooEAADooEooooooFGGoooFHH"],
    [10, "BBCoDEFoCoDEFoCAAEoooGoooooGoooooGHH"],
    [10, "BBoooCoooooCAAoooCoDEEEooDoFGGHHHFoo"],
    [10, "BBooooCCCoooAADEFoooDEFGooDooGHHHooG"],
    [10, "BCCCDEBFooDEBFAADEooooooooGoHHooGooo"],
    [10, "BCDoooBCDoEEAADoFoGGGoFHoooooHoooooH"],
    [10, "BCDoooBCDoooAADooooooEoFGGGEoFooHHoF"],
    [10, "BoCoooBoCDooAACDoooEFFFGoEHHoGoEoooG"],
    [10, "BooCoDBEECoDAAFoooooFoooooGHHHooGooo"],
    [10, "BoooCoBDDDCEAAFoCEooFGHHoooGoooooGoo"],
    [10, "oBBBCDooooCDooAACDoooEFFoooEGGoooEHH"],
    [10, "oBCooooBCoooAACoDooEooDFoEGGGFoEHHoF"],
    [10, "oBoCCCoBoooDAAoooDEEEooDooFGGGooFHHH"],
    [10, "oBoooooBoCoooAACoDEEECoDFoGHHHFoGooo"],
    [10, "ooBBCooDDDCEooAACEooFGHHooFGoooooGoo"],
    [10, "ooBBCoooDDCEooAACEoooFGGoooFoooooFHH"],
    [10, "ooBCCCooBDEEoAADooooooooFFGGGHoooooH"],
    [10, "ooBCDDooBCooAABoooooooooEEEoFGooHHFG"],
    [10, "oooBBCoooDoCAAoDoEFFFDoEGooHHHGooooo"],
    [10, "ooooBCoooDBCoAADBCoooDEEooFGGGooFoHH"],
    [10, "ooooBCooooBCAADEBCooDEooooFEGGooFHHH"],
    [10, "ooooBoooCCBDAAoEBDFooEGGFooEooFooHHH"],
    [10, "ooooBooooCBoDAACBoDooEooooFEGGooFHHH"],
    [10, "ooooBooooCBooAACBDoooEoDooFEGGooFHHH"],
    [10, "ooooBoooooBCDoAABCDooEFFooGEooooGEHH"],
    [10, "ooooBoooooBoooAABCoDDEoCoFGEoooFGHHH"],
    [10, "ooooBoooooBoooAABooCCDoooEFDGGoEFHHH"],
    [10, "oooooBoCCCoBDoAAEBDoFGEoooFGooooFGHH"],
    [10, "ooooooooBBoCooAAoCDEEEoCDoFGGGDoFoHH"],
    [11, "BBBoooooCoooAACoooooCDDDEEFFFGHHHooG"],
    [11, "BBCCCDooooEDooAAEoooFGGGooFoooooFoHH"],
    [11, "BBooCoooooCooDAACooDEFoooGEFoooGEFHH"],
    [11, "ooBBCooooDCoAAoDCoEEEDooFooGGGFoooHH"],
    [11, "ooBCCCooBoDDAABoooooEEoFGGGooFooHHoF"],
    [11, "ooBCCCooBoDDAABooooooooEFFFooEGGHHHE"],
    [11, "ooBCCCooBoDDAABooooooooEFFGGGEHHHooE"],
    [11, "ooBCCCooBooDooBAADoEEFoDoooFGGoooFHH"],
    [11, "ooBCCCooBoooAABDEooFoDEGoFHHHGoooooG"],
    [11, "ooBCCCooBoooAABoooDDEEoFGGGooFHHHooF"],
    [11, "ooBCCDooBoEDoAAFEDoooFGGoooFoooooHHH"],
    [11, "ooBooCooBDDCoAAEFCoooEFooooEGGoooHHH"],
    [11, "oooBoooooBooCAABooCDEEEooDFoGoHHFoGo"],
    [11, "ooooBCooDDBCooAABCooEFooooEFGGooEFHH"],
    [11, "oooooBoCCCDBooAADBoooEFFooGEHHooGEoo"],
    [11, "oooooBoooCCBAAoDEBFFFDEoGooDooGooHHH"],
    [11, "oooooooBooooCBAADoCEEEDoooFGDoooFGHH"],
    [12, "BBBCDEoooCDEAAFoDEooFoooooGoHHooGooo"],
    [12, "BBBooCooDooCAADoooooDoEEFFFoGoHHHoGo"],
    [12, "ooBBBCoooDoCoAADoooooDEEooFGGGooFHHH"],
    [12, "ooBoCCooBoDDAABoooEEFFFGoooooGHHHooG"],
    [12, "oooBBBoooooooooAACDDDEFCooGEFCooGHHH"],
    [12, "ooooBBooooCDooAACDEEEoCDooFGGGooFoHH"],
    [12, "ooooBBooooCoooAACDEEEoCDooFGGDooFHHH"],
    [12, "ooooooBooooCBooAACDDDEoCooFEGGooFEHH"],
    [12, "oooooooBBCDooAACDoEEECDoooFGGGooFHHH"],
    [12, "ooooooooooBCoAADBCEEEDBCooFGGGooFHHH"],
    [13, "BCooDDBCooEoBoAAEoFFGoEoooGoHHoooooo"],
    [13, "BCooooBCooooBAADEoFFFDEoooGDEoooGHHH"],
    [13, "BoCoDDBoCoooAACooooooooEFFFoGEHHHoGE"],
    [13, "ooBoooooBoooAABoooCoDDDECFFFGECHHoGE"],
    [13, "ooooBooCCCBoooAABoooDEEFooDGoFHHHGoF"],
    [14, "ooBBCCooooDEooAADEFFFoDEooGHHHooGooo"],
    [14, "ooBooCooBooCAABDoCoooDEoFGHHEoFGooEo"],
    [14, "ooooooBoCooDBoCAADBoCEEDoooFGGHHHFoo"],
    [15, "BBCoooooCoooAACoooooooDoEFGGDoEFHHDo"],
    [15, "BoooooBoooooAAoCooDDoCEFoGoCEFoGHHoF"],
    [15, "oBoooooBooCooBAACoDDEoCoooEFGGoHHFoo"],
    [15, "ooBoooooBooCooBAACoDDEECoooFGGHHHFoo"],
    [16, "ooBCooooBCooAABCooooooDoEFGGDHEFooDH"],
  ],
  hard: [
    [17, "BBBCDooEoCDooEAADoooFoooooFGGHooFooH"],
    [17, "BBBooCooDooCAADooCooDEFFGGGEHoooooHo"],
    [17, "BBBooCooDooCAADooCooDoEEFFFoGoHHHoGo"],
    [17, "BBBooCooDooCAADooEooDFFEGGGoHoooooHo"],
    [17, "BBCDooooCDooAACEoooooEFooGHHFooGooFo"],
    [17, "BBCDooooCDooAACEoooooEoFoGHHoFoGoooF"],
    [17, "BBCDooooCDooAAEDooooEooFoGHHoFoGoooF"],
    [17, "BBCDooooCDoooAADooooooEFoGHHEFoGooEF"],
    [17, "BBCoDoEoCoDoEoAADoooFoGGooFoHHoooooo"],
    [17, "BCCDDDBoooooAAEoooooEFFFGGGHoooooHoo"],
    [17, "BCCooDBooooDAAEooDooEFFFooEGooHHHGoo"],
    [17, "BoooooBoooCoBoAACoDDEFCoooEFGGHHHFoo"],
    [17, "oBCoDDoBCoooAACoooooEEEFGGGoHFooooHF"],
    [17, "ooBCCCDDBoEoFoAAEoFoooGoHHooGooooooo"],
    [17, "ooBCCCooBDooAABDoEoooDoEoFGGoHoFoooH"],
    [17, "ooBCooooBCooAABCoDooooEDoFGGEHoFooEH"],
    [17, "ooBCooooBCooAABCoooooooDoEFFGDoEHHGD"],
    [17, "ooBoCCooBoooAABoooooDDDEFFFGHEoooGHE"],
    [17, "ooBoCCooBoooAABoooooDDDEFFFGoEHHHGoE"],
    [17, "ooBoCCooBoooAABoooooDDDEFFFoGEHHHoGE"],
    [17, "ooBoCCooBoooAABoooooDDDEoooFGEHHHFGE"],
    [17, "ooBoooooBoCCAABoDoEFFoDGEooooGEoHHHG"],
    [17, "oooBBBoooCoooAACDoEEEFDoooGFDoooGHHo"],
    [17, "oooooBooCooBAACDoBEECDooFGGDooFoHHoo"],
    [17, "oooooBooCooBAACooBooCDEEFGGDHoFooDHo"],
    [17, "ooooooooBoooAABoooCCBoDoEFFGDoEHHGDo"],
    [17, "oooooooooBooAAoBCoDDoBCEoFGGCEoFoHHH"],
    [17, "oooooooooBooAAoBoCDDoBECoFGGECoFoHHH"],
    [17, "oooooooooBooAAoBooCCoBoDoEFFGDoEHHGD"],
    [17, "ooooooooooBoooAABCDDEFBCGoEFHHGoEFoo"],
    [17, "ooooooooooooAAoBCoDDoBCEFGoBCEFGHHHE"],
    [17, "oooooooooooooAABooCCDBEFoGDBEFoGHHEo"],
    [18, "BBBCDooEoCDooEAADoooFooGooFHHGooFooG"],
    [18, "BCCCDoBoEoDoAAEooooooFGGHHHFoooooFoo"],
    [18, "BooCCCBoooDoBoAADoEEEoDoooFGHHooFGoo"],
    [18, "oBoCCCDBooEoDBAAEoFFGoEoooGHHHoooooo"],
    [18, "oBoooooBooCooBAACoDDoECoFooEGGFooHHH"],
    [18, "ooBCCoDDBooooAAEooFFFEooGooEooGHHHoo"],
    [18, "ooBCooooBCooAABCooooooDEoFGGDEoFHHDE"],
    [18, "ooBCooooBCooAABDoooEoDoFoEGGoFHHHooF"],
    [18, "ooBoooooBoCCAABoDoEFFFDGEooooGEooHHG"],
    [18, "ooBoooooBoooAABoCoDoooCEDFFoGEHHHoGE"],
    [18, "ooooooooBoooAABoooCCBDEoFGGDEoFHHDEo"],
    [18, "oooooooooBooAAoBCoDDoBCEoFGGCEoFHHHE"],
    [18, "oooooooooBoooAABooCCDBoEoFDGGEoFHHoE"],
    [18, "oooooooooooooAABCDEEoBCDoFGBCDoFGHHH"],
    [19, "BBBoCDoEooCDoEAAFoooooFoooGoHHooGooo"],
    [19, "BCoDDDBCooEoBAAoEoFFGoEoooGHHHoooooo"],
    [19, "BoCCCDBooEoDBAAEooFFGEooooGHHHoooooo"],
    [19, "BooCCCBooDooBAADEoFFGDEoooGHHHoooooo"],
    [19, "oBoCCCoBooDooBAADoEEFoDoooFGGGHHHooo"],
    [19, "ooBoCCooBooDooBAADEEEFoDoooFGGooooHH"],
    [19, "ooBoooCCBoDoEoAADoEFFFDoEooGHHoooGoo"],
    [20, "BBBCoooooCDDAAEoooooEFFFooEooGooHHHG"],
    [20, "ooBoooooBoCCAABoDEFFFoDEoooGGEoooHHH"],
    [20, "oooooooooBCooAABCoDDEBCoFGEHHoFGEooo"],
    [20, "oooooooooooooAABCoDDEBCoFGEBCoFGEHHo"],
    [21, "ooBCooooBCDDAABoooooEEEFoooGGFooHHHF"],
    [21, "ooBoCCooBoDDAABoEoFFFoEGoooooGooHHHG"],
    [21, "ooBoooooBooCooBAACoDDEoCFGoEHHFGoEoo"],
    [21, "ooBoooooBooCooBAACoDDEoCoFoEGGoFoEHH"],
    [21, "ooBoooooBoooooBAACoDDEoCFGoEoCFGoEHH"],
    [21, "oooooooooBCooAABCoDDEBCooFEGGooFEHHo"],
    [21, "oooooooooooooAABCoDDEBCFoGEBCFoGEHHF"],
    [22, "ooBCDDooBCEEAABooFooGGGFoooooFoooHHH"],
    [22, "ooBCDDooBCEEAABoooooFFFGoooooGooHHHG"],
    [22, "ooBCooooBCDDAABoEFoGGGEFoooooFoooHHH"],
    [22, "ooooooooBoooAABCDoEEFCDooGFCDooGHHHo"],
    [22, "ooooooooBoooAABCooDDECoFoGECoFoGHHHF"],
    [23, "BBCDooEoCDooEAADooEFFFooGGGoooHHoooo"],
    [23, "BBCDooEoCDooEAADooEFFFooGGooooHHHooo"],
    [23, "oooBooCDDBoECoFAAEGGFooEooFHHHoooooo"],
    [24, "BBCDooEECDooFAADooFGGGooFoooooHHHooo"],
    [24, "BoCCCDBoEooDAAEFoDoooFoooooGHHoooGoo"],
    [24, "ooBoooooBCooAABCooDoEEEFDGGHoFoooHoF"],
    [25, "BBCDooEoCDooEAADooEooFFFGGGoHoooooHo"],
  ],
  expert: [
    [51, "GBBoLoGHIoLMGHIAAMCCCKoMooJKDDEEJFFo"],
    [50, "ooIBBBooIKooAAJKoLCCJDDLGHEEoLGHFFoo"],
    [49, "BBBKLMHCCKLMHoAALMDDJooooIJEEooIFFGG"],
    [49, "oooJBBoCCJLoAAIKLoDDIKEEHFFFoMHoGGoM"],
    [49, "oooJBBoCCJLoAAIKLoDDIKEEHFFFoMHGGGoM"],
    [49, "ooHBBBooHJooAAIJoKCCIDDKoGEEoKoGFFoo"],
    [48, "BBBKLMHCCKLMHoAALoDDJooooIJEEooIFFGG"],
    [48, "GooBBBGCCJoKAAHJoKooHDDKooIEEoooIFFF"],
    [48, "ooHBBBooHJooAAIJoKCCIDDKFGEEoKFGoooo"],
    [47, "BBCCLoooJoLMIoJAAMIDDEEMoFFKooGGGKHH"],
    [47, "BBJCCoDDJoLMIAAoLMIEEELMIooKFFGGoKHH"],
    [47, "oooIBBoCCIKoAAHJKoDDHJEEGFFFoLGooooL"],
    [47, "ooGBBBooGIooAAHIoJCCHDDJoFEEoJoFoooo"],
    [46, "BBBKLoHCCKLoHoAALoDDJooooIJEEooIFFGG"],
    [46, "BBHooLGoHCCLGoAAJMDDoIJMEEEIKoFFFIKo"],
    [46, "BBICCoDDIoKLHAAoKLHEEEKLHooJooFFoJGG"],
    [46, "BBICCCooIooKAAIooKHDDEEKHFFJooGGoJoo"],
    [45, "BBHooLGoHCCLGoAAJMDDoIJMEEEIKoFFoIKo"],
    [45, "GBBBooGCCCoLAAHIKLDDHIKLoooJEEoFFJoo"],
    [45, "GBBBooGCCCKoAAHIKLDDHIKLoooJEEoFFJoo"],
    [45, "GBBBooGCCCKLAAHIKLDDHIKLoooJEEoFFJoo"],
    [45, "BBICCoDDIoKoHAAoKLHEEEKLHooJooFFoJGG"],
    [45, "BBICCoHoIoKLHAAoKLHDDDKLoooJEEFFoJGG"],
    [45, "ooHBBLooHIoLAAHIKLGCCCKoGDDJooEEoJFF"],
    [45, "FBBIJKFoGIJKAAGIoLCCDDoLooHoooooHEEE"],
    [44, "GoBBooGCCCoLAAHIKLDDHIKLoooJEEoFFJoo"],
    [44, "GoBBooGCCCKoAAHIKLDDHIKLoooJEEoFFJoo"],
    [44, "GBBoLMGHIoLMGHIAANCCJKoNooJKDDoEEFFo"],
    [44, "HoBBBMHCCJLMAAIJLMDDIKLooooKEEoFFGGo"],
    [44, "GoBBooGCCCKLAAHIKLDDHIKLoooJEEoFFJoo"],
    [44, "BBHooLGoHCCLGoAAJLDDoIJoEEEIKoFFoIKo"],
    [44, "BBHooLGoHCCLGoAAJLDDoIJoEEEIKoFFFIKo"],
    [44, "BBGooKFoGCCKFoAAILDDoHILEEEHJooooHJo"],
    [44, "BBICCoHoIoKoHAAoKLHDDDKLoooJEEFFoJGG"],
    [43, "HoBBBMHCCJLMAAIJLoDDIKLooooKEEoFFGGo"],
    [43, "BBHooLGoHCCLGoAAJoDDoIJoEEEIKoFFFIKo"],
    [43, "GBBBooGCCCoKAAHIoKDDHIoKoooJEEoFFJoo"],
    [43, "ooGBBKooGHoKAAGHJKFCCCJoFDDIooEEoIoo"],
    [43, "GooBBBGooIoLAAoIKLCCCJKLooHJDDEEHFFo"],
    [43, "GBBBooGCCCKoAAHIKoDDHIKooooJEEoFFJoo"],
    [43, "ooGBBBooGooKAAHIJKCCHIJLFDDooLFEEEoL"],
    [43, "ooHBBKooHIoKAAHIoKGCCCooGDDJooEEoJFF"],
    [43, "BBHCCCooHooJAAHooJGDDEEJGFFIoooooIoo"],
    [42, "BBHooLGoHCCLGoAAJoDDoIJoEEEIKoFFoIKo"],
    [42, "FBBoKoFGHoKLFGHAALCCCJoLooIJDDEEIooo"],
    [42, "ooHBBBooHoooAAIJKLCCIJKLFGDDoLFGEEEo"],
    [42, "BBBooKooHooKooHAAKCCIJooFGIJDDFGEEEo"],
    [42, "GoBBooGCCCoKAAHIoKDDHIoKoooJEEoFFJoo"],
    [42, "HoBBBoHCCJLoAAIJLoDDIKLooooKEEoFFGGo"],
    [42, "GoBBooGCCCKoAAHIKoDDHIKooooJEEoFFJoo"],
    [42, "FoBBBoFooHJKAAoHJKCCCIJKooGIDDEEGooo"],
    [42, "GBBICCGoHIoKAAHooKooHDDKoooJEEFFFJoo"],
    [42, "BBGooKFoGCCKFoAAIKDDoHIoEEEHJooooHJo"],
    [42, "BBICCoHoIoKoHAAoKoHDDDKooooJEEFFoJGG"],
    [41, "oBBBKMCCoIKMAAoILNGDDJLNGoHJEEFFHooo"],
    [41, "BBoIJoCCCIJLAAoIKLGoDDKMGoHEEMFFHooo"],
    [41, "GooJBBGooJCCHAAJooHoIDDKEEIooKFFFooK"],
    [41, "BBBIJoCCCIJLAAoIKLGoDDKMGoHEEMFFHooo"],
    [41, "BBGooKFoGCCKFoAAIoDDoHIoEEEHJooooHJo"],
    [41, "GBBBoKGoHCCKAAHIoLoDDIoLoooJEEFFFJoo"],
    [41, "GoBBCCGDDDoKAAHIoKooHIEEoFFFJLooooJL"],
    [41, "BBHoooGoHCCoGoAAJoDDoIJoEEEIKoFFFIKo"],
    [41, "ooGBBJooGHoJAAGHoJFCCCooFDDIooEEoIoo"],
    [40, "ooGBBBooGoooAAHIJKCCHIJKoFDDoKoFEEEo"],
    [40, "BBHoooGoHCCoGoAAJoDDoIJoEEEIKoFFoIKo"],
    [40, "FoooooFBBBoKAAGHJKCCGHJKoooIDDoEEIoo"],
    [40, "FoBBBoFooHJoAAoHJKCCCIJKooGIDDEEGooo"],
    [40, "BBHoCCooHDDKAAIooKGoIEELGFFJoLGooJoo"],
    [40, "oGBBBKoGoooKoAAIJLCCHIJLFoHDDLFoHEEE"],
    [40, "BBHoooFoHCCCFAAIJKDDoIJKGooIoLGEEEoL"],
  ],
};

// ---------- board string parsing ----------
function parseBoard(str) {
  const seen = new Map();
  for (let idx = 0; idx < 36; idx++) {
    const ch = str[idx];
    if (ch === "o" || ch === "x" || ch === ".") continue;
    if (!seen.has(ch)) seen.set(ch, []);
    seen.get(ch).push([Math.floor(idx / 6), idx % 6]);
  }
  const cars = [];
  let colorIdx = 0;
  const entries = [...seen.entries()].sort((a, b) => (a[0] === "A" ? -1 : b[0] === "A" ? 1 : 0));
  for (const [ch, cells] of entries) {
    const rows = cells.map((c) => c[0]);
    const cols = cells.map((c) => c[1]);
    const orientation = rows.every((r) => r === rows[0]) ? "H" : "V";
    cars.push({
      orientation,
      length: cells.length,
      row: Math.min(...rows),
      col: Math.min(...cols),
      color: ch === "A" ? THEME.cream : PALETTE[(colorIdx++) % PALETTE.length],
    });
  }
  return cars;
}

// ---------- grid / rules ----------
function buildGrid(cars) {
  const grid = Array.from({ length: SIZE }, () => Array(SIZE).fill(-1));
  cars.forEach((c, i) => {
    for (let k = 0; k < c.length; k++) {
      const r = c.orientation === "V" ? c.row + k : c.row;
      const col = c.orientation === "H" ? c.col + k : c.col;
      grid[r][col] = i;
    }
  });
  return grid;
}

function isWin(cars) {
  const hero = cars[0];
  return hero.col + hero.length - 1 >= SIZE - 1;
}

function serialize(cars) {
  return cars.map((c) => `${c.row},${c.col}`).join("|");
}

// All legal MOVES: sliding a car by any distance counts as ONE move (Fogleman convention)
function legalMoves(cars) {
  const grid = buildGrid(cars);
  const moves = [];
  cars.forEach((c, i) => {
    if (c.orientation === "H") {
      for (let d = 1; c.col - d >= 0 && grid[c.row][c.col - d] === -1; d++)
        moves.push({ index: i, dRow: 0, dCol: -d });
      for (let d = 1; c.col + c.length - 1 + d <= SIZE - 1 && grid[c.row][c.col + c.length - 1 + d] === -1; d++)
        moves.push({ index: i, dRow: 0, dCol: d });
    } else {
      for (let d = 1; c.row - d >= 0 && grid[c.row - d][c.col] === -1; d++)
        moves.push({ index: i, dRow: -d, dCol: 0 });
      for (let d = 1; c.row + c.length - 1 + d <= SIZE - 1 && grid[c.row + c.length - 1 + d][c.col] === -1; d++)
        moves.push({ index: i, dRow: d, dCol: 0 });
    }
  });
  return moves;
}

function applyMove(cars, move) {
  const next = cars.map((c) => ({ ...c }));
  next[move.index].row += move.dRow;
  next[move.index].col += move.dCol;
  return next;
}

// BFS over moves; path length = optimal move count (matches the DB's stored value)
function solveWithPath(cars, nodeLimit = 300000) {
  if (isWin(cars)) return { solvable: true, path: [] };
  const startKey = serialize(cars);
  const parent = new Map([[startKey, null]]);
  let frontier = [{ state: cars, key: startKey }];
  let explored = 0;

  while (frontier.length > 0) {
    const nextFrontier = [];
    for (const { state, key } of frontier) {
      for (const m of legalMoves(state)) {
        const nextState = applyMove(state, m);
        const nKey = serialize(nextState);
        if (parent.has(nKey)) continue;
        parent.set(nKey, { parentKey: key, move: m });
        if (isWin(nextState)) {
          const path = [];
          let curKey = nKey;
          while (curKey !== startKey) {
            const entry = parent.get(curKey);
            path.unshift(entry.move);
            curKey = entry.parentKey;
          }
          return { solvable: true, path };
        }
        nextFrontier.push({ state: nextState, key: nKey });
        explored++;
        if (explored > nodeLimit) return { solvable: false, path: null };
      }
    }
    frontier = nextFrontier;
    if (frontier.length === 0) return { solvable: false, path: null };
  }
  return { solvable: false, path: null };
}

function moveText(m) {
  const label = m.index === 0 ? "Hero car" : `Car ${LABELS[m.index - 1]}`;
  const dist = Math.abs(m.dRow + m.dCol);
  const dir = m.dCol > 0 ? "right" : m.dCol < 0 ? "left" : m.dRow > 0 ? "down" : "up";
  return `${label} ${dir} ${dist}`;
}

function rand(n) {
  return Math.floor(Math.random() * n);
}

// Pick a random pre-verified board from the database for the chosen difficulty,
// then solve it fresh to get the exact move sequence for animation.
function pickPuzzle(difficultyKey) {
  const entries = PUZZLE_DB[difficultyKey];
  const [expectedMoves, board] = entries[rand(entries.length)];
  const cars = parseBoard(board);
  const result = solveWithPath(cars);
  return { cars, moves: result.path.length || expectedMoves, path: result.path };
}

// ---------- illustrated car SVG (flat top-down style, no outlines — see reference) ----------
function CarArt({ car, isHero, label }) {
  const long = car.length * CELL - 8;
  const short = CELL - 10;
  const w = short;
  const h = long;
  const body = isHero ? THEME.cream : car.color;
  const roof = "#2e3440"; // dark slate glass/roof band, consistent across all cars
  const isTruck = car.length === 3;
  const labelColor = isHero ? THEME.dark : THEME.cream;

  return (
    <svg
      width={car.orientation === "H" ? long : short}
      height={car.orientation === "H" ? short : long}
      viewBox={car.orientation === "H" ? `0 0 ${long} ${short}` : `0 0 ${short} ${long}`}
      style={{ display: "block", overflow: "visible" }}
    >
      <g transform={car.orientation === "H" ? `rotate(90 ${short / 2} ${short / 2}) translate(0 ${short - long})` : ""}>
        {/* soft contact shadow */}
        <ellipse cx={w / 2} cy={h * 0.52} rx={w * 0.56} ry={h * 0.5} fill="#000" opacity={0.16} style={{ filter: "blur(3px)" }} />

        {/* wheels, peeking from under the body */}
        <rect x={-2.5} y={h * 0.14} width={6} height={h * 0.16} rx={2.5} fill="#20242c" />
        <rect x={w - 3.5} y={h * 0.14} width={6} height={h * 0.16} rx={2.5} fill="#20242c" />
        <rect x={-2.5} y={h * 0.7} width={6} height={h * 0.16} rx={2.5} fill="#20242c" />
        <rect x={w - 3.5} y={h * 0.7} width={6} height={h * 0.16} rx={2.5} fill="#20242c" />
        {isTruck && (
          <>
            <rect x={-2.5} y={h * 0.42} width={6} height={h * 0.14} rx={2.5} fill="#20242c" />
            <rect x={w - 3.5} y={h * 0.42} width={6} height={h * 0.14} rx={2.5} fill="#20242c" />
          </>
        )}

        {/* body, flat, no stroke */}
        <rect x={0} y={0} width={w} height={h} rx={isTruck ? 7 : 14} fill={body} />

        {/* roof / glass band — one continuous shape, no stroke */}
        <rect x={w * 0.12} y={h * 0.16} width={w * 0.76} height={h * (isTruck ? 0.5 : 0.62)} rx={isTruck ? 4 : 8} fill={roof} />

        {isTruck && (
          <rect x={w * 0.14} y={h * 0.68} width={w * 0.72} height={h * 0.22} rx={4} fill={roof} opacity={0.35} />
        )}

        {/* hood + trunk highlight, subtle two-tone */}
        <rect x={w * 0.08} y={h * 0.03} width={w * 0.84} height={h * 0.06} rx={4} fill="#fff" opacity={0.16} />
        <rect x={w * 0.08} y={h * 0.91} width={w * 0.84} height={h * 0.06} rx={4} fill="#000" opacity={0.1} />

        {/* headlights / taillights, flat, no stroke */}
        <rect x={w * 0.1} y={1} width={w * 0.18} height={3} rx={1.5} fill="#fff4d6" />
        <rect x={w * 0.72} y={1} width={w * 0.18} height={3} rx={1.5} fill="#fff4d6" />
        <rect x={w * 0.1} y={h - 4} width={w * 0.18} height={3} rx={1.5} fill="#c0392b" />
        <rect x={w * 0.72} y={h - 4} width={w * 0.18} height={3} rx={1.5} fill="#c0392b" />

        {isHero ? (
          <g transform={`translate(${w / 2} ${h * 0.47})`}>
            <circle r={9} fill={THEME.gold} />
            <path d="M0,-4.8 L4,2.8 L0,0.5 L-4,2.8 Z" fill={THEME.dark} />
          </g>
        ) : (
          <text
            x={w / 2}
            y={h * 0.47}
            textAnchor="middle"
            dominantBaseline="central"
            fontFamily={THEME.fontBody}
            fontWeight="700"
            fontSize={12}
            fill={labelColor}
            transform={car.orientation === "H" ? `rotate(-90 ${w / 2} ${h * 0.47})` : ""}
          >
            {label}
          </text>
        )}
      </g>
    </svg>
  );
}


// ---------- component ----------
// ---------- drag range helper ----------
function dragRange(cars, index) {
  const c = cars[index];
  const grid = buildGrid(cars);
  if (c.orientation === "H") {
    let minCol = c.col;
    while (minCol - 1 >= 0 && grid[c.row][minCol - 1] === -1) minCol--;
    let maxCol = c.col;
    while (maxCol + c.length <= SIZE - 1 && grid[c.row][maxCol + c.length] === -1) maxCol++;
    return { min: minCol, max: maxCol };
  }
  let minRow = c.row;
  while (minRow - 1 >= 0 && grid[minRow - 1][c.col] === -1) minRow--;
  let maxRow = c.row;
  while (maxRow + c.length <= SIZE - 1 && grid[maxRow + c.length][c.col] === -1) maxRow++;
  return { min: minRow, max: maxRow };
}

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}

// ---------- component ----------
export default function RushHour() {
  const [mode, setMode] = useState("play"); // "play" | "view"
  const [difficulty, setDifficulty] = useState("medium");
  const [puzzle, setPuzzle] = useState(() => pickPuzzle("medium"));
  const [cars, setCars] = useState(puzzle.cars);
  const [generating, setGenerating] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [stepIdx, setStepIdx] = useState(-1);
  const [won, setWon] = useState(false);
  const [userMoves, setUserMoves] = useState(0);
  const [drag, setDrag] = useState(null); // { index, orientation, startClient, startCell, min, max, offsetPx }
  const timerRef = useRef(null);
  const carsRef = useRef(cars);
  carsRef.current = cars;

  const stopPlayback = useCallback(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = null;
    setPlaying(false);
  }, []);

  const resetBoard = useCallback(() => {
    stopPlayback();
    setCars(puzzle.cars.map((c) => ({ ...c })));
    setStepIdx(-1);
    setWon(false);
    setUserMoves(0);
    setDrag(null);
  }, [puzzle, stopPlayback]);

  const newPuzzle = useCallback((diffKey) => {
    stopPlayback();
    setGenerating(true);
    setDrag(null);
    setTimeout(() => {
      const p = pickPuzzle(diffKey);
      setPuzzle(p);
      setCars(p.cars.map((c) => ({ ...c })));
      setStepIdx(-1);
      setWon(false);
      setUserMoves(0);
      setGenerating(false);
    }, 20);
  }, [stopPlayback]);

  const playSolution = useCallback(() => {
    stopPlayback();
    setDrag(null);
    setWon(false);
    setUserMoves(0);
    let current = puzzle.cars.map((c) => ({ ...c }));
    setCars(current);
    setStepIdx(-1);
    setPlaying(true);

    let i = 0;
    const step = () => {
      if (i >= puzzle.path.length) {
        setPlaying(false);
        setCars((prev) => {
          const done = prev.map((c) => ({ ...c }));
          done[0].col = SIZE + 1;
          return done;
        });
        return;
      }
      const m = puzzle.path[i];
      current = current.map((c) => ({ ...c }));
      current[m.index].row += m.dRow;
      current[m.index].col += m.dCol;
      setCars(current);
      setStepIdx(i);
      i++;
      timerRef.current = setTimeout(step, 750);
    };
    timerRef.current = setTimeout(step, 400);
  }, [puzzle, stopPlayback]);

  useEffect(() => () => stopPlayback(), [stopPlayback]);

  // Auto-slide the hero car out once its path to the exit is unblocked,
  // so players don't have to manually drag it the rest of the way.
  useEffect(() => {
    if (mode !== "play" || playing || won || drag) return;
    const hero = cars[0];
    if (hero.col + hero.length - 1 >= SIZE - 1) return;
    const grid = buildGrid(cars);
    let clear = true;
    for (let col = hero.col + hero.length; col < SIZE; col++) {
      if (grid[hero.row][col] !== -1) { clear = false; break; }
    }
    if (!clear) return;
    const t = setTimeout(() => {
      setCars((prev) => {
        const next = prev.map((c) => ({ ...c }));
        next[0].col = SIZE + 1;
        return next;
      });
      setWon(true);
      setUserMoves((n) => n + 1);
    }, 300);
    return () => clearTimeout(t);
  }, [cars, mode, playing, won, drag]);

  // ---------- drag handlers (play mode only) ----------
  const handlePointerDown = (e, index) => {
    if (mode !== "play" || playing || won) return;
    const car = carsRef.current[index];
    const { min, max } = dragRange(carsRef.current, index);
    e.currentTarget.setPointerCapture(e.pointerId);
    setDrag({
      index,
      orientation: car.orientation,
      startClient: car.orientation === "H" ? e.clientX : e.clientY,
      startCell: car.orientation === "H" ? car.col : car.row,
      min,
      max,
      offsetPx: 0,
    });
  };

  const handlePointerMove = (e) => {
    if (!drag) return;
    // Pointer capture keeps delivering move events to this element even after
    // the button has been released if a pointerup was ever missed (e.g. the
    // button came up outside the window) — treat a buttonless move as a release
    // so the car doesn't keep following the cursor forever.
    if (e.buttons === 0) {
      commitDrag();
      return;
    }
    const client = drag.orientation === "H" ? e.clientX : e.clientY;
    const deltaPx = client - drag.startClient;
    const minPx = (drag.min - drag.startCell) * CELL;
    const maxPx = (drag.max - drag.startCell) * CELL;
    const clamped = clamp(deltaPx, minPx, maxPx);
    setDrag((d) => (d ? { ...d, offsetPx: clamped } : d));
  };

  const commitDrag = () => {
    if (!drag) return;
    const deltaCells = Math.round(drag.offsetPx / CELL);
    const newCell = clamp(drag.startCell + deltaCells, drag.min, drag.max);
    if (newCell !== drag.startCell) setUserMoves((n) => n + 1);
    setCars((prev) => {
      const next = prev.map((c) => ({ ...c }));
      if (drag.orientation === "H") next[drag.index].col = newCell;
      else next[drag.index].row = newCell;
      if (isWin(next)) {
        setWon(true);
        next[0].col = SIZE + 1;
      }
      return next;
    });
    setDrag(null);
  };

  const handlePointerUp = () => commitDrag();

  // Backstop: if the element-level pointerup/pointercancel ever gets missed
  // (e.g. the mouse button comes up outside the window) and the cursor never
  // moves again to trigger the buttons===0 check above, this still releases
  // the drag on the next window-level pointerup.
  useEffect(() => {
    if (!drag) return;
    const release = () => commitDrag();
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    window.addEventListener("blur", release);
    return () => {
      window.removeEventListener("pointerup", release);
      window.removeEventListener("pointercancel", release);
      window.removeEventListener("blur", release);
    };
  }, [drag]);

  const boardPx = SIZE * CELL;

  return (
    <div style={{
      minHeight: "100vh",
      background: THEME.bg,
      color: THEME.dark, fontFamily: THEME.fontBody, display: "flex", flexDirection: "column",
      alignItems: "center", padding: "28px 16px 60px", position: "relative", overflow: "hidden",
    }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Limelight&family=Montserrat:wght@400;600;700&display=swap');`}</style>

      <div style={{ width: "100%", maxWidth: 440, position: "relative", zIndex: 1 }}>
        {/* poster frame */}
        <div style={{ border: `2px solid ${THEME.dark}`, borderRadius: 4, padding: "18px 16px 24px", position: "relative" }}>
          <div style={{ position: "absolute", inset: 5, border: `1px solid ${THEME.dark}55`, borderRadius: 2, pointerEvents: "none" }} />

        <div style={{ marginBottom: 18, textAlign: "center" }}>
          <h1 style={{
            fontSize: 46, fontWeight: 900, margin: "6px 0 0", letterSpacing: 0.5,
            fontFamily: THEME.fontDisplay,
            color: THEME.dark, textTransform: "uppercase",
            lineHeight: 0.95,
          }}>Rush Hour</h1>
          <div style={{ height: 2, width: "70%", background: "#C85856", margin: "8px auto 0" }} />
        </div>

        {/* mode toggle — connected segmented control */}
        <div style={{ display: "flex", marginBottom: 14, border: `2px solid ${THEME.border}`, borderRadius: 999, overflow: "hidden" }}>
          {[
            { key: "play", label: "Play (drag cars)" },
            { key: "view", label: "Board only" },
          ].map((m, i, arr) => (
            <button
              key={m.key}
              onClick={() => { setMode(m.key); stopPlayback(); setDrag(null); }}
              style={{
                flex: 1, padding: "9px 10px",
                border: "none",
                borderRight: i < arr.length - 1 ? `2px solid ${THEME.border}` : "none",
                background: mode === m.key ? THEME.selected : "#fff",
                color: THEME.dark,
                fontSize: 12, fontWeight: mode === m.key ? 700 : 600, cursor: "pointer", fontFamily: THEME.fontButton,
                letterSpacing: 0.3,
              }}
            >
              {m.label}
            </button>
          ))}
        </div>

        {/* difficulty toggle — connected segmented control */}
        <div style={{ display: "flex", marginBottom: 8, border: `2px solid ${THEME.border}`, borderRadius: 999, overflow: "hidden" }}>
          {Object.entries(DIFFICULTIES).map(([key, d], i, arr) => (
            <button
              key={key}
              onClick={() => { setDifficulty(key); newPuzzle(key); }}
              style={{
                flex: 1, padding: "7px 10px",
                border: "none",
                borderRight: i < arr.length - 1 ? `2px solid ${THEME.border}` : "none",
                background: difficulty === key ? THEME.selected : "#fff",
                color: THEME.dark,
                fontSize: 12, fontWeight: difficulty === key ? 700 : 600, cursor: "pointer", fontFamily: THEME.fontButton,
              }}
            >
              {d.label}
            </button>
          ))}
        </div>
        <div style={{ fontSize: 11, color: `${THEME.dark}99`, marginBottom: 12, fontFamily: THEME.fontBody, textAlign: "center", fontStyle: "italic" }}>
          {mode === "play"
            ? "Drag cars to slide them — solve it right here"
            : "Set up your physical board to match, then solve it there"}
        </div>

        <div style={{ fontSize: 13, color: THEME.dark, marginBottom: 10, fontFamily: THEME.fontBody, textAlign: "center" }}>
          optimal <span style={{ color: THEME.dark, fontSize: 16, fontWeight: 700 }}>{puzzle.moves}</span> moves
        </div>

        <div
          style={{
            position: "relative", width: boardPx, height: boardPx,
            background: THEME.board,
            borderRadius: 4, border: `2px solid ${THEME.dark}`,
            margin: "0 auto", opacity: generating ? 0.4 : 1, transition: "opacity 0.15s",
            boxShadow: "0 6px 16px rgba(0,0,0,0.3)",
            overflow: "visible", touchAction: mode === "play" ? "none" : "auto",
          }}
        >
          {Array.from({ length: SIZE - 1 }).map((_, i) => (
            <div key={"v" + i} style={{ position: "absolute", left: (i + 1) * CELL, top: 4, bottom: 4, width: 0, borderLeft: `1px solid ${THEME.cream}22` }} />
          ))}
          {Array.from({ length: SIZE - 1 }).map((_, i) => (
            <div key={"h" + i} style={{ position: "absolute", top: (i + 1) * CELL, left: 4, right: 4, height: 0, borderTop: `1px solid ${THEME.cream}22` }} />
          ))}

          {/* exit gate */}
          <div style={{
            position: "absolute", top: EXIT_ROW * CELL + 4, right: -4,
            width: 4, height: CELL - 8, borderRadius: 2,
            background: won ? THEME.sage : THEME.rust,
          }} />
          <div style={{
            position: "absolute", top: EXIT_ROW * CELL + CELL / 2 - 10, right: -40,
            fontSize: 10, fontWeight: 700, color: won ? THEME.sage : THEME.rust, fontFamily: THEME.fontBody,
            transform: "rotate(90deg)", letterSpacing: 3,
          }}>EXIT</div>

          {cars.map((c, i) => {
            const isDragging = drag && drag.index === i;
            let left = c.col * CELL + 5;
            let top = c.row * CELL + 5;
            if (isDragging) {
              if (drag.orientation === "H") left = drag.startCell * CELL + 5 + drag.offsetPx;
              else top = drag.startCell * CELL + 5 + drag.offsetPx;
            }
            return (
              <div
                key={i}
                onPointerDown={mode === "play" && !won ? (e) => handlePointerDown(e, i) : undefined}
                onPointerMove={mode === "play" ? handlePointerMove : undefined}
                onPointerUp={mode === "play" ? handlePointerUp : undefined}
                onPointerCancel={mode === "play" ? handlePointerUp : undefined}
                style={{
                  position: "absolute",
                  left, top,
                  transition: isDragging ? "none" : "left 0.55s cubic-bezier(0.4, 0, 0.2, 1), top 0.55s cubic-bezier(0.4, 0, 0.2, 1)",
                  filter: "drop-shadow(2px 3px 3px rgba(0,0,0,0.35))",
                  zIndex: isDragging ? 3 : i === 0 ? 2 : 1,
                  cursor: mode === "play" && !won ? (isDragging ? "grabbing" : "grab") : "default",
                  touchAction: "none",
                }}
              >
                <CarArt car={c} isHero={i === 0} label={LABELS[i - 1]} />
              </div>
            );
          })}

          {won && mode === "play" && (
            <div style={{
              position: "absolute", inset: 0, background: "rgba(0,0,0,0.75)",
              display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
              borderRadius: 4, gap: 6, pointerEvents: "none", zIndex: 10,
            }}>
              <div style={{ fontWeight: 700, fontSize: 22, color: THEME.selected, fontFamily: THEME.fontBody, letterSpacing: 3, textTransform: "uppercase" }}>Arrived</div>
              <div style={{ fontSize: 12, color: THEME.cream, fontFamily: THEME.fontBody, fontStyle: "italic" }}>solved in {userMoves} move{userMoves === 1 ? "" : "s"}</div>
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: 8, marginTop: 22 }}>
          <ActionBtn onClick={() => newPuzzle(difficulty)} icon={<Shuffle size={16} />} label={generating ? "shuffling…" : "new puzzle"} />
          {playing ? (
            <ActionBtn onClick={stopPlayback} icon={<Square size={16} />} label="stop" accent />
          ) : (
            <ActionBtn onClick={playSolution} icon={<Play size={16} />} label="solution" accent />
          )}
          {mode === "play" && (
            <ActionBtn onClick={resetBoard} icon={<RotateCcw size={16} />} label="reset" />
          )}
        </div>

        {stepIdx >= 0 && (
          <div style={{ marginTop: 18, background: `${THEME.dark}08`, border: `1px solid ${THEME.dark}33`, borderRadius: 4, padding: "14px 16px" }}>
            <div style={{ fontSize: 11, letterSpacing: 3, color: THEME.rust, textTransform: "uppercase", marginBottom: 10, fontFamily: THEME.fontBody, fontWeight: 700 }}>
              Route
            </div>
            <ol style={{ margin: 0, paddingLeft: 18, display: "flex", flexDirection: "column", gap: 5 }}>
              {puzzle.path.slice(0, stepIdx + 1).map((m, i) => (
                <li key={i} style={{ fontSize: 14, fontFamily: THEME.fontBody, color: i === stepIdx && playing ? THEME.rust : `${THEME.dark}bb`, fontWeight: i === stepIdx && playing ? 700 : 400 }}>
                  {moveText(m)}
                </li>
              ))}
            </ol>
          </div>
        )}
        </div>
      </div>
    </div>
  );
}

function ActionBtn({ onClick, icon, label, accent }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
        padding: "10px 8px", borderRadius: 999,
        border: `2px solid ${THEME.border}`,
        background: accent ? THEME.selected : "#fff",
        color: THEME.dark,
        fontSize: 13, fontWeight: accent ? 700 : 600, cursor: "pointer", fontFamily: THEME.fontButton,
      }}
    >
      {icon}{label}
    </button>
  );
}
