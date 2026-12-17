# Jonathan Ciupera Ferro · Portfolio v1.6.1

## Podgląd lokalny

Rozpakuj archiwum do nowego folderu. Otwórz index.html w przeglądarce. Polska wersja to index-pl.html. Pliki strony działają offline. W sekcji „O mnie” przyciski PL i EN pobierają odpowiednie CV w PDF niezależnie od języka strony. W kontakcie kliknięcie „E-mail” kopiuje adres do schowka. WhatsApp prowadzi do bezpośredniej rozmowy. Przed publikacją przejrzyj oba publiczne CV, w tym listę narzędzi i pełnione funkcje.

Na górze strony zobaczysz 49-sekundową pętlę. Fala przechodzi w mózg, serce, helisę DNA i ponownie w falę. Po przewinięciu zostaje przyciemniona fala. Przycisk pauzy w prawym dolnym rogu steruje ruchem. Ustawienie systemowe ograniczające animacje ma pierwszeństwo przy uruchomieniu strony.

Przeglądarka zapamiętuje wybór języka strony głównej i pauzę w localStorage, jeśli jest dostępny. Domyślny język to angielski. Przy otwieraniu lokalnych plików niektóre przeglądarki izolują pamięć każdej podstrony. Na hostingu ustawienia są wspólne w obrębie domeny. Kiedy nie można skopiować adresu automatycznie, pojawi się zaznaczony adres do skopiowania ręcznie.

## Wersja 1.6.1

W obu językach odnośnik do https://nauka20.pl/ pojawia się przy WordPressie oraz w rozwinięciu wpisu o fizyce i matematyce.

Portfolio nie zawiera zdjęcia właściciela. W udostępnianych linkach pozostają ilustracje mózgu i sygnałów. Dane JSON-LD łączą witrynę z profilami LinkedIn i GitHub. CV w obu językach są wersjami roboczymi zaktualizowanymi na podstawie treści portfolio. Przed publikacją sprawdź ich treść. Wszystkie podlinkowane PDF-y będą publicznie dostępne i mogą pojawić się w wyszukiwarkach.

Adres docelowy to https://qjonathan.pl/. Konfiguracja plików nie zmienia DNS. Zanim połączysz domenę, przenieś serwis edukacyjny i sprawdź jego subdomeny.

| Strona | EN | PL |
| --- | --- | --- |
| Portfolio | `/` | `/pl/` |
| EKG | `/projects/ecg-analysis/` | `/pl/projekty/analiza-ekg/` |
| Ultradźwięki | `/projects/ultrasonic-vocalisations/` | `/pl/projekty/wokalizacje-ultradzwiekowe/` |

Pliki źródłowe zachowują płaskie nazwy, aby można je było otworzyć bez serwera. Publiczne ścieżki tworzy skrypt budujący stronę. Tytuły, opisy i adresy edytuj w `seo.mjs`, a treść widoczną w odpowiednich plikach HTML. Uruchom `node generate.mjs` po zmianach, żeby odświeżyć wersję offline.

Do kontroli wersji dla domeny uruchom `node build.mjs`, a potem `node verify.mjs`. Oba skrypty działają lokalnie bez połączenia z GitHubem. GitHub Actions pobiera rzeczywisty adres Pages i automatycznie wykonuje obie operacje. Do testu podkatalogu podaj ten sam adres z prefiksem ścieżki jako argument obu poleceń. Przy publikacji poza GitHubem skopiuj wyłącznie zawartość katalogu `dist` wygenerowanego dla właściwej domeny.

Po wdrożeniu sprawdź w Google Search Console stronę główną i wersję polską, a potem zgłoś mapę `sitemap.xml`. Zmierz wydajność opublikowanej strony na telefonie i komputerze. Strona nie wysyła statystyk do zewnętrznych usług.

## Animacja i projekty

Po przewinięciu do treści i powrocie na górę przez około trzy sekundy widać pole falowe. Następnie cykl przechodzi przez mózg, serce i DNA.

Każdy z dwóch opisanych projektów ma po jednym publicznym opisie PDF na język. Pliki USV-PL.pdf, USV-EN.pdf, EKG-PL.pdf i EKG-EN.pdf można wymienić bez zmian w kodzie. Zapowiedź trzeciego projektu w obu plikach index ma klasę upcoming.

## Funkcje strony

