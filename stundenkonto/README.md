# Stundenkonto

Offline-fähige Web-App (PWA) für Mitarbeiter: Tag im Kalender wählen, Baustelle, Tätigkeit und Arbeitsstunden (Von/Bis/Pause oder direkt) erfassen. Am Monatsende erinnert die App daran, den Monatsbericht (PDF + .json) per Mail an a.lesch@t-online.de zu senden.

- index.html: Mitarbeiter-App
- chef.html: Monatsübersicht für den Chef. Liest die .json-Dateien der Mitarbeiter ein und fasst sie für Lohnabrechnung (pro Mitarbeiter) und Rechnungsstellung (pro Baustelle) zusammen. Export als PDF und CSV.

Hybrid (gewählt 20.12.2026): Einträge werden erst auf dem Handy gespeichert und dann an Supabase übertragen, sobald Netz da ist. Jeder Mitarbeiter meldet sich mit eigenem Konto an und sieht nur seine Stunden; das Konto a.lesch@t-online.de sieht alle (chef.html, Abschnitt „Heute“).

- supabase.sql: Tabelle + Zugriffsregeln, einmal im SQL Editor ausführen
- config.js: Projekt-URL und Publishable Key eintragen (leer = nur offline mit Mail-Bericht)
- sync.js: Anmeldung und Übertragung ohne Zusatzbibliothek
- Notizen (z. B. Material für morgen): Mitarbeiter schreiben sie pro Tag, der Chef sieht offene Notizen in chef.html und hakt sie als erledigt ab.
- Zahlungen: Der Chef erfasst in chef.html Zahlungen je Mitarbeiter (Datum, Betrag, Notiz) mit Monats-, Jahres- und Gesamtsumme. Nur das Chef-Konto sieht sie; ohne die Tabelle aus zahlungen.sql bleiben sie auf dem Gerät.
- zahlungen.sql: Tabelle für die Zahlungen, einmal im SQL Editor ausführen
- Jahresübersicht: chef.html gibt ein Jahr für alle oder einen Mitarbeiter als PDF und CSV aus, Zahlungen nur mit Häkchen.
