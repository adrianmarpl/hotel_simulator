#!/bin/bash
# PEŁNA wersja: edytor Unreala z poziomem Resort_Foto (Lumen, wirtualne cienie). Potem Play (Option+P).
UE="/Users/Shared/Epic Games/UE_5.9/Engine/Binaries/Mac/UnrealEditor.app"
PROJEKT="${HOTEL_PROJEKT:-$HOME/UnrealProjects/HotelSimulator/HotelSimulator.uproject}"
[ -d "$UE" ] && [ -f "$PROJEKT" ] || { echo "Brak Unreala ($UE) albo projektu ($PROJEKT)"; exit 1; }
open -n "$UE" --args "$PROJEKT" /Game/Maps/Resort_Foto
