# MINI BATTLE ARENA — Multiplayer

Dynamiczna gra 2D z widokiem z góry (2–8 graczy, pokoje online, serwer autorytatywny).
Next.js (App Router) + Canvas 2D + PostgreSQL (Drizzle ORM). Realtime: Server-Sent Events (serwer → klient) + HTTP POST (klient → serwer) z automatycznym ponownym połączeniem i awaryjnym trybem pollingu.

## Uruchomienie

```bash
npm install
# baza PostgreSQL – adres w .env (DATABASE_URL)
npx drizzle-kit push        # tworzy tabelę rankingu (serwer sam też robi CREATE TABLE IF NOT EXISTS)
npm run build
npm start                   # http://localhost:3000
```

Tryb deweloperski: `npm run dev`.

Ten sam proces Next.js jest **serwerem gry**: trzyma pokoje w pamięci, liczy symulację (40 Hz), wysyła snapshoty (20 Hz) i zapisuje ranking w bazie. Nie trzeba uruchamiać osobnego serwera. Uwaga: pokoje żyją w pamięci jednego procesu — uruchamiaj **jedną instancję** (bez klastra/serverless).

## Jak zaprosić znajomych

1. Wejdź na stronę gry, wpisz nick i kliknij **CREATE ROOM** (powstaje 5-znakowy kod pokoju).
2. W lobby kliknij **COPY CODE** lub **COPY INVITE LINK** i wyślij znajomym.
3. Znajomi klikają **JOIN ROOM** i wpisują kod (albo otwierają link `/?room=KOD`).
4. Każdy klika **READY**, host wybiera mapę / tryb / liczbę rund i klika **START MATCH** (min. 2 graczy).
5. Przycisk **PLAY** = szybki mecz: dołącza do publicznego pokoju albo tworzy nowy.

Aby grać przez internet, serwer musi być osiągalny publicznie (hosting / tunel typu ngrok / cloudflared).

## Sterowanie

| Akcja | Klawisz |
|---|---|
| Ruch | WASD |
| Celowanie | Mysz |
| Podstawowy atak | LPM (lub F) |
| Unik (dash) | SPACJA |
| Zdolność specjalna | Q |
| Druga zdolność | E |
| Pauza | ESC (mecz toczy się dalej dla innych) |

Klawisze można zmienić w **SETTINGS**. Na telefonie: wirtualny joystick (lewa strona) oraz FIRE / DASH / E / Q (prawa strona; FIRE = przeciągnij, by celować, albo dotknij – auto-celowanie). Rozmiar przycisków regulowany w ustawieniach.

## Zawartość

* **Postacie:** Dasher, Tanky, Spark, Shadow, Bouncer, Frost — każda z unikalnym wyglądem, statystykami, zaletami i wadami oraz własnymi zdolnościami E i Q.
* **Tryby:** Free For All, Team Battle, King of the Arena, Survival (zwężająca się strefa), Coin Rush.
* **Mapy:** Neon City, Space Station (taśmociągi), Jungle (krzaki ukrywające graczy), Ice World (lód o małej przyczepności).
* **Bonusy:** Speed Boost, Shield, Energy Boost, Jump Boost (dash → długi skok nad przeszkodami), Magnet.
* **Lobby:** nazwa i kod pokoju, lista graczy, status połączenia, READY/START, wybór mapy, trybu, liczby rund (1/2/3/5) i długości rundy (1/2/3 min).
* **Ranking:** poziomy Rookie → Bronze → Silver → Gold → Diamond → Champion, punkty rankingowe, wygrane i rozegrane mecze – zapis w PostgreSQL po każdym zakończonym meczu. Ranking jest wspólny dla wszystkich graczy **tego serwera** (powiązany z prywatnym tokenem w przeglądarce, nie z kontem) — nie jest to ranking globalny między serwerami.
* **Jakość grafiki:** LOW / MEDIUM / HIGH. **Dźwięk:** efekty i muzyka generowane proceduralnie (WebAudio), osobne wyciszenie efektów i muzyki.

## Architektura i uczciwa gra

* Klient wysyła tylko *intencje* (kierunek, celowanie, naciśnięcia przycisków) — maks. ~20/s, z limitem (token bucket) po stronie serwera.
* Serwer liczy pozycje, kolizje, cooldowny, energię, obrażenia, punkty, czas rundy i zwycięzców. Klient nie ustala wyniku ani czasu.
* Klient: interpolacja innych graczy (bufor 100 ms), lokalna predykcja własnego ruchu z miękką korekcją do stanu serwera.
* Rozłączenia: gracz ma 10 s (w meczu) / 30 s (w lobby) na powrót (ten sam token → ten sam gracz); potem jest usuwany z gry, a pozostali dostają komunikat. Mecz nie zawiesza się; gdy zostaje mniej niż 2 graczy, mecz kończy się walkowerem (bez zmian w rankingu). Host jest przekazywany automatycznie.
* Brak botów — każdy gracz to osobny klient połączony z serwerem.

## Ograniczenia

* Pokoje są w pamięci procesu (restart serwera zamyka pokoje; ranking w bazie zostaje).
* Wymagana jedna instancja serwera (stan w pamięci).
* Transport oparty o SSE + HTTP zamiast WebSocket (środowisko uruchamia standardowy `next start`); opóźnienie zależy od łącza (ping widoczny w HUD).
