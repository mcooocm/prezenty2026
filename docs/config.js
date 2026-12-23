/**
 * ⭐ GŁÓWNY PLIK KONFIGURACYJNY PREZENTÓW
 *
 * Tutaj w jednym miejscu zmienisz:
 * - opisy, dedykacje i żarty dla każdej osoby
 * - ścieżki do zdjęć (domyślnie: ../assets/photos/<id>.png)
 * - szczegóły wydarzeń i daty
 */

window.GIFT_CONFIG = {
  dateLabel: "2–4 kwietnia",
  dateSublabel: "Weekend pełen wrażeń",

  events: {
    rusalka: {
      id: "rusalka",
      theme: "rusalka",
      shortTitle: "Warsztaty Kulinarne",
      revealTitle: "WARSZTATY KULINARNE",
      revealSubtitle: "w Restauracji Rusałka w Poznaniu",
      venueName: "Restauracja Rusałka",
      city: "Poznań",
      address: "ul. Golęcińska 27, 60-626 Poznań",
      website: "https://rusalka.poznan.pl/warsztaty-kulinarne/",
      mapsUrl: "https://maps.google.com/?q=Restauracja+Rusa%C5%82ka,+Gol%C4%99ci%C5%84ska+27,+Pozna%C5%84",
      festiveKicker: "🎄 Świąteczna niespodzianka",
      sealHint: "Przytrzymaj korek, aby otworzyć wino!",
      scratchHint: "Zetrzyj palcem złotą folię",
      scratchBadge: "PREZENT ODKRYTY!",
      crewTitle: "Duet idealny",
      crewSubtitle: "Stuknij kartę, żeby zobaczyć sekretną rolę na warsztatach!",
      highlights: [
        { icon: "👩‍🍳", title: "3 godziny gotowania", desc: "Pod okiem profesjonalnego szefa kuchni" },
        { icon: "🍷", title: "Kieliszek wina w cenie", desc: "Bo najlepszy przepis zaczyna się od toastu" },
        { icon: "🌲", title: "Nad jeziorem Rusałka", desc: "Klimatyczna restauracja w otoczeniu lasu" }
      ],
      toy: {
        title: "Rozgrzewka: Mieszaj zupę!",
        subtitle: "Kręć palcem kółka w garnku jak najszybciej, żeby nie przypalić i odblokować Złoty Bilet!"
      },
      ticketTag: "VIP PASS • KULINARNY PREZENT",
      ticketFooter: "Szczegółową godzinę warsztatów dogramy wspólnie!"
    },

    ukiel: {
      id: "ukiel",
      theme: "ukiel",
      shortTitle: "Zwiedzanie Browaru Ukiel",
      revealTitle: "BROWAR UKIEL",
      revealSubtitle: "Zwiedzanie z degustacją w Olsztynie",
      venueName: "Browar Ukiel",
      city: "Olsztyn (Gutkowo)",
      address: "ul. Żurawia 81, 11-041 Olsztyn",
      website: "https://ukielbrowar.pl/",
      mapsUrl: "https://maps.google.com/?q=Browar+Ukiel,+%C5%BBurawia+81,+Olsztyn",
      festiveKicker: "🎄 Świąteczny prezent",
      sealHint: "Przytrzymaj kapsel, aby go wystrzelić!",
      scratchHint: "Zetrzyj palcem miedzianą folię",
      scratchBadge: "PREZENT ODKRYTY!",
      crewTitle: "Ekipa do zadań specjalnych",
      crewSubtitle: "Stuknij każdą kartę, żeby sprawdzić przydział na atrakcję!",
      highlights: [
        { icon: "🏚️", title: "Warmińskie siedlisko", desc: "Rzemieślniczy browar w starej stodole nad jeziorem Ukiel" },
        { icon: "🌾", title: "Od słodu po leżakowanie", desc: "Zwiedzanie warzelni z przewodnikiem krok po kroku" },
        { icon: "🍻", title: "Degustacja z kranu", desc: "Świeżo uwarzone krafty prosto w firmowym taproomie" }
      ],
      toy: {
        title: "Test barmana: Nalej krafta!",
        subtitle: "Przytrzymaj kran, żeby nalać idealne piwo w zieloną strefę i odblokować Złoty Bilet!",
        targetMin: 72,
        targetMax: 90
      },
      ticketTag: "VIP PASS • CRAFT BEER CREW",
      ticketFooter: "Dokładną godzinę zwiedzania potwierdzimy przed weekendem!"
    }
  },

  people: {
    // ===== GRUPA 1: RESTAURACJA RUSAŁKA =====
    lidzia: {
      id: "lidzia",
      eventId: "rusalka",
      name: "Lidzia",
      vocative: "Mamo",
      cardName: "Lidzia",
      photo: "../assets/photos/lidzia.png",
      avatarColor: ["#E76F51", "#FFB703"],
      greeting: "Wesołych Świąt, Mamo! 🎄",
      envelopeLine: "Pod choinką czeka wyjątkowa niespodzianka na wiosenny weekend 2–4 kwietnia…",
      personalNote: "Zasługujesz na popołudnie pełne smaku, śmiechu i totalnego relaksu w najlepszym towarzystwie!",
      badge: "Królowa Smaku 👑",
      funFact: "Specjalistka makaronu z sosem pomidorowym, niestety nie z własnej woli. Ostrożnie z winem, bo może zacząć grać w chowanego bez twojej wiedzy!",
      cardTeaser: "Wesołych Świąt! Zarezerwuj weekend 2–4 kwietnia, zeskanuj kod i przygotuj się na coś pysznego…"
    },
    ela: {
      id: "ela",
      eventId: "rusalka",
      name: "Ella",
      vocative: "Ellu",
      cardName: "Ella",
      photo: "../assets/photos/ela.png",
      avatarColor: ["#52B788", "#FFD166"],
      greeting: "Wesołych Świąt, Ellu! 🎄",
      envelopeLine: "Mamy świąteczną niespodziankę — szykuje się coś pysznego w weekend 2–4 kwietnia…",
      personalNote: "Bo najlepsze przygody (i najlepsze kolacje!) to te przeżywane z przyjaciółką!",
      badge: "Mistrzyni Klimatu 🥂",
      funFact: "Dyrektor Regionalna z Polisą na Smak. Świetnie gotujesz, a groszek z puszki otwierasz tylko na specjalne okazje!",
      cardTeaser: "Wesołych Świąt! Wpisz w kalendarz weekend 2–4 kwietnia, zeskanuj kod i sprawdź, co się szykuje!"
    },

    // ===== GRUPA 2: BROWAR UKIEL =====
    rafal: {
      id: "rafal",
      eventId: "ukiel",
      name: "Rafał",
      vocative: "Tato",
      cardName: "Rafał",
      photo: "../assets/photos/rafal.png",
      avatarColor: ["#F59E0B", "#EA580C"],
      greeting: "Wesołych Świąt, Tato! 🎄",
      envelopeLine: "Pod choinką czeka konkretna atrakcja dla Ciebie i ekipy w weekend 2–4 kwietnia…",
      personalNote: "Wesołych Świąt! Czas na świetną atrakcję, dobrą historię i rzemieślnicze piwo w najlepszym gronie!",
      badge: "Kapitan Ekipy 🧭",
      funFact: "Znany olsztyński szafiarz. Nie zostawiaj przy nim swojego piwa ani klientów, bo mogą zniknąć!",
      cardTeaser: "Wesołych Świąt! Weekend 2–4 kwietnia ma już plan. Zeskanuj kod i wystrzel kapsel!"
    },
    marek: {
      id: "marek",
      eventId: "ukiel",
      name: "Marek",
      vocative: "Tato",
      cardName: "Marek",
      photo: "../assets/photos/marek.png",
      avatarColor: ["#84CC16", "#15803D"],
      greeting: "Wesołych Świąt, Tato! 🎄",
      envelopeLine: "Mikołaj zostawił zaproszenie na konkretną atrakcję w weekend 2–4 kwietnia…",
      personalNote: "Szykuj dobry humor — czeka na Was rzemieślnicza atrakcja w najlepszym składzie!",
      badge: "Koneser Chmielu 🌿",
      funFact: "Niezastąpiony specjalista od dobrego humoru, celnych żartów i historii, które potrafią przeciągnąć się do późnych godzin. Piwo to jego paliwo ;))",
      cardTeaser: "Wesołych Świąt! Zablokuj 2–4 kwietnia, zeskanuj kod i sprawdź prezent dla ekipy!"
    },
    maks: {
      id: "maks",
      eventId: "ukiel",
      name: "Maks",
      vocative: "Tato",
      cardName: "Maks",
      photo: "../assets/photos/maks.png",
      avatarColor: ["#F43F5E", "#FB923C"],
      greeting: "Wesołych Świąt, Tato! 🎄",
      envelopeLine: "Mamy dla Ciebie świąteczny prezent — szykuje się świetna atrakcja w weekend 2–4 kwietnia…",
      personalNote: "Gotowy na rzemieślniczą degustację w mocnym składzie? Wystrzel kapsel i sprawdź szczegóły!",
      badge: "Ekspert Degustacji 🍻",
      funFact: "Zawsze gotowy sprawdzić „jeszcze tylko ten jeden kran na próbę”. Energia ekipy na 110%!",
      cardTeaser: "Wesołych Świąt! 2–4 kwietnia — żadnych innych planów! Zeskanuj kod i zobacz prezent."
    }
  }
};
