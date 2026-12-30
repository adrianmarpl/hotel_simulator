// Windy w lobby obu budynków: kabiny i drzwi przystanków z poziomu Resort_Foto, sterowane przyciskami.
// Dane (aktorzy, przystanki, przyciski) wpisuje Scripts/buduj_resort.py z scene.json ('lifts', Scripts/recepcja.js).
// Gracz: E, patrząc na przycisk przy drzwiach (wezwanie) albo w kabinie (piętro); w kabinie też klawisze 0–4 i '-' (poziom −1).
#pragma once

#include "CoreMinimal.h"
#include "GameFramework/Actor.h"
#include "WindyResort.generated.h"

USTRUCT(BlueprintType)
struct FWinda
{
	GENERATED_BODY()

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") FString Nazwa;
	// aktorzy kabiny (po jednym na materiał), punkt obrotu = podłoga kabiny
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") TArray<TObjectPtr<AActor>> Kabina;
	// skrzydła drzwi przystanków, indeks przystanku i przesunięcie przy pełnym otwarciu (cm)
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") TArray<TObjectPtr<AActor>> Drzwi;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") TArray<int32> DrzwiPrzystanek;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") TArray<FVector> DrzwiRuch;
	// wysokość podłogi kabiny na przystankach (cm) i ich nazwy ("-1", "0" … "4")
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") TArray<float> Poziomy;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") TArray<FString> Nazwy;
	// przyciski w kabinie względem punktu obrotu kabiny i przyciski przywołania (świat), po jednym na przystanek
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") TArray<FVector> PrzyciskiKabiny;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") TArray<FVector> Przywolania;
	// oś szybu (z pominięte) i kierunek wyjścia z kabiny
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") FVector Os = FVector::ZeroVector;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Winda") FVector Przod = FVector::ForwardVector;
};

UCLASS()
class HOTELSIMULATOR_API AWindyResort : public AActor
{
	GENERATED_BODY()

public:
	AWindyResort();

	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Windy") TArray<FWinda> Windy;
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Windy") float Predkosc = 160.f;        // cm/s
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Windy") float Przyspieszenie = 90.f;   // cm/s²
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Windy") float CzasDrzwi = 1.2f;        // s otwierania i zamykania
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Windy") float Postoj = 5.f;            // s otwartych drzwi
	UPROPERTY(EditAnywhere, BlueprintReadWrite, Category = "Windy") float Zasieg = 260.f;          // cm, jak daleko sięga ręka

	// naciśnięcie przycisku, na który patrzy promień; zwraca opis ("MP_A: wezwanie na 0") albo pusty tekst
	UFUNCTION(BlueprintCallable, Category = "Windy") FString Interakcja(FVector Start, FVector Kierunek);
	UFUNCTION(BlueprintCallable, Category = "Windy") void Wezwij(int32 Winda, int32 Poziom);
	UFUNCTION(BlueprintPure, Category = "Windy") FVector PozycjaPrzycisku(int32 Winda, bool WKabinie, int32 Poziom) const;
	UFUNCTION(BlueprintPure, Category = "Windy") float KabinaZ(int32 Winda) const;
	UFUNCTION(BlueprintPure, Category = "Windy") float OtwarcieDrzwi(int32 Winda) const;
	// indeks przystanku, na którym stoi kabina, albo −1 w czasie jazdy
	UFUNCTION(BlueprintPure, Category = "Windy") int32 Przystanek(int32 Winda) const;
	UFUNCTION(BlueprintPure, Category = "Windy") int32 IndeksWindy(const FString& Nazwa) const;

protected:
	virtual void BeginPlay() override;
	virtual void Tick(float Dt) override;

private:
	enum class EFaza : uint8 { Stoi, Otwiera, Otwarte, Zamyka, Jedzie };
	struct FStan
	{
		TArray<FVector> KabinaStart, DrzwiStart;
		float Start = 0.f, Z = 0.f, V = 0.f, Drzwi = 0.f, Czas = 0.f;
		int32 Poziom = 0, Kierunek = 0, Cel = -1;
		TSet<int32> Zadania;
		EFaza Faza = EFaza::Stoi;
	};
	TArray<FStan> Stan;
	TWeakObjectPtr<APawn> Przypiety;

	bool Szukaj(const FVector& S, const FVector& D, int32& OutWinda, bool& OutKabina, int32& OutPoziom) const;
	int32 WybierzCel(int32 I) const;
	bool GraczWDrzwiach(int32 I) const;
	bool GraczWKabinie(int32 I) const;
	void Ustaw(int32 I);
	void Obsluz(float Dt);
};
