#include "WindyResort.h"

#include "Engine/Engine.h"
#include "Engine/World.h"
#include "GameFramework/Pawn.h"
#include "GameFramework/PawnMovementComponent.h"
#include "GameFramework/PlayerController.h"
#include "InputCoreTypes.h"

AWindyResort::AWindyResort()
{
	PrimaryActorTick.bCanEverTick = true;
	PrimaryActorTick.TickGroup = TG_PrePhysics;     // kabina rusza się przed ruchem postaci, która na niej stoi
	RootComponent = CreateDefaultSubobject<USceneComponent>(TEXT("Root"));
}

void AWindyResort::BeginPlay()
{
	Super::BeginPlay();
	Stan.SetNum(Windy.Num());
	for (int32 I = 0; I < Windy.Num(); ++I)
	{
		const FWinda& W = Windy[I];
		FStan& S = Stan[I];
		for (AActor* A : W.Kabina) S.KabinaStart.Add(A ? A->GetActorLocation() : FVector::ZeroVector);
		for (AActor* A : W.Drzwi) S.DrzwiStart.Add(A ? A->GetActorLocation() : FVector::ZeroVector);
		S.Start = S.KabinaStart.Num() ? S.KabinaStart[0].Z : 0.f;
		// kabina stoi na najbliższym przystanku, drzwi zamknięte
		float Best = TNumericLimits<float>::Max();
		for (int32 L = 0; L < W.Poziomy.Num(); ++L)
			if (FMath::Abs(W.Poziomy[L] - S.Start) < Best) { Best = FMath::Abs(W.Poziomy[L] - S.Start); S.Poziom = L; }
		S.Z = W.Poziomy.IsValidIndex(S.Poziom) ? W.Poziomy[S.Poziom] : S.Start;
		Ustaw(I);
	}
}

void AWindyResort::Ustaw(int32 I)
{
	const FWinda& W = Windy[I];
	const FStan& S = Stan[I];
	const FVector Dz(0.f, 0.f, S.Z - S.Start);
	for (int32 K = 0; K < W.Kabina.Num(); ++K)
		if (W.Kabina[K]) W.Kabina[K]->SetActorLocation(S.KabinaStart[K] + Dz);
	for (int32 K = 0; K < W.Drzwi.Num(); ++K)
	{
		if (!W.Drzwi[K] || !W.DrzwiPrzystanek.IsValidIndex(K) || !W.DrzwiRuch.IsValidIndex(K)) continue;
		const bool Tu = S.Faza != EFaza::Jedzie && W.DrzwiPrzystanek[K] == S.Poziom;
		const float T = Tu ? FMath::SmoothStep(0.f, 1.f, S.Drzwi) : 0.f;
		W.Drzwi[K]->SetActorLocation(S.DrzwiStart[K] + W.DrzwiRuch[K] * T);
	}
}

FVector AWindyResort::PozycjaPrzycisku(int32 Winda, bool WKabinie, int32 Poziom) const
{
	if (!Windy.IsValidIndex(Winda)) return FVector::ZeroVector;
	const FWinda& W = Windy[Winda];
	if (!WKabinie) return W.Przywolania.IsValidIndex(Poziom) ? W.Przywolania[Poziom] : FVector::ZeroVector;
	if (!W.PrzyciskiKabiny.IsValidIndex(Poziom) || !Stan.IsValidIndex(Winda) || !Stan[Winda].KabinaStart.Num()) return FVector::ZeroVector;
	const FStan& S = Stan[Winda];
	return S.KabinaStart[0] + FVector(0.f, 0.f, S.Z - S.Start) + W.PrzyciskiKabiny[Poziom];
}

float AWindyResort::KabinaZ(int32 Winda) const { return Stan.IsValidIndex(Winda) ? Stan[Winda].Z : 0.f; }
float AWindyResort::OtwarcieDrzwi(int32 Winda) const { return Stan.IsValidIndex(Winda) ? Stan[Winda].Drzwi : 0.f; }
int32 AWindyResort::Przystanek(int32 Winda) const
{
	return Stan.IsValidIndex(Winda) && Stan[Winda].Faza != EFaza::Jedzie ? Stan[Winda].Poziom : -1;
}
int32 AWindyResort::IndeksWindy(const FString& Nazwa) const
{
	return Windy.IndexOfByPredicate([&](const FWinda& W) { return W.Nazwa == Nazwa; });
}