- Sekcja „O mnie” zawiera bieżące zajęcia i narzędzia. Link z pulsującą kropką przewija do kontaktu. Jeśli przestaniesz szukać współpracy, usuń odnośnik z klasą available w obu plikach index.
- Wizytówka VCF pozostaje w źródłach. Skrypt pomija ją przy budowaniu strony. Na stronie nie ma przycisku pobierania wizytówki.
- Ctrl+P otwiera okno drukowania. Wybierz A4 i opcję zapisu do PDF. Dla czystego wydruku wyłącz nagłówki i stopki przeglądarki. Rozwinięte szczegóły wrócą do wcześniejszego stanu po zamknięciu okna.
- Na telefonie menu i pauza mają większy obszar dotykowy przy niezmienionym rozmiarze ikon. Po przewinięciu nawigacja ma lekko rozmyte tło.
- Przełączenie EN / PL zachowuje zegar animacji i rozwinięte wpisy. Rozwiń projekt i wybierz odnośnik do szczegółów, aby zobaczyć przejście. Wróć przez „Projekty” lub przyciskiem przeglądarki. Forma przejścia zależy od obsługi View Transitions. Pauza i systemowe ograniczenie animacji wyłączają ruch przejść.
- Liczba wyświetlanych cząsteczek zależy od średniego czasu renderowania i odstępów między klatkami. Pełny cykl nadal trwa 49 sekund.

## GitHub Pages

W tej wersji nie podpięto domeny ani nie zamieszczono pliku CNAME. Do samego podglądu nie potrzeba GitHuba.

1. Gdy zechcesz opublikować portfolio, umieść zawartość katalogu w głównym folderze repozytorium na gałęzi main. Uwzględnij katalog .github/workflows i plik pages.yml. Zachowaj kopię wcześniejszej wersji.
2. W repozytorium wybierz Settings → Pages → Build and deployment → Source → GitHub Actions.
3. Uruchom Actions → Portfolio on GitHub Pages → Run workflow dla gałęzi main lub wyślij kolejny commit do main. Od tego momentu wysłanie zmian na main wywołuje publikację.
4. Sprawdź adres z zakończonego zadania. Otwórz wersje językowe, wszystkie pliki PDF, adres sitemap.xml i nieistniejący adres w podkatalogu. Przetestuj podgląd linku w wybranym serwisie.

Przy wdrożeniu build.mjs pobiera adres przekazany przez konfigurację Pages, aktualizuje canonical, hreflang, Open Graph i karty społecznościowe, ustawia ścieżkę zasobów strony 404 oraz tworzy sitemap.xml i robots.txt w katalogu dist. Workflow publikuje zawartość dist. Aby sprawdzić wynik lokalnie, wywołaj node build.mjs z docelowym adresem HTTPS jako pierwszym argumentem. Do podglądu samych plików HTML kompilacja jest zbędna.

## Własna domena w przyszłości

Po wyborze domeny zweryfikuj jej własność w GitHubie. Wybierz Settings → Pages → Custom domain i skonfiguruj rekordy u operatora DNS według instrukcji GitHuba. Po zmianie adresu uruchom workflow ponownie, aby zaktualizować wszystkie linki i mapę strony. Włącz Enforce HTTPS, gdy certyfikat będzie dostępny.

[Instrukcja GitHub Pages](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/managing-a-custom-domain-for-your-github-pages-site)

W sekcji doświadczenia znajduje się sześć rozwijanych wpisów i krótki opis projektów w WordPressie. Obieg obwódki trwa 7 sekund dla przycisków, 10 sekund dla rozwijanych wpisów i 12,5 sekundy dla projektów.

## Edycja

Po edycji HTML uruchom w katalogu strony `node generate.mjs`, aby odświeżyć plik views.js do podglądu offline. Workflow Pages robi to automatycznie dla wersji publicznej. Zmiana zawartości PDF pod tą samą nazwą nie wymaga odświeżenia. Podczas zmiany danych kontaktowych zaktualizuj również wizytówkę i wersję do druku.

- navigation.js odpowiada za przejścia i wydruk, print.css za wygląd na papierze, a quality.js za adaptację płynności.

- index, ekg i usv mają osobne pliki HTML dla obu języków. Strona 404 zawiera obie wersje.
- preferences.js obsługuje pamięć ustawień i kopiowanie adresu.
- scene.js odpowiada za nawigację, falę, przewijanie, pauzę i wykresy.
- shapes.js generuje modele, a particles.js steruje czasem, światłem i ruchem.
- share-*.png to statyczne grafiki do udostępniania. favicon.svg, favicon.ico i apple-touch-icon.png to ikony strony.
- Przy aktualizacji CV zastąp oba PDF-y, zachowując nazwy plików.
