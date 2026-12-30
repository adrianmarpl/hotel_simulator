#!/bin/bash
# LEKKA wersja dla słabszych komputerów: sama gra w oknie, bez edytora, bez Lumena i wirtualnych cieni,
# 50% rozdzielczości, limit 30 kl./s. Ustawienia działają tylko w tym uruchomieniu, projektu nie zmieniają.
# Wyjście: Cmd+Q. Inna ostrość: ROZDZIELCZOSC=70 bash Scripts/uruchom_unreal_lekka.command
UE="/Users/Shared/Epic Games/UE_5.9/Engine/Binaries/Mac/UnrealEditor.app"
PROJEKT="${HOTEL_PROJEKT:-$HOME/UnrealProjects/HotelSimulator/HotelSimulator.uproject}"
[ -d "$UE" ] && [ -f "$PROJEKT" ] || { echo "Brak Unreala ($UE) albo projektu ($PROJEKT)"; exit 1; }
CMDS="sg.ViewDistanceQuality 1,sg.ShadowQuality 1,sg.GlobalIlluminationQuality 1,sg.ReflectionQuality 1"
CMDS="$CMDS,sg.PostProcessQuality 1,sg.TextureQuality 1,sg.EffectsQuality 1,sg.FoliageQuality 1,sg.ShadingQuality 1"
CMDS="$CMDS,r.DynamicGlobalIlluminationMethod 0,r.ReflectionMethod 2,r.Shadow.Virtual.Enable 0"
CMDS="$CMDS,r.ScreenPercentage ${ROZDZIELCZOSC:-50},t.MaxFPS 30"
[ -n "$DODATKOWE" ] && CMDS="$CMDS,$DODATKOWE"
open -n "$UE" --args "$PROJEKT" /Game/Maps/Resort_Foto -game -windowed -ResX=1280 -ResY=720 -log="HotelLekka.log" -ExecCmds="$CMDS"