void AWindyResort::Wezwij(int32 Winda, int32 Poziom)
{
	if (Stan.IsValidIndex(Winda) && Windy[Winda].Poziomy.IsValidIndex(Poziom)) Stan[Winda].Zadania.Add(Poziom);
}

bool AWindyResort::Szukaj(const FVector& S, const FVector& D, int32& OutWinda, bool& OutKabina, int32& OutPoziom) const
{
	float Best = 1.f;    // odległość od promienia / tolerancja przycisku
	for (int32 I = 0; I < Windy.Num(); ++I)
		for (int32 Kab = 0; Kab < 2; ++Kab)
			for (int32 L = 0; L < Windy[I].Poziomy.Num(); ++L)
			{
				const FVector P = PozycjaPrzycisku(I, Kab == 1, L);
				if (P.IsZero()) continue;
				const float T = FVector::DotProduct(P - S, D);
				if (T < 0.f || T > Zasieg) continue;
				const float R = FVector::Dist(S + D * T, P) / (Kab ? 5.f : 8.f);
				if (R < Best) { Best = R; OutWinda = I; OutKabina = Kab == 1; OutPoziom = L; }
			}
	return Best < 1.f;
}

FString AWindyResort::Interakcja(FVector Start, FVector Kierunek)
{
	int32 I, L;
	bool Kab;
	if (!Szukaj(Start, Kierunek.GetSafeNormal(), I, Kab, L)) return FString();
	Wezwij(I, L);
	return FString::Printf(TEXT("%s: %s %s"), *Windy[I].Nazwa, Kab ? TEXT("jazda na") : TEXT("wezwanie na"), *Windy[I].Nazwy[L]);
}

int32 AWindyResort::WybierzCel(int32 I) const
{
	const FWinda& W = Windy[I];
	const FStan& S = Stan[I];
	const float Hamowanie = S.V * S.V / (2.f * Przyspieszenie) + 1.f;
	int32 Cel = -1;
	float Best = TNumericLimits<float>::Max();
	auto Przeszukaj = [&](int32 Kier)
	{
		for (int32 L : S.Zadania)
		{
			const float D = (W.Poziomy[L] - S.Z) * Kier;
			if (Kier != 0 && D < Hamowanie) continue;
			if (FMath::Abs(D) < Best) { Best = FMath::Abs(D); Cel = L; }
		}
	};
	if (S.Kierunek != 0) Przeszukaj(S.Kierunek);           // najpierw przystanki dalej w tym samym kierunku
	if (Cel < 0 && S.V < 1.f) Przeszukaj(0);               // potem dowolny, gdy kabina stoi
	if (Cel < 0) Cel = S.Cel;
	return Cel;
}

bool AWindyResort::GraczWDrzwiach(int32 I) const
{
	const APawn* P = Przypiety.Get();
	if (!P) return false;
	const FWinda& W = Windy[I];
	const FVector X = P->GetActorLocation(), Drzwi = W.Os + W.Przod * 110.f;
	return FMath::Abs(X.Z - (Stan[I].Z + 95.f)) < 120.f && FVector::Dist2D(X, Drzwi) < 70.f;
}

bool AWindyResort::GraczWKabinie(int32 I) const
{
	const APawn* P = Przypiety.Get();
	if (!P) return false;
	const FVector X = P->GetActorLocation();
	return FVector::Dist2D(X, Windy[I].Os) < 85.f && X.Z > Stan[I].Z + 30.f && X.Z < Stan[I].Z + 200.f;
}

void AWindyResort::Obsluz(float Dt)
{
	APlayerController* PC = GetWorld() ? GetWorld()->GetFirstPlayerController() : nullptr;
	APawn* Pawn = PC ? PC->GetPawn() : nullptr;
	if (!Pawn) return;
	if (Przypiety.Get() != Pawn)
	{
		if (UPawnMovementComponent* M = Pawn->GetMovementComponent()) M->AddTickPrerequisiteActor(this);
		Przypiety = Pawn;
	}
	FVector Oko;
	FRotator Rot;
	PC->GetPlayerViewPoint(Oko, Rot);
	int32 I, L;
	bool Kab;
	const bool Celuje = Szukaj(Oko, Rot.Vector(), I, Kab, L);
	if (Celuje && GEngine)
		GEngine->AddOnScreenDebugMessage(77101, 0.f, FColor::White, FString::Printf(TEXT("[E] %s %s"),
			Kab ? TEXT("Piętro") : TEXT("Wezwij windę na"), *Windy[I].Nazwy[L]));
	if (PC->WasInputKeyJustPressed(EKeys::E) && Celuje) Wezwij(I, L);
	for (int32 W = 0; W < Windy.Num(); ++W)
	{
		if (!GraczWKabinie(W)) continue;
		const FStan& S = Stan[W];
		const FString Gdzie = S.Faza == EFaza::Jedzie ? FString::Printf(TEXT("jedzie na %s"), *Windy[W].Nazwy[FMath::Max(S.Cel, 0)])
		                                              : FString::Printf(TEXT("piętro %s"), *Windy[W].Nazwy[S.Poziom]);
		if (GEngine)
			GEngine->AddOnScreenDebugMessage(77102, 0.f, FColor(255, 230, 160), FString::Printf(
				TEXT("Winda %s: %s   |   E na przycisku albo klawisze 0–4, '-' = poziom −1"), *Windy[W].Nazwa, *Gdzie));
		static const FKey Klawisze[] = { EKeys::Hyphen, EKeys::Subtract, EKeys::Zero, EKeys::NumPadZero, EKeys::One, EKeys::NumPadOne,
		                                 EKeys::Two, EKeys::NumPadTwo, EKeys::Three, EKeys::NumPadThree, EKeys::Four, EKeys::NumPadFour };
		static const TCHAR* Nazwy[] = { TEXT("-1"), TEXT("-1"), TEXT("0"), TEXT("0"), TEXT("1"), TEXT("1"), TEXT("2"), TEXT("2"), TEXT("3"), TEXT("3"), TEXT("4"), TEXT("4") };
		for (int32 K = 0; K < UE_ARRAY_COUNT(Klawisze); ++K)
			if (PC->WasInputKeyJustPressed(Klawisze[K]))
			{
				const int32 Poz = Windy[W].Nazwy.IndexOfByKey(FString(Nazwy[K]));
				if (Poz >= 0) Wezwij(W, Poz);
			}
		break;
	}
}

void AWindyResort::Tick(float Dt)
{
	Super::Tick(Dt);
	Dt = FMath::Min(Dt, 0.1f);
	Obsluz(Dt);
	for (int32 I = 0; I < Windy.Num(); ++I)
	{
		const FWinda& W = Windy[I];
		FStan& S = Stan[I];
		if (!W.Poziomy.Num()) continue;
		switch (S.Faza)
		{
		case EFaza::Stoi:
			if (S.Zadania.Remove(S.Poziom)) S.Faza = EFaza::Otwiera;
			else if (S.Zadania.Num())
			{
				S.Cel = WybierzCel(I);
				S.Kierunek = W.Poziomy[S.Cel] > S.Z ? 1 : -1;
				S.Faza = EFaza::Jedzie;
			}
			break;
		case EFaza::Otwiera:
			S.Drzwi = FMath::Min(1.f, S.Drzwi + Dt / CzasDrzwi);
			if (S.Drzwi >= 1.f) { S.Faza = EFaza::Otwarte; S.Czas = Postoj; }
			break;
		case EFaza::Otwarte:
			S.Zadania.Remove(S.Poziom);
			S.Czas -= Dt;
			if (GraczWDrzwiach(I)) S.Czas = FMath::Max(S.Czas, 1.f);
			if (S.Czas <= 0.f) S.Faza = EFaza::Zamyka;
			break;
		case EFaza::Zamyka:
			if (S.Zadania.Remove(S.Poziom) || GraczWDrzwiach(I)) { S.Faza = EFaza::Otwiera; break; }
			S.Drzwi = FMath::Max(0.f, S.Drzwi - Dt / CzasDrzwi);
			if (S.Drzwi <= 0.f) S.Faza = EFaza::Stoi;
			break;
		case EFaza::Jedzie:
		{
			S.Cel = WybierzCel(I);
			const float D = W.Poziomy[S.Cel] - S.Z, A = FMath::Abs(D);
			S.V = FMath::Max(8.f, FMath::Min3(Predkosc, S.V + Przyspieszenie * Dt, FMath::Sqrt(2.f * Przyspieszenie * A)));
			const float Krok = S.V * Dt;
			if (Krok >= A || A < 0.3f)
			{
				S.Z = W.Poziomy[S.Cel];
				S.V = 0.f;
				S.Poziom = S.Cel;
				S.Zadania.Remove(S.Cel);
				S.Faza = EFaza::Otwiera;
			}
			else S.Z += FMath::Sign(D) * Krok;
			break;
		}
		}
		Ustaw(I);
	}
}
